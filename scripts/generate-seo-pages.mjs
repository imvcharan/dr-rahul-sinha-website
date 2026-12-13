import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDirectory = resolve(root, 'client/dist');
const seoPages = JSON.parse(
  await readFile(resolve(root, 'client/src/content/seo-pages.json'), 'utf8'),
);
const baseHtml = await readFile(resolve(distDirectory, 'index.html'), 'utf8');
const domain = 'https://drrahulsinha.com';

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceTag(html, pattern, replacement) {
  if (!pattern.test(html)) {
    throw new Error(`Could not find HTML tag for replacement: ${pattern}`);
  }
  return html.replace(pattern, replacement);
}

function buildSchema(path, page) {
  const url = `${domain}${path}`;
  const image = `${domain}${page.image}`;
  const physician = {
    '@type': 'Physician',
    '@id': `${domain}/#physician`,
    name: 'Dr. Rahul Sinha',
    description:
      'General, laparoscopic and bariatric surgeon at Max Healthcare in Pitampura and Shalimar Bagh, New Delhi.',
    image,
    telephone: '+91-99101-75955',
    email: 'drraahulsinha@gmail.com',
    medicalSpecialty: ['General Surgery', 'Laparoscopic Surgery', 'Bariatric Surgery'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'New Delhi',
      addressRegion: 'Delhi',
      addressCountry: 'IN',
    },
  };

  const pageNode = {
    '@type': page.schemaType,
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${domain}/#website` },
    about: { '@id': `${domain}/#physician` },
  };

  if (page.schemaType === 'MedicalProcedure') {
    pageNode.name = page.title.replace(/\s*\|.*$/, '');
    pageNode.procedureType = page.keywords.split(',')[0];
    pageNode.provider = { '@id': `${domain}/#physician` };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${domain}/#website`,
        url: domain,
        name: 'Dr. Rahul Sinha',
        inLanguage: 'en-IN',
        publisher: { '@id': `${domain}/#physician` },
      },
      physician,
      pageNode,
    ],
  };
}

function renderPageHtml(path, page) {
  const url = `${domain}${path}`;
  const image = `${domain}${page.image}`;
  const escapedTitle = escapeHtml(page.title);
  const escapedDescription = escapeHtml(page.description);
  const escapedKeywords = escapeHtml(page.keywords);
  let html = baseHtml;

  html = replaceTag(html, /<title>[^<]*<\/title>/, `<title>${escapedTitle}</title>`);
  html = replaceTag(
    html,
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${escapedDescription}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="keywords" content="[^"]*" \/>/,
    `<meta name="keywords" content="${escapedKeywords}" />`,
  );
  html = replaceTag(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${url}" />`,
  );

  const replacements = {
    'og:title': page.title,
    'og:description': page.description,
    'og:url': url,
    'og:image': image,
    'og:image:secure_url': image,
    'og:image:alt': page.title,
    'twitter:title': page.title,
    'twitter:description': page.description,
    'twitter:image': image,
    'twitter:image:alt': page.title,
  };

  for (const [property, content] of Object.entries(replacements)) {
    const escapedContent = escapeHtml(content);
    html = replaceTag(
      html,
      new RegExp(`<meta (?:property|name)="${property.replace(':', '\\:')}" content="[^"]*" />`),
      `<meta ${property.startsWith('og:') ? 'property' : 'name'}="${property}" content="${escapedContent}" />`,
    );
  }

  const schema = JSON.stringify(buildSchema(path, page));
  html = html.replace(
    '</head>',
    `    <script type="application/ld+json">${schema}</script>\n  </head>`,
  );
  return html;
}

for (const [path, page] of Object.entries(seoPages)) {
  const outputDirectory =
    path === '/' ? distDirectory : resolve(distDirectory, path.replace(/^\/|\/$/g, ''));
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(resolve(outputDirectory, 'index.html'), renderPageHtml(path, page), 'utf8');
}

const adminHtml = baseHtml
  .replace(/<title>[^<]*<\/title>/, '<title>Admin Dashboard | Dr. Rahul Sinha</title>')
  .replace(
    /<meta name="robots" content="[^"]*" \/>/,
    '<meta name="robots" content="noindex,nofollow" />',
  );
await mkdir(resolve(distDirectory, 'admin'), { recursive: true });
await writeFile(resolve(distDirectory, 'admin', 'index.html'), adminHtml, 'utf8');

console.log(
  `Generated ${Object.keys(seoPages).length} page-specific SEO HTML files and the private admin entry point.`,
);
