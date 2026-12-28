import { createElement, type ReactNode, type SyntheticEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import {
  legacyArticles,
  legacyPagesBySlug,
  getLegacyTreatmentImage,
  topicGroups,
  type WordPressContentEntry,
} from './siteContent';
import wordpressContent from './wordpress-content.json';

const legacyTreatmentContentBySlug = new Map(
  wordpressContent.pages.map((page) => [page.slug, page.content]),
);

const legacyPromotionalLeadBlockCounts: Record<string, number> = {
  'best-gallbladder-surgeon-for-gallbladder-stone-surgery-in-delhi': 3,
  'zsr-circumcision-surgery': 2,
  'piles-surgery-and-there-treatment': 3,
  'anal-fistula-treatment': 1,
  'bariatric-procedure': 2,
  'laparoscopic-cholecystectomy': 1,
  'laparoscopic-appendectomy': 2,
  'hernia-surgeon-in-delhi': 1,
  'bariatric-weight-loss-surgery-hospital-in-delhi': 1,
  'laparoscopic-surgery': 2,
};

const smallDoctorPortraitSource = /(?:^|\/)Dr-Rahul-Sinha--(?:150x150|300x300)\.jpg(?:[?#].*)?$/i;

const legacyContentTags = new Set([
  'abbr',
  'a',
  'b',
  'br',
  'figcaption',
  'figure',
  'h2',
  'h3',
  'h4',
  'img',
  'li',
  'ol',
  'p',
  'strong',
  'ul',
]);

const removedLegacyContentTags = new Set([
  'audio',
  'base',
  'button',
  'embed',
  'form',
  'iframe',
  'input',
  'link',
  'meta',
  'object',
  'script',
  'source',
  'style',
  'svg',
  'video',
]);

type LegacySection = { label: string; href: string };

function safeLegacyUrl(value: string, allowTelephone = false) {
  const url = value.trim();
  if (/^https?:\/\//i.test(url) || (allowTelephone && /^(mailto|tel):/i.test(url))) return url;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  if (url.startsWith('#')) return url;
  return null;
}

function isStandaloneBoldParagraph(element: Element) {
  if (element.tagName !== 'P') return false;

  const meaningfulChildren = Array.from(element.childNodes).filter(
    (child) => child.nodeType !== Node.TEXT_NODE || (child.textContent ?? '').trim(),
  );
  return meaningfulChildren.length === 1
    && meaningfulChildren[0].nodeType === Node.ELEMENT_NODE
    && ['B', 'STRONG'].includes((meaningfulChildren[0] as Element).tagName);
}

function collectLegacySectionHeadings(parsed: Document) {
  const headingIds = new WeakMap<Element, string>();
  const sections: LegacySection[] = [];
  const idCounts = new Map<string, number>();
  const candidates = Array.from(parsed.body.querySelectorAll('h2, h3, h4, p'))
    .filter((element) => ['H2', 'H3', 'H4'].includes(element.tagName) || isStandaloneBoldParagraph(element));

  for (const element of candidates) {
    const label = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!label) continue;

    const baseId = label
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section';
    const duplicateCount = idCounts.get(baseId) ?? 0;
    idCounts.set(baseId, duplicateCount + 1);
    const id = `legacy-${baseId}${duplicateCount ? `-${duplicateCount + 1}` : ''}`;

    headingIds.set(element, id);
    sections.push({ label, href: `#${id}` });
  }

  return { headingIds, sections };
}

function renderLegacyContentNode(
  node: Node,
  key: string,
  fallbackImage: string,
  headingIds: WeakMap<Element, string>,
): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const element = node as Element;
  const tag = element.tagName.toLowerCase();
  if (removedLegacyContentTags.has(tag)) return null;
  if (
    tag === 'p'
    && !element.querySelector('img')
    && !(element.textContent ?? '').replace(/[\s\u00a0\u200b\uFEFF]/g, '')
  ) {
    return null;
  }

  const children = Array.from(element.childNodes)
    .map((child, index) => renderLegacyContentNode(child, `${key}-${index}`, fallbackImage, headingIds))
    .filter((child) => child !== null);

  if (!legacyContentTags.has(tag)) return <>{children}</>;

  const props: Record<string, string | number | undefined> = { key };
  const headingId = headingIds.get(element);
  if (headingId) props.id = headingId;
  if (isStandaloneBoldParagraph(element)) return createElement('h3', props, ...children);

  if (tag === 'a') {
    const href = safeLegacyUrl(element.getAttribute('href') ?? '', true);
    if (href) {
      return createElement('a', { ...props, href }, ...children);
    }
    return <>{children}</>;
  }

  if (tag === 'img') {
    const src = safeLegacyUrl(element.getAttribute('src') ?? '');
    if (!src) return null;
    const alt = element.getAttribute('alt');
    if (alt !== null) props.alt = alt;
    props.src = src;
    props.loading = 'lazy';
    props.decoding = 'async';
    for (const attribute of ['width', 'height']) {
      const value = Number(element.getAttribute(attribute));
      if (Number.isInteger(value) && value > 0 && value <= 2400) props[attribute] = value;
    }
    return createElement('img', {
      ...props,
      onError: (event: SyntheticEvent<HTMLImageElement>) => {
        const image = event.currentTarget;
        if (image.getAttribute('src') !== fallbackImage) image.src = fallbackImage;
      },
    });
  }

  if (tag === 'abbr') {
    const title = element.getAttribute('title');
    if (title) props.title = title;
  }

  return createElement(tag, props, ...children);
}

function removeSmallDoctorPortraits(parsed: Document) {
  for (const image of Array.from(parsed.body.querySelectorAll('img'))) {
    const source = image.getAttribute('src') ?? '';
    const alt = (image.getAttribute('alt') ?? '').trim();
    if (!smallDoctorPortraitSource.test(source) && !/^Dr\.?\s+Rahul\s+Sinha$/i.test(alt)) continue;

    let parent = image.parentElement;
    image.remove();
    while (parent && parent !== parsed.body && !(parent.textContent ?? '').trim() && !parent.querySelector('img')) {
      const outer = parent.parentElement;
      parent.remove();
      parent = outer;
    }
  }
}

function parseLegacyTreatmentContent(content: string, slug: string) {
  const normalizedContent = content.replace(/\[elementor-template\b[^\]]*\]/gi, '');
  const parsed = new DOMParser().parseFromString(normalizedContent, 'text/html');
  removeSmallDoctorPortraits(parsed);
  let remaining = legacyPromotionalLeadBlockCounts[slug] ?? 0;

  for (const element of Array.from(parsed.body.children)) {
    if (!remaining) break;
    if (!(element.textContent ?? '').trim()) continue;

    const images = Array.from(element.querySelectorAll('img'));
    if (images.length) {
      const imageOnlyParagraph = parsed.createElement('p');
      images.forEach((image) => imageOnlyParagraph.append(image.cloneNode(true)));
      element.replaceWith(imageOnlyParagraph);
    } else {
      element.remove();
    }

    remaining -= 1;
  }

  return parsed;
}

function renderLegacyTreatmentContent(content: string, slug: string) {
  const parsed = parseLegacyTreatmentContent(content, slug);
  const { headingIds, sections } = collectLegacySectionHeadings(parsed);
  const fallbackImage = getLegacyTreatmentImage(slug);
  const nodes = Array.from(parsed.body.childNodes)
    .map((node, index) => renderLegacyContentNode(node, `legacy-${index}`, fallbackImage, headingIds))
    .filter((node) => node !== null);
  return { nodes, sections };
}

export function getLegacyTreatmentSections(entry: WordPressContentEntry) {
  const content = legacyTreatmentContentBySlug.get(entry.slug) ?? '';
  if (!content) return [];
  return collectLegacySectionHeadings(parseLegacyTreatmentContent(content, entry.slug)).sections;
}

export function LegacyContentBody({ entry }: { entry: WordPressContentEntry }) {
  const content = legacyTreatmentContentBySlug.get(entry.slug) ?? '';
  if (!content) return null;
  const { nodes } = renderLegacyTreatmentContent(content, entry.slug);

  return <div className="legacy-content-body">{nodes}</div>;
}

export function TreatmentPageSidebar({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <aside className="treatment-sidebar" aria-label="Treatment page shortcuts">
      <section className="treatment-sidebar-cta">
        <span className="treatment-sidebar-icon"><Stethoscope size={18} /></span>
        <span className="treatment-sidebar-eyebrow">PERSONAL GUIDANCE</span>
        <h2>Let’s talk about your care.</h2>
        <p>Discuss your questions about {title.toLowerCase()} with the clinic team.</p>
        <a className="treatment-sidebar-book" href="/appointment/">
          Request a consultation <ArrowRight size={15} />
        </a>
        <a className="treatment-sidebar-phone" href="tel:+919910175955">
          <Phone size={15} /> +91 99101 75955
        </a>
      </section>
      <nav className="treatment-sidebar-nav" aria-label="On this page">
        <span>ON THIS PAGE</span>
        {links.map((link) => (
          <a href={link.href} key={link.href}><i /> {link.label}</a>
        ))}
      </nav>
      <div className="treatment-sidebar-location">
        <MapPin size={16} />
        <p>Consultations at Max Healthcare<br /><strong>Pitampura &amp; Shalimar Bagh</strong></p>
      </div>
    </aside>
  );
}

type TreatmentLink = {
  title: string;
  slug: string;
  publicPath: string;
  category: string;
  image: string;
  description: string;
  procedures: string[];
};

type AdditionalTreatmentArea = {
  title: string;
  sectionId: string;
  category: string;
  description: string;
  procedures: string[];
};

export function TreatmentDirectoryPage({
  treatments,
  additionalAreas,
}: {
  treatments: TreatmentLink[];
  additionalAreas: AdditionalTreatmentArea[];
}) {
  return (
    <section className="content-directory treatment-directory-page section-pad">
      <div className="container">
        <div className="treatment-directory-hero">
          <div className="section-index"><i /> TREATMENTS &amp; SURGICAL CARE</div>
          <h1>Explore areas of <em>care.</em></h1>
          <p>
            Start with the current treatment areas and learn how to prepare for a conversation
            with the clinic.
          </p>
          <div className="treatment-directory-hero-actions">
            <a className="button button-dark" href="/appointment/">
              <CalendarDays size={15} /> Request a consultation <ArrowRight size={15} />
            </a>
            <a className="inline-link" href="/#patient-guide">
              Prepare for a visit <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <div className="treatment-directory-grid">
          {treatments.map((treatment) => (
            <article className="treatment-directory-card" key={treatment.slug}>
              <div className="treatment-directory-image">
                <img
                  src={treatment.image}
                  alt={`${treatment.title} treatment information`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="treatment-directory-card-copy">
                <span className="treatment-directory-category">{treatment.category}</span>
                <h2>{treatment.title}</h2>
                <p>{treatment.description}</p>
                <ul>
                  {treatment.procedures.slice(0, 3).map((procedure) => (
                    <li key={procedure}><Check size={11} /> {procedure}</li>
                  ))}
                </ul>
                <a href={treatment.publicPath}>
                  Explore this service <ArrowRight size={14} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <section className="treatment-directory-specialties" aria-label="Additional surgical services">
          <div className="treatment-specialties-heading">
            <span className="main-page-kicker">MORE AREAS OF CARE</span>
            <h2>Additional surgical <em>services.</em></h2>
          </div>
          <div className="treatment-specialties-grid">
            {additionalAreas.map((area) => (
              <article className="treatment-specialty-panel" id={area.sectionId} key={area.sectionId}>
                <div>
                  <span className="treatment-directory-category">{area.category}</span>
                  <h3>{area.title}</h3>
                  <p>{area.description}</p>
                  <ul>
                    {area.procedures.map((procedure) => (
                      <li key={procedure}><Check size={12} /> {procedure}</li>
                    ))}
                  </ul>
                </div>
                <a className="button button-dark" href="/appointment/">
                  Ask the clinic <ArrowRight size={14} />
                </a>
              </article>
            ))}
          </div>
        </section>
        <div className="treatment-directory-steps">
          <article><h2>Start with an assessment</h2><p>Share your concerns and relevant history during a consultation.</p></article>
          <article><h2>Understand your options</h2><p>Discuss suitable options, questions and considerations with the surgeon.</p></article>
          <article><h2>Plan the next step</h2><p>Agree on a plan based on individual clinical assessment.</p></article>
        </div>
        <section className="treatment-topic-library" aria-label="All treatment guides and procedures">
          <div className="treatment-specialties-heading">
            <span className="main-page-kicker">GUIDES &amp; PROCEDURES</span>
            <h2>Explore more treatment <em>topics.</em></h2>
            <p>Browse treatment information by area and open any topic for its full details.</p>
          </div>
          <div className="treatment-topic-groups">
            {topicGroups.map((group) => {
              const pages = group.slugs
                .map((slug) => legacyPagesBySlug.get(slug))
                .filter((page): page is WordPressContentEntry => Boolean(page));

              if (!pages.length) return null;

              return (
                <section className="treatment-topic-group" key={group.title}>
                  <h2>{group.title}</h2>
                  <div>
                    {pages.map((page) => (
                      <a href={page.path} key={page.slug}>
                        <span>{page.title}</span><ArrowRight size={15} />
                      </a>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
}

export function ArticleDirectoryPage() {
  return (
    <section className="content-directory section-pad">
      <div className="container">
        <div className="section-index"><span>01</span><i /> HEALTH ARTICLES</div>
        <div className="content-page-heading">
          <h1>Health articles</h1>
          <p>Earlier articles are retained in the migration archive while their clinical information is reviewed.</p>
        </div>
        <div className="legacy-review-banner">
          <BookOpen size={19} />
          <p>
            These pages are not currently published as medical guidance. A clinician should review
            them before their content is made available.
          </p>
        </div>
        <div className="articles-grid legacy-articles-grid">
          {legacyArticles.map((article) => (
            <a className="article-card" href={article.path} key={article.slug}>
              <span>REVIEW IN PROGRESS <ArrowUpRight size={15} /></span>
              <h2>{article.title}</h2>
              <p>This previously published article is temporarily unavailable while it is reviewed.</p>
              <strong>View review notice <ArrowRight size={15} /></strong>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function LegacyReviewNotice({ children }: { children: string }) {
  return (
    <div className="legacy-review-banner">
      <ShieldCheck size={19} />
      <p>{children}</p>
    </div>
  );
}

export function LegacyPage({ entry }: { entry: WordPressContentEntry }) {
  return (
    <article className="legacy-page-layout section-pad">
      <div className="container">
        <a className="legacy-layout-back-link" href="/">Back to the site <ArrowRight size={14} /></a>
        <div className="section-index"><span>PAGE</span><i /> ARCHIVE REVIEW</div>
        <h1>{entry.title}</h1>
        <LegacyReviewNotice>
          This page is kept at its original URL. The imported content below is from the previous
          website and has not been verified for accuracy or current availability.
        </LegacyReviewNotice>
        <LegacyContentBody entry={entry} />
        <div className="migrated-content-cta">
          <p>For current information, contact the clinic directly.</p>
          <a className="button button-dark" href="/appointment/">
            Contact the clinic <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </article>
  );
}

export function LegacyTreatmentPage({
  entry,
  image,
}: {
  entry: WordPressContentEntry;
  image: string | null;
}) {
  const sections = getLegacyTreatmentSections(entry);

  return (
    <section className="treatment-page section-pad">
      <div
        className="treatment-page-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(10, 45, 42, 0.58), rgba(10, 45, 42, 0.58)), url("${image ?? '/images/treatments/laparoscopic-surgery.jpg'}")`,
        }}
      >
        <div className="container treatment-hero-copy">
          <div className="section-index"><i /> TREATMENT INFORMATION</div>
          <h1>{entry.title}</h1>
          <div className="treatment-page-actions">
            <a className="button button-dark" href="/appointment/">
              <CalendarDays size={15} /> Request a consultation <ArrowRight size={16} />
            </a>
            <a className="inline-link" href="/treatments/">
              Browse treatment topics <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="treatment-content-layout">
          <TreatmentPageSidebar
            title={entry.title}
            links={[
              ...(sections.length
                ? sections
                : [{ label: 'Treatment information', href: '#treatment-article' }]),
              { label: 'Plan a consultation', href: '#treatment-appointment' },
            ]}
          />
          <div className="treatment-detail-main">
            <section
              className="treatment-page-information"
              id="treatment-article"
              aria-label={entry.title}
            >
              <LegacyContentBody entry={entry} />
            </section>
            <section className="treatment-visit-panel" id="treatment-appointment">
              <div className="treatment-visit-icon"><CalendarDays size={20} /></div>
              <div>
                <span className="main-page-kicker">NEXT STEP</span>
                <h2>Discuss your questions with the clinic.</h2>
                <p>Request a consultation to talk through your concerns and possible next steps.</p>
              </div>
              <a className="button button-dark" href="/appointment/">
                Plan a consultation <ArrowRight size={15} />
              </a>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LegacyBlogPostPage({ entry }: { entry: WordPressContentEntry }) {
  return (
    <article className="legacy-blog-post-layout section-pad">
      <div className="container">
        <a className="legacy-layout-back-link" href="/blog-left-sidebar/">
          <BookOpen size={14} /> All articles
        </a>
        <header>
          <div className="section-index"><span>ARTICLE</span><i /> EDITORIAL REVIEW</div>
          <h1>{entry.title}</h1>
          <p>From the previous website archive</p>
        </header>
        <LegacyReviewNotice>
          This article remains at its original URL, but its previous medical content is withheld
          until it has been reviewed by the clinic.
        </LegacyReviewNotice>
        <a className="button button-dark" href="/appointment/">
          Contact the clinic <ArrowRight size={15} />
        </a>
      </div>
    </article>
  );
}
