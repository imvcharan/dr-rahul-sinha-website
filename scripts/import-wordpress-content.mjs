import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const apiBase = (process.env.WORDPRESS_API_URL ?? 'http://localhost/drrahulsinha/wp-json/wp/v2').replace(/\/+$/, '');
const archivePath = resolve(root, 'client/src/content/wordpress-content.json');
const indexPath = resolve(root, 'client/src/content/wordpress-index.json');
const fields = 'id,slug,title,excerpt,content,status,modified,featured_media,categories';

function decodeEntities(value = '') {
  const named = {
    amp: '&',
    apos: "'",
    gt: '>',
    hellip: '…',
    lt: '<',
    mdash: '—',
    nbsp: ' ',
    ndash: '–',
    quot: '"',
    rsquo: '’',
    lsquo: '‘',
    rdquo: '”',
    ldquo: '“',
  };

  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
    if (code[0] === '#') {
      const radix = code[1].toLowerCase() === 'x' ? 16 : 10;
      const digits = radix === 16 ? code.slice(2) : code.slice(1);
      const point = Number.parseInt(digits, radix);
      return Number.isFinite(point) ? String.fromCodePoint(point) : entity;
    }

    return named[code.toLowerCase()] ?? entity;
  });
}

async function fetchCollection(type) {
  const firstUrl = `${apiBase}/${type}?per_page=100&_fields=${fields}`;
  const firstResponse = await fetch(firstUrl);
  if (!firstResponse.ok) {
    throw new Error(`WordPress returned ${firstResponse.status} for ${type}.`);
  }

  const totalPages = Number(firstResponse.headers.get('X-WP-TotalPages') ?? 1);
  const results = await firstResponse.json();

  for (let page = 2; page <= totalPages; page += 1) {
    const response = await fetch(`${apiBase}/${type}?per_page=100&page=${page}&_fields=${fields}`);
    if (!response.ok) {
      throw new Error(`WordPress returned ${response.status} for ${type} page ${page}.`);
    }
    results.push(...await response.json());
  }

  return results;
}

function serialize(record, type) {
  return {
    id: record.id,
    slug: record.slug,
    path: `/${record.slug}/`,
    title: decodeEntities(record.title?.rendered ?? ''),
    excerpt: record.excerpt?.rendered ?? '',
    content: record.content?.rendered ?? '',
    modified: record.modified,
    featuredMedia: record.featured_media || null,
    categories: record.categories ?? [],
    type,
  };
}

const [pages, posts] = await Promise.all([
  fetchCollection('pages'),
  fetchCollection('posts'),
]);

const exportedPages = pages
  .filter((page) => page.status === 'publish' && page.slug !== 'my-account')
  .map((page) => serialize(page, 'page'));
const exportedPosts = posts
  .filter((post) => post.status === 'publish')
  .map((post) => serialize(post, 'article'));
const index = {
  pages: exportedPages.map(({ id, slug, path, title, modified, type }) => ({ id, slug, path, title, modified, type })),
  articles: exportedPosts.map(({ id, slug, path, title, modified, type }) => ({ id, slug, path, title, modified, type })),
};

await mkdir(dirname(archivePath), { recursive: true });
await writeFile(
  archivePath,
  `${JSON.stringify({ pages: exportedPages, articles: exportedPosts }, null, 2)}\n`,
  'utf8',
);
await writeFile(indexPath, `${JSON.stringify(index, null, 2)}\n`, 'utf8');

console.log(`Archived ${exportedPages.length} pages and ${exportedPosts.length} articles; refreshed the application's route/title index.`);
