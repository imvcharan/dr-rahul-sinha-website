import type { ReactNode } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Microscope,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import './main-site-pages.css';

export type MainPageSlug =
  | 'about-drrahul'
  | 'awards-education'
  | 'doctors'
  | 'gallery'
  | 'research-publication';

export const mainPageMetadata: Record<MainPageSlug, { title: string; description: string }> = {
  'about-drrahul': {
    title: 'About Dr. Rahul Sinha',
    description: 'Meet Dr. Rahul Sinha, learn about his surgical practice, and prepare for a consultation in New Delhi.',
  },
  'awards-education': {
    title: 'Awards and Education',
    description: 'Explore the education and professional development recorded in Dr. Rahul Sinha’s profile.',
  },
  doctors: {
    title: 'Doctors',
    description: 'Meet Dr. Rahul Sinha and find current clinic contact information for care in New Delhi.',
  },
  gallery: {
    title: 'Gallery',
    description: 'View images from Dr. Rahul Sinha’s surgical care areas and consultation profile.',
  },
  'research-publication': {
    title: 'Research and Publications',
    description: 'Review the academic and research information recorded in Dr. Rahul Sinha’s earlier profile.',
  },
};

export function isMainPageSlug(slug: string): slug is MainPageSlug {
  return Object.prototype.hasOwnProperty.call(mainPageMetadata, slug);
}

export type MainPageTreatment = {
  title: string;
  slug: string;
  publicPath: string;
  category: string;
  image: string;
  description: string;
};

type MainSitePageProps = {
  slug: MainPageSlug;
  treatments: MainPageTreatment[];
};

type PageIntroProps = {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  children?: ReactNode;
};

function PageIntro({ eyebrow, title, accent, description, children }: PageIntroProps) {
  return (
    <header className="main-page-intro">
      <div className="care-eyebrow"><i /> {eyebrow} <i /></div>
      <h1>{title} <em>{accent}</em></h1>
      <p>{description}</p>
      {children && <div className="main-page-intro-actions">{children}</div>}
    </header>
  );
}

function MainPageCta({ label = 'Request a consultation' }: { label?: string }) {
  return (
    <a className="main-page-cta" href="/appointment/">
      <CalendarDays size={15} /> {label} <ArrowRight size={15} />
    </a>
  );
}

function AboutProfilePage({ treatments }: { treatments: MainPageTreatment[] }) {
  return (
    <div className="main-site-page about-profile-page">
      <section className="main-page-hero section-pad">
        <div className="container">
          <PageIntro
            eyebrow="ABOUT DR. RAHUL SINHA"
            title="Surgical experience,"
            accent="care that listens."
            description="Learn about Dr. Sinha’s practice and the thoughtful, individual approach that guides each consultation."
          >
            <MainPageCta />
            <a className="main-page-secondary-link" href="/#approach">How care works <ArrowRight size={14} /></a>
          </PageIntro>
          <div className="about-profile-layout">
            <div className="about-profile-photo">
              <img src="/images/about/dr-rahul-sinha.jpg" alt="Dr. Rahul Sinha speaking with a patient" />
              <div className="about-profile-photo-caption">
                <span><MapPin size={14} /></span>
                <div><strong>Max Healthcare</strong><small>Pitampura &amp; Shalimar Bagh, New Delhi</small></div>
              </div>
            </div>
            <div className="about-profile-copy">
              <span className="main-page-kicker">MEET YOUR CONSULTANT</span>
              <h2>Dr. Rahul Sinha</h2>
              <p className="about-profile-role">Senior Consultant General &amp; Laparoscopic Surgeon</p>
              <p>
                Dr. Sinha brings more than 24 years of surgical experience to consultations in
                New Delhi. His practice includes general, laparoscopic and bariatric surgery.
                He works with each patient to understand their concerns, explain relevant
                options and agree on appropriate next steps after clinical assessment.
              </p>
              <div className="about-profile-facts">
                <div><Clock3 size={17} /><strong>24+ years</strong><span>of experience</span></div>
                <div><GraduationCap size={18} /><strong>MBBS · DNB</strong><span>General Surgery</span></div>
                <div><MapPin size={17} /><strong>Two locations</strong><span>Max Healthcare, New Delhi</span></div>
              </div>
              <div className="about-profile-actions">
                <MainPageCta label="Meet with Dr. Sinha" />
                <a className="main-page-call-link" href="tel:+919910175955"><Phone size={15} /> Call the clinic</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="main-page-section section-pad">
        <div className="container">
          <div className="main-page-section-heading">
            <span className="main-page-kicker">AREAS OF PRACTICE</span>
            <h2>Care shaped around <em>your needs.</em></h2>
            <p>Explore current areas of care and discuss which options may be appropriate for you.</p>
          </div>
          <div className="main-page-specialty-grid">
            {treatments.map((treatment) => (
              <a className="main-page-specialty-card" href={treatment.publicPath} key={treatment.slug}>
                <span>{treatment.category}</span>
                <h3>{treatment.title}</h3>
                <p>{treatment.description}</p>
                <strong>Explore this area <ArrowRight size={14} /></strong>
              </a>
            ))}
          </div>
          <div className="main-page-note">
            <ShieldCheck size={18} />
            <p>Every recommendation follows an individual consultation and clinical assessment.</p>
          </div>
        </div>
      </section>

      <section className="main-page-approach-band section-pad">
        <div className="container main-page-approach-layout">
          <div>
            <span className="main-page-kicker">A PERSONAL APPROACH</span>
            <h2>Good care begins with <em>a conversation.</em></h2>
          </div>
          <div className="main-page-approach-points">
            <p><span>01</span><strong>Listen first</strong><small>Share what is concerning you and what you hope to understand.</small></p>
            <p><span>02</span><strong>Explain clearly</strong><small>Discuss relevant options, questions and considerations.</small></p>
            <p><span>03</span><strong>Plan together</strong><small>Agree on next steps based on your individual assessment.</small></p>
          </div>
        </div>
      </section>
    </div>
  );
}

function AwardsEducationPage() {
  const credentials = [
    { year: '1997', title: 'MBBS', detail: 'T.N. Medical College, Mumbai, Maharashtra', icon: GraduationCap },
    { year: '2006', title: 'DNB · General Surgery', detail: 'St. Stephen’s Hospital, Tis Hazari, Delhi', icon: BadgeCheck },
  ];
  const fellowships = [
    'Fellowship in Advanced Laparoscopic Surgery · Hernia',
    'Fellowship in Advanced Laparoscopic Surgery · Colorectal',
    'Fellowship in Advanced Laparoscopic Surgery · Upper GI',
    'Fellowship in Advanced Laparoscopic Surgery · Bariatric Surgery',
  ];

  return (
    <div className="main-site-page credentials-page">
      <section className="main-page-hero section-pad">
        <div className="container">
          <PageIntro
            eyebrow="EDUCATION & PROFESSIONAL DEVELOPMENT"
            title="A foundation in"
            accent="surgical learning."
            description="Education, fellowships and professional development recorded in Dr. Sinha’s previous profile."
          >
            <MainPageCta label="Discuss your care" />
          </PageIntro>
          <div className="credentials-highlight">
            {credentials.map(({ year, title, detail, icon: Icon }) => (
              <article className="credential-highlight-card" key={title}>
                <span className="credential-highlight-icon"><Icon size={20} /></span>
                <small>{year}</small>
                <h2>{title}</h2>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="main-page-section section-pad">
        <div className="container credentials-content-grid">
          <div className="credentials-fellowships">
            <span className="main-page-kicker">FELLOWSHIPS</span>
            <h2>Advanced surgical <em>training.</em></h2>
            <ul>
              {fellowships.map((fellowship) => <li key={fellowship}><Check size={15} /> {fellowship}</li>)}
            </ul>
          </div>
          <div className="credentials-development-card">
            <span className="main-page-kicker">CONTINUING DEVELOPMENT</span>
            <h2>Learning throughout <em>practice.</em></h2>
            <p>
              The former profile records participation in Ethicon Institute of Surgical Education
              courses, surgical CME activities in North Delhi, and postgraduate teaching at
              St. Stephen’s Hospital.
            </p>
            <div className="credentials-development-facts">
              <span><BookOpen size={16} /> Surgical CME participation</span>
              <span><HeartHandshake size={16} /> Postgraduate teaching</span>
            </div>
          </div>
        </div>
        <div className="container">
          <div className="main-page-note credentials-review-note">
            <Award size={18} />
            <p>
              The original page lists education and fellowships but no named awards. Please
              contact the clinic to confirm or update these legacy profile details.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function DoctorsPage() {
  return (
    <div className="main-site-page doctors-page">
      <section className="main-page-hero section-pad">
        <div className="container">
          <PageIntro
            eyebrow="OUR DOCTORS"
            title="Meet the surgeon"
            accent="behind your care."
            description="Get to know Dr. Rahul Sinha and find the clinic details you need to arrange a consultation."
          >
            <MainPageCta />
            <a className="main-page-secondary-link" href="tel:+919910175955"><Phone size={14} /> Call the clinic</a>
          </PageIntro>
          <article className="doctor-profile-feature">
            <img src="/images/about/dr-rahul-sinha.jpg" alt="Dr. Rahul Sinha speaking with a patient" />
            <div className="doctor-profile-feature-copy">
              <span className="main-page-kicker">SENIOR CONSULTANT</span>
              <h2>Dr. Rahul Sinha</h2>
              <p className="doctor-profile-title">General, Laparoscopic &amp; Bariatric Surgeon</p>
              <p>
                Dr. Sinha sees patients at Max Healthcare centres in Pitampura and Shalimar Bagh,
                New Delhi. Consultations focus on understanding your concerns and discussing
                appropriate options following assessment.
              </p>
              <div className="doctor-profile-credentials">
                <span><GraduationCap size={16} /> MBBS, DNB (General Surgery)</span>
                <span><Clock3 size={16} /> 24+ years’ experience</span>
                <span><MapPin size={16} /> Pitampura &amp; Shalimar Bagh</span>
              </div>
              <MainPageCta label="Request an appointment" />
            </div>
          </article>
          <article className="doctor-legacy-card">
            <span><BookOpen size={17} /> LEGACY TEAM LISTING</span>
            <div>
              <h3>Dr. Nazim Ali Idrisi</h3>
              <p>
                This name appears on the previous team page, but the imported profile does not
                confirm a current specialty or availability. Contact the clinic for up-to-date
                team information.
              </p>
            </div>
            <a href="/appointment/">Ask the clinic <ArrowRight size={14} /></a>
          </article>
        </div>
      </section>
      <section className="main-page-section section-pad">
        <div className="container">
          <div className="main-page-section-heading">
            <span className="main-page-kicker">CARE LOCATIONS</span>
            <h2>Consult in <em>North Delhi.</em></h2>
          </div>
          <div className="doctor-locations-grid">
            <article><MapPin size={19} /><span>MAX MULTISPECIALITY CENTRE</span><h3>Pitampura</h3><p>New Delhi</p></article>
            <article><MapPin size={19} /><span>MAX MULTISPECIALITY CENTRE</span><h3>Shalimar Bagh</h3><p>New Delhi</p></article>
          </div>
        </div>
      </section>
    </div>
  );
}

function GalleryPage({ treatments }: { treatments: MainPageTreatment[] }) {
  const galleryItems = [
    { title: 'Dr. Rahul Sinha', caption: 'Consultation and patient conversation', image: '/images/about/dr-rahul-sinha.jpg' },
    ...treatments.map((treatment) => ({
      title: treatment.title,
      caption: treatment.category,
      image: treatment.image,
    })),
  ];

  return (
    <div className="main-site-page gallery-page">
      <section className="main-page-hero section-pad">
        <div className="container">
          <PageIntro
            eyebrow="GALLERY"
            title="A closer look at"
            accent="surgical care."
            description="Explore images used to introduce Dr. Sinha’s practice and current areas of care."
          />
          <div className="gallery-grid">
            {galleryItems.map((item, index) => (
              <figure className={`gallery-item gallery-item-${index + 1}`} key={item.title}>
                <img
                  src={item.image}
                  alt={`${item.title} - ${item.caption}`}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption><span>{item.caption}</span><strong>{item.title}</strong></figcaption>
              </figure>
            ))}
          </div>
          <div className="main-page-note gallery-disclaimer">
            <ShieldCheck size={18} />
            <p>Images are illustrative and do not represent individual patient outcomes or treatment recommendations.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ResearchPublicationsPage() {
  return (
    <div className="main-site-page research-page">
      <section className="main-page-hero section-pad">
        <div className="container">
          <PageIntro
            eyebrow="RESEARCH & PUBLICATIONS"
            title="Academic work,"
            accent="carefully documented."
            description="A clear record of the academic information available in Dr. Sinha’s previous profile."
          />
          <div className="research-feature">
            <div className="research-feature-icon"><Microscope size={23} /></div>
            <div className="research-feature-copy">
              <span className="main-page-kicker">POSTGRADUATE THESIS TOPIC · LEGACY PROFILE</span>
              <h2>Prognostic significance of ER-PR versus HER2Neu receptor status in early carcinoma breast</h2>
              <p>
                This thesis topic is reproduced from the former profile. It is presented as an
                academic record, not as current clinical guidance.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="main-page-section section-pad">
        <div className="container research-details-grid">
          <article className="research-detail-card">
            <span className="main-page-kicker">ACADEMIC ACTIVITY</span>
            <h2>Teaching &amp; <em>continued learning.</em></h2>
            <p>
              The archived profile records surgical CME participation, Ethicon Institute of
              Surgical Education courses, and involvement in postgraduate teaching at
              St. Stephen’s Hospital.
            </p>
            <div className="research-detail-fact"><BookOpen size={17} /> Details and dates require confirmation with the clinic.</div>
          </article>
          <article className="research-detail-card research-citation-card">
            <span className="main-page-kicker">PUBLICATION RECORD</span>
            <h2>Complete citations <em>matter.</em></h2>
            <p>
              The source page does not include full journal citations, publication dates or
              links. No publication has been presented as independently verified here.
            </p>
            <a href="/appointment/">Contact the clinic for current details <ArrowRight size={14} /></a>
          </article>
        </div>
      </section>
    </div>
  );
}

export function MainSitePage({ slug, treatments }: MainSitePageProps) {
  switch (slug) {
    case 'about-drrahul':
      return <AboutProfilePage treatments={treatments} />;
    case 'awards-education':
      return <AwardsEducationPage />;
    case 'doctors':
      return <DoctorsPage />;
    case 'gallery':
      return <GalleryPage treatments={treatments} />;
    case 'research-publication':
      return <ResearchPublicationsPage />;
  }
}
