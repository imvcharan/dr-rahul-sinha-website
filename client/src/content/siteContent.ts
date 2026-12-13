import wordpressIndex from './wordpress-index.json';
import legacySitemapInventory from './legacy-sitemap-inventory.json';

export type WordPressContentEntry = {
  id: number;
  slug: string;
  path: string;
  title: string;
  modified: string;
  type: 'page' | 'article';
};

export const legacyPages = wordpressIndex.pages as WordPressContentEntry[];
export const legacyArticles = wordpressIndex.articles as WordPressContentEntry[];

export const legacyPagesBySlug = new Map(legacyPages.map((page) => [page.slug, page]));
export const legacyArticlesBySlug = new Map(legacyArticles.map((article) => [article.slug, article]));

export function normalizeSitePath(path: string) {
  const normalized = path.replace(/\/+$/, '');
  return normalized || '/';
}

export const legacyPagesByPath = new Map(
  legacyPages.map((page) => [normalizeSitePath(page.path), page]),
);
export const legacyArticlesByPath = new Map(
  legacyArticles.map((article) => [normalizeSitePath(article.path), article]),
);

type SitemapInventoryEntry = {
  sourcePath: string;
  action: 'preserve' | 'redirect';
  targetPath: string;
  reason: string;
};

export const sitemapInventory = legacySitemapInventory.legacyRoutes as SitemapInventoryEntry[];
export const canonicalSiteRoutes = legacySitemapInventory.canonicalRoutes;
export const legacyRedirects: Record<string, string> = Object.fromEntries(
  sitemapInventory
    .filter((route) => route.action === 'redirect')
    .map((route) => [normalizeSitePath(route.sourcePath), route.targetPath]),
);

export const topicGroups: { title: string; slugs: string[] }[] = [
  {
    title: 'Hernia information',
    slugs: [
      'types-of-hernia',
      'pre-and-post-surgery-instructions-of-hernia-surgery',
      'hernia-surgery-costs-in-delhi',
    ],
  },
  {
    title: 'Gallbladder information',
    slugs: ['laparoscopic-cholecystectomy'],
  },
  {
    title: 'Laparoscopic and related topics',
    slugs: [
      'laparoscopic-appendectomy',
      'diagnostic-laparoscopy',
      'rectal-prolapse-surgeon',
      'gerd-treatment',
    ],
  },
  {
    title: 'Bariatric information',
    slugs: [
      'bariatric-procedure',
      'faqs-about-bariatric-surgery',
      'weight-loss-surgery-in-delhi',
      'gastric-banding-surgery',
      'gastric-sleeve-surgery',
      'roux-en-y-gastric-bypass',
      'mini-gastric-bypass-surgery-in-delhi',
      'revision-bariatric-surgery',
      'diabetic-surgery',
    ],
  },
  {
    title: 'Other previously published topics',
    slugs: [
      'piles-surgery-and-there-treatment',
      'anal-fissure-treatment-in-delhi',
      'anal-fissure',
      'anal-fistula-treatment',
      'pilonidal-sinus-laser-surgery',
      'surgical-treatment-of-excess-sweating',
      'hyperhindrosis-surgeon',
      'zsr-circumcision-surgery',
    ],
  },
];
