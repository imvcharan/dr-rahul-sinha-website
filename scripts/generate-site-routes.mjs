import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const contentDirectory = resolve(root, 'client/src/content');
const publicDirectory = resolve(root, 'client/public');
const domain = 'https://drrahulsinha.com';
const inventory = JSON.parse(
  await readFile(resolve(contentDirectory, 'legacy-sitemap-inventory.json'), 'utf8'),
);
const wordpress = JSON.parse(
  await readFile(resolve(contentDirectory, 'wordpress-content.json'), 'utf8'),
);

function normalizePath(path) {
  const normalized = path.replace(/\/+$/, '');
  return normalized || '/';
}

const contentPaths = new Set([
  ...wordpress.pages.map((entry) => normalizePath(entry.path)),
  ...wordpress.articles.map((entry) => normalizePath(entry.path)),
]);
const canonicalPaths = new Set(inventory.canonicalRoutes.map(normalizePath));
const routePaths = new Set();
const redirectPaths = new Set();

for (const route of inventory.legacyRoutes) {
  const sourcePath = normalizePath(route.sourcePath);
  if (routePaths.has(sourcePath)) {
    throw new Error(`Duplicate legacy route in inventory: ${route.sourcePath}`);
  }
  routePaths.add(sourcePath);

  if (route.action === 'preserve' && sourcePath !== '/' && !contentPaths.has(sourcePath)) {
    throw new Error(`Preserved route has no imported WordPress content: ${route.sourcePath}`);
  }

  if (route.action === 'redirect') {
    redirectPaths.add(sourcePath);
    const targetPath = normalizePath(route.targetPath.split('#')[0]);
    if (
      targetPath !== '/'
      && targetPath !== '/articles'
      && !contentPaths.has(targetPath)
      && !canonicalPaths.has(targetPath)
    ) {
      throw new Error(`Redirect target is not a known route: ${route.sourcePath} -> ${route.targetPath}`);
    }
  }
}

for (const entry of [...wordpress.pages, ...wordpress.articles]) {
  const path = normalizePath(entry.path);
  if (!contentPaths.has(path) || (!routePaths.has(path) && !redirectPaths.has(path))) {
    throw new Error(`Imported WordPress content is not classified in the sitemap inventory: ${path}`);
  }
}

for (const route of inventory.canonicalRoutes) {
  if (!route.startsWith('/')) {
    throw new Error(`Canonical route must start with "/": ${route}`);
  }
}

const redirectRules = [
  'https://www.drrahulsinha.com/* https://drrahulsinha.com/:splat 301!',
  'http://www.drrahulsinha.com/* https://drrahulsinha.com/:splat 301!',
  'http://drrahulsinha.com/* https://drrahulsinha.com/:splat 301!',
];

const apacheRedirects = [
  'RewriteEngine On',
  '',
  'RewriteCond %{HTTP_HOST} ^www\\.drrahulsinha\\.com$ [NC]',
  'RewriteRule ^ https://drrahulsinha.com%{REQUEST_URI} [R=301,L,NE]',
  '',
  'RewriteCond %{HTTPS} !=on',
  'RewriteCond %{HTTP_HOST} ^drrahulsinha\\.com$ [NC]',
  'RewriteRule ^ https://drrahulsinha.com%{REQUEST_URI} [R=301,L,NE]',
  '',
];

for (const route of inventory.legacyRoutes) {
  if (route.action !== 'redirect') continue;

  const sourcePath = route.sourcePath.replace(/\/+/g, '/');
  const paths = new Set([
    sourcePath,
    sourcePath === '/' ? '/' : sourcePath.replace(/\/$/, ''),
    sourcePath.endsWith('/') ? sourcePath : `${sourcePath}/`,
  ]);
  for (const path of paths) {
    if (path === '/') continue;
    redirectRules.push(`${path} ${route.targetPath} 301!`);
  }

  const pattern = sourcePath.replace(/^\/|\/$/g, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  apacheRedirects.push(`RewriteRule ^${pattern}/?$ ${route.targetPath} [R=301,L,NE]`);
}

redirectRules.push('/* /index.html 200');
apacheRedirects.push(
  '',
  'RewriteCond %{REQUEST_FILENAME} !-f',
  'RewriteCond %{REQUEST_FILENAME} !-d',
  'RewriteRule ^ index.html [L]',
);

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...inventory.canonicalRoutes.map((path) => `  <url><loc>${domain}${path === '/' ? '/' : path}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

await mkdir(publicDirectory, { recursive: true });
await Promise.all([
  writeFile(resolve(publicDirectory, '_redirects'), `${redirectRules.join('\n')}\n`, 'utf8'),
  writeFile(resolve(publicDirectory, '.htaccess'), `${apacheRedirects.join('\n')}\n`, 'utf8'),
  writeFile(resolve(publicDirectory, 'sitemap.xml'), sitemap, 'utf8'),
  writeFile(
    resolve(publicDirectory, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${domain}/sitemap.xml\n`,
    'utf8',
  ),
]);

console.log(
  `Verified ${inventory.legacyRoutes.length} legacy route decisions (${inventory.legacyRoutes.filter((route) => route.action === 'redirect').length} redirects); wrote SEO and hosting assets.`,
);
