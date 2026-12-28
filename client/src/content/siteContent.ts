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

const legacyPageTitleCorrections = new Map([
  ['piles-surgery-and-there-treatment', 'Piles Surgery and Treatment'],
  ['hyperhindrosis-surgeon', 'Hyperhidrosis Surgeon'],
  ['faqs-about-bariatric-surgery', 'FAQs About Bariatric Surgery'],
]);

export const legacyPages = (wordpressIndex.pages as WordPressContentEntry[]).map((page) => {
  const title = legacyPageTitleCorrections.get(page.slug);
  return title ? { ...page, title } : page;
});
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

export type LegacyRouteEntry = {
  sourcePath: string;
  action: 'preserve';
  targetPath: string;
  reason: string;
};

export const sitemapInventory = legacySitemapInventory.legacyRoutes as LegacyRouteEntry[];
export const canonicalSiteRoutes = legacySitemapInventory.canonicalRoutes;
export const legacyRoutesByPath = new Map(
  sitemapInventory.map((route) => [normalizeSitePath(route.sourcePath), route]),
);

const legacyTreatmentSlugs = new Set([
  'piles-surgery-and-there-treatment',
  'anal-fissure-treatment-in-delhi',
  'faqs-about-bariatric-surgery',
  'bariatric-procedure',
  'gastric-banding-surgery',
  'gastric-sleeve-surgery',
  'roux-en-y-gastric-bypass',
  'mini-gastric-bypass-surgery-in-delhi',
  'revision-bariatric-surgery',
  'diabetic-surgery',
  'surgical-treatment-of-excess-sweating',
  'laparoscopic-appendectomy',
  'rectal-prolapse-surgeon',
  'gerd-treatment',
  'anal-fistula-treatment',
  'zsr-circumcision-surgery',
  'anal-fissure',
  'pilonidal-sinus-laser-surgery',
  'hyperhindrosis-surgeon',
  'hernia-surgeon-in-delhi',
  'types-of-hernia',
  'types-of-hernia-surgery',
  'pre-and-post-surgery-instructions-of-hernia-surgery',
  'hernia-surgery-costs-in-delhi',
  'laparoscopic-cholecystectomy',
  'diagnostic-laparoscopy',
  'bariatric-weight-loss-surgery-hospital-in-delhi',
  'weight-loss-surgery-in-delhi',
  'best-gallbladder-surgeon-for-gallbladder-stone-surgery-in-delhi',
  'laparoscopic-surgery',
]);

export function isLegacyTreatment(entry: WordPressContentEntry | null, path: string) {
  const slug = entry?.slug ?? normalizeSitePath(path).split('/').pop() ?? '';
  return legacyTreatmentSlugs.has(slug);
}

export function getLegacyTreatmentImage(path: string) {
  const slug = normalizeSitePath(path).split('/').pop() ?? '';
  if (/hernia/.test(slug)) return '/images/treatments/hernia-surgery.jpg';
  if (/gallbladder|cholecystectomy/.test(slug)) return '/images/treatments/gallbladder-care.jpg';
  if (/bariatric|gastric|weight-loss|diabetic-surgery/.test(slug)) {
    return '/images/treatments/bariatric-surgery.jpg';
  }
  if (/laparoscopic|appendectomy/.test(slug)) {
    return '/images/treatments/laparoscopic-surgery.jpg';
  }
  return '/images/treatments/laparoscopic-surgery.jpg';
}

export const topicGroups: { title: string; slugs: string[] }[] = [
  {
    title: 'Hernia information',
    slugs: [
      'types-of-hernia',
      'types-of-hernia-surgery',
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
    title: 'Other treatment topics',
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
