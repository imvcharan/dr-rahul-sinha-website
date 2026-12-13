import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ShieldCheck } from 'lucide-react';
import {
  legacyArticles,
  legacyPagesBySlug,
  topicGroups,
  type WordPressContentEntry,
} from './siteContent';

type TreatmentLink = {
  number: string;
  title: string;
  slug: string;
  category: string;
  image: string;
  description: string;
  procedures: string[];
};

type AdditionalTreatmentArea = {
  number: string;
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
          <div className="section-index"><span>01</span><i /> TREATMENTS &amp; SURGICAL CARE</div>
          <h1>Explore areas of <em>care.</em></h1>
          <p>
            Start with the current treatment areas and learn how to prepare for a conversation
            with the clinic.
          </p>
          <div className="treatment-directory-hero-actions">
            <a className="button button-dark" href="/#appointment">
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
                <span>{treatment.number} / 06</span>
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
                <a href={`/treatments/${treatment.slug}/`}>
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
                  <span className="treatment-specialty-index">{area.number} / 06</span>
                  <span className="treatment-directory-category">{area.category}</span>
                  <h3>{area.title}</h3>
                  <p>{area.description}</p>
                  <ul>
                    {area.procedures.map((procedure) => (
                      <li key={procedure}><Check size={12} /> {procedure}</li>
                    ))}
                  </ul>
                </div>
                <a className="button button-dark" href="/#appointment">
                  Ask the clinic <ArrowRight size={14} />
                </a>
              </article>
            ))}
          </div>
        </section>
        <div className="treatment-directory-steps">
          <article><span>01</span><h2>Start with an assessment</h2><p>Share your concerns and relevant history during a consultation.</p></article>
          <article><span>02</span><h2>Understand your options</h2><p>Discuss suitable options, questions and considerations with the surgeon.</p></article>
          <article><span>03</span><h2>Plan the next step</h2><p>Agree on a plan based on individual clinical assessment.</p></article>
        </div>
        <div className="legacy-review-banner">
          <ShieldCheck size={19} />
          <p>
            Additional legacy pages are retained while their medical and pricing details are
            reviewed. Confirm current services and availability with the clinic.
          </p>
        </div>
        <details className="archived-treatment-topics">
          <summary>Browse other archived topics <ArrowUpRight size={15} /></summary>
          <div className="legacy-topic-groups">
            {topicGroups.map((group) => {
              const pages = group.slugs
                .map((slug) => legacyPagesBySlug.get(slug))
                .filter((page): page is WordPressContentEntry => Boolean(page));

              if (!pages.length) return null;

              return (
                <section className="legacy-topic-group" key={group.title}>
                  <h2>{group.title}</h2>
                  <div>
                    {pages.map((page) => (
                      <a href={page.path} key={page.slug}>
                        <span>{page.title}</span><ArrowUpRight size={15} />
                      </a>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </details>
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

export function MigratedContentPage({ entry }: { entry: WordPressContentEntry }) {
  return (
    <article className="migrated-content-page section-pad">
      <div className="container">
        <a className="treatment-breadcrumb" href={entry.type === 'article' ? '/articles/' : '/treatments/'}>
          <ArrowRight size={14} /> {entry.type === 'article' ? 'All articles' : 'Explore the site'}
        </a>
        <div className="section-index">
          <span>{entry.type === 'article' ? 'ARTICLE' : 'ARCHIVE'}</span><i /> REVIEW IN PROGRESS
        </div>
        <h1>{entry.title}</h1>
        <div className="legacy-review-banner">
          <ShieldCheck size={19} />
          <p>
            This page is present in the previous website, but its original content is not being
            republished until the clinic verifies its accuracy and current availability. Please
            contact the clinic for up-to-date information.
          </p>
        </div>
        <div className="migrated-content-cta">
          <p>For personal guidance, arrange a consultation with the clinic.</p>
          <a className="button button-dark" href="/#appointment">
            Contact the clinic <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </article>
  );
}
