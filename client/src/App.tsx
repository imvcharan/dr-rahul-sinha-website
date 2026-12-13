import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Clock3,
  HeartHandshake,
  Mail,
  MapPin,
  Menu,
  Phone,
  Quote,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  ArticleDirectoryPage,
  MigratedContentPage,
  TreatmentDirectoryPage,
} from './content/LegacyContent';
import {
  legacyArticles,
  legacyArticlesByPath,
  legacyPagesByPath,
  legacyRedirects,
  normalizeSitePath,
} from './content/siteContent';
import {
  isMainPageSlug,
  mainPageMetadata as mainPages,
  MainSitePage,
} from './MainSitePages';
import seoPages from './content/seo-pages.json';
import AdminApp from './AdminApp';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

const services = [
  {
    number: '01',
    title: 'Hernia surgery',
    slug: 'hernia-surgery',
    category: 'HERNIA CARE',
    image: '/images/treatments/hernia-surgery.jpg',
    description:
      'Discuss inguinal and ventral hernia surgery in Delhi, including laparoscopic and open approaches.',
    procedures: ['Inguinal hernia: laparoscopic or open', 'Ventral hernia: laparoscopic or open'],
    overview:
      'Discuss inguinal or ventral hernia concerns with a hernia surgeon in Delhi, including previous assessments and whether laparoscopic or open surgery may be considered. Recommendations follow an individual clinical assessment.',
    icon: ShieldCheck,
  },
  {
    number: '02',
    title: 'Gallbladder care',
    slug: 'gallbladder-care',
    category: 'GALLBLADDER CARE',
    image: '/images/treatments/gallbladder-care.jpg',
    description:
      'Discuss gallbladder assessment and laparoscopic cholecystectomy options in Delhi.',
    procedures: ['Laparoscopic cholecystectomy'],
    overview:
      'A consultation with a gallbladder surgeon in Delhi is an opportunity to discuss symptoms and whether laparoscopic cholecystectomy may be considered for your situation.',
    icon: HeartHandshake,
  },
  {
    number: '03',
    title: 'Laparoscopic surgery',
    slug: 'laparoscopic-surgery',
    category: 'MINIMALLY INVASIVE CARE',
    image: '/images/treatments/laparoscopic-surgery.jpg',
    description:
      'Discuss laparoscopic appendicectomy and other abdominal surgeries in Delhi, including open and laparoscopic approaches.',
    procedures: ['Laparoscopic appendicectomy', 'Other abdominal surgeries: laparoscopic or open'],
    overview:
      'Discuss laparoscopic appendicectomy and other abdominal surgery options in Delhi, including open and laparoscopic approaches. The appropriate approach depends on individual clinical assessment.',
    icon: Stethoscope,
  },
  {
    number: '04',
    title: 'Bariatric surgery',
    slug: 'bariatric-surgery',
    category: 'WEIGHT CARE',
    image: '/images/treatments/bariatric-surgery.jpg',
    description:
      'Thoughtful bariatric surgery evaluation and ongoing support for people exploring weight-loss surgery in Delhi.',
    procedures: ['Weight-care assessment', 'Surgical options', 'Ongoing support'],
    overview:
      'Explore bariatric surgery options with a weight-loss surgery specialist in Delhi through an individual evaluation and ongoing support.',
    icon: BadgeCheck,
  },
];

const additionalTreatmentAreas = [
  {
    number: '05',
    title: 'Proctology',
    slug: 'proctology',
    sectionId: 'proctology',
    category: 'PROCTOLOGY',
    image: '/images/treatments/laparoscopic-surgery.jpg',
    description:
      'Discuss stapler hemorrhoidectomy and laser proctology procedures for piles, fistula and fissure.',
    procedures: ['Stapler hemorrhoidectomy', 'Laser piles, fistula and fissure procedures'],
  },
  {
    number: '06',
    title: 'Other procedures',
    slug: 'other-procedures',
    sectionId: 'other-procedures',
    category: 'ADDITIONAL SURGERY',
    image: '/images/about/dr-rahul-sinha.jpg',
    description:
      'Ask the clinic about stapler circumcision and breast surgeries.',
    procedures: ['Stapler circumcision', 'Breast surgeries'],
  },
];

const treatmentCarouselItems = [
  ...services.map((service) => ({
    ...service,
    href: `/treatments/${service.slug}/`,
  })),
  ...additionalTreatmentAreas.map((area) => ({
    ...area,
    href: `/treatments/#${area.sectionId}`,
  })),
];

const careJourney = [
  {
    step: 'STEP 01',
    label: 'START WITH A CONSULTATION',
    title: 'Arrange your visit',
    description:
      'Contact the clinic to request an appointment at Pitampura or Shalimar Bagh.',
    action: 'Request a consultation',
    image: '/images/about/dr-rahul-sinha.jpg',
    icon: CalendarDays,
  },
  {
    step: 'STEP 02',
    label: 'YOUR CONSULTATION',
    title: 'Talk through your concerns',
    description:
      'Share your symptoms, medical history and any reports you would like to discuss.',
    action: 'Discuss your concerns',
    image: '/images/treatments/gallbladder-care.jpg',
    icon: Stethoscope,
  },
  {
    step: 'STEP 03',
    label: 'INDIVIDUAL CARE PLAN',
    title: 'Understand your options',
    description:
      'Review the options that may suit your condition and the next steps after assessment.',
    action: 'Explore your care options',
    image: '/images/treatments/laparoscopic-surgery.jpg',
    icon: BadgeCheck,
  },
  {
    step: 'STEP 04',
    label: 'RECOVERY & FOLLOW-UP',
    title: 'Get guidance along the way',
    description:
      'If treatment is needed, ask the team about recovery expectations and follow-up care.',
    action: 'Discuss follow-up care',
    image: '/images/treatments/hernia-surgery.jpg',
    icon: HeartHandshake,
  },
];

const experience = [
  { value: '24+', label: 'years of experience' },
  { value: '10k+', label: 'patients cared for' },
  { value: '2', label: 'Max Healthcare locations' },
];

const patientStories = [
  {
    quote:
      'Dr Rahul Sinha is one of the Best Doctors. He is a master in his field and more importantly an awesome and a very kind human being.',
    name: 'Ashish Sahni',
  },
  {
    quote:
      'Very caring Surgeon. I was undergone Hernia Surgery through Dr Rahul Sinha.I faced no any problem/complication at all. Post operative care was very good.',
    name: 'Ameet Kamdar',
  },
  {
    quote:
      'My friend’s relative underwent hernia surgery under Dr. Rahul Sinha supervision. The surgery was done as planned. He is the best Hernia Surgeon in the Delhi NCR.',
    name: 'Ravina Chopra',
  },
];

const patientGuideCards = [
  {
    title: 'Before your consultation',
    description: 'Note your main concerns and the questions you want to discuss with the surgeon.',
  },
  {
    title: 'Understanding your options',
    description: 'Use your visit to ask about the options, possible benefits, risks and next steps.',
  },
  {
    title: 'Planning follow-up',
    description: 'Ask the clinic who to contact and what follow-up is planned for your care.',
  },
];

const patientGuideFaqs = [
  {
    question: 'How do I request an appointment?',
    answer: 'Use the appointment form or call the clinic. The clinic will contact you to confirm a suitable time.',
  },
  {
    question: 'Will I need surgery?',
    answer: 'Not every concern requires surgery. Treatment options are discussed after an individual clinical assessment.',
  },
  {
    question: 'What should I ask during a consultation?',
    answer: 'You can ask about the options relevant to you, their possible benefits and risks, alternatives, recovery and follow-up.',
  },
  {
    question: 'Can I send medical records through the appointment form?',
    answer: 'Please do not include medical records or sensitive health details in the form. The clinic can advise you on the appropriate way to share information.',
  },
];

type NavigationMenuKey = 'about' | 'treatment';

type NavigationMenuItem = {
  title: string;
  description: string;
  href: string;
};

type NavigationMenuGroup = {
  title: string;
  items: NavigationMenuItem[];
};

type NavigationMenuContent = {
  title: string;
  description: string;
  note: string;
  groups: NavigationMenuGroup[];
};

const navigationMenuLinks: { key: NavigationMenuKey; label: string }[] = [
  { key: 'about', label: 'About' },
  { key: 'treatment', label: 'Treatments' },
];

const navigationMenus: Record<NavigationMenuKey, NavigationMenuContent> = {
  about: {
    title: 'About Dr. Rahul Sinha',
    description: 'Meet your surgeon, learn about his approach, and prepare for your visit.',
    note: 'Get to know your surgeon and what to expect from a consultation.',
    groups: [
      {
        title: 'Profile',
        items: [
          { title: 'Meet Dr. Rahul Sinha', description: 'Profile, experience and approach to care', href: '/about-drrahul/' },
          { title: 'Our doctors', description: 'Find current specialist and clinic information', href: '/doctors/' },
          { title: 'Gallery', description: 'Images from the practice and care areas', href: '/gallery/' },
        ],
      },
      {
        title: 'Education & research',
        items: [
          { title: 'Awards & education', description: 'Training and professional development', href: '/awards-education/' },
          { title: 'Research & publications', description: 'Academic information from the profile', href: '/research-publication/' },
        ],
      },
      {
        title: 'Your visit',
        items: [
          { title: 'How care works', description: 'What to expect during a consultation', href: '/#approach' },
          { title: 'Patient guide', description: 'Prepare for a visit with the clinic', href: '/#patient-guide' },
          { title: 'Patient stories', description: 'Experiences shared by patients', href: '/#stories' },
          { title: 'Book a visit', description: 'Request an appointment with the clinic', href: '/#appointment' },
        ],
      },
    ],
  },
  treatment: {
    title: 'Treatments & surgical care',
    description: 'Explore the areas of care available with Dr. Rahul Sinha.',
    note: 'Treatment decisions follow an individual consultation and clinical assessment.',
    groups: [
      {
        title: 'Hernia surgery',
        items: [
          { title: 'Inguinal hernia', description: 'Laparoscopic and open approaches', href: '/treatments/hernia-surgery/' },
          { title: 'Ventral hernia', description: 'Laparoscopic and open approaches', href: '/treatments/hernia-surgery/' },
        ],
      },
      {
        title: 'Gallbladder care',
        items: [
          { title: 'Laparoscopic cholecystectomy', description: 'Gallbladder surgery', href: '/treatments/gallbladder-care/' },
        ],
      },
      {
        title: 'Abdominal surgery',
        items: [
          { title: 'Laparoscopic appendicectomy', description: 'Appendix surgery', href: '/treatments/laparoscopic-surgery/' },
          { title: 'Other abdominal surgeries', description: 'Laparoscopic and open approaches', href: '/treatments/laparoscopic-surgery/' },
        ],
      },
      {
        title: 'Other surgical care',
        items: [
          { title: 'Proctology', description: 'Stapler hemorrhoidectomy; laser piles, fistula and fissure procedures', href: '/treatments/#proctology' },
          { title: 'Stapler circumcision', description: 'Circumcision surgery', href: '/treatments/#other-procedures' },
          { title: 'Breast surgeries', description: 'Discuss with the clinic', href: '/treatments/#other-procedures' },
          { title: 'Bariatric surgery', description: 'Evaluation and ongoing support', href: '/treatments/bariatric-surgery/' },
        ],
      },
    ],
  },
};

function PublicSite() {
  const currentPath = normalizeSitePath(window.location.pathname);
  const activeTreatment = services.find((service) => `/treatments/${service.slug}` === currentPath) ?? null;
  const legacyRedirectTarget = legacyRedirects[currentPath] ?? null;
  const legacyContent = legacyPagesByPath.get(currentPath) ?? legacyArticlesByPath.get(currentPath) ?? null;
  const mainPageSlug = legacyContent && isMainPageSlug(legacyContent.slug) ? legacyContent.slug : null;
  const mainPage = mainPageSlug ? mainPages[mainPageSlug] : null;
  const isTreatmentDirectory = currentPath === '/treatments';
  const isArticleDirectory = currentPath === '/articles';
  const isNotFound = !legacyRedirectTarget
    && !activeTreatment
    && !isTreatmentDirectory
    && !isArticleDirectory
    && !legacyContent
    && currentPath !== '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<NavigationMenuKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const treatmentCarouselRef = useRef<HTMLDivElement>(null);
  const [treatmentSliderEdges, setTreatmentSliderEdges] = useState({ atStart: true, atEnd: false });
  const [form, setForm] = useState({
    name: '',
    phone: '',
    service: '',
    preferredDate: '',
  });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      heroVideoRef.current?.pause();
    }
  }, []);

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (targetId) document.getElementById(targetId)?.scrollIntoView({ block: 'start' });
  }, []);

  useEffect(() => {
    if (legacyRedirectTarget) {
      window.location.replace(legacyRedirectTarget);
      return;
    }

    const seoPage = seoPages[currentPath as keyof typeof seoPages] ?? null;
    const title = seoPage?.title
      ?? (activeTreatment
        ? `${activeTreatment.title} | Dr. Rahul Sinha`
        : mainPage
          ? `${mainPage.title} | Dr. Rahul Sinha`
          : legacyContent
            ? `${legacyContent.title} | Dr. Rahul Sinha`
            : isTreatmentDirectory
              ? 'Treatments | Dr. Rahul Sinha'
              : isArticleDirectory
                ? 'Health articles | Dr. Rahul Sinha'
                : isNotFound
                  ? 'Page not found | Dr. Rahul Sinha'
                  : 'Dr. Rahul Sinha | Surgical Care, Guided by Experience');

    const description = seoPage?.description
      ?? activeTreatment?.description
      ?? (mainPage
        ? mainPage.description
        : legacyContent
          ? `${legacyContent.title} information is under review. Contact the clinic for current details.`
          : 'Explore surgical care and request a consultation with Dr. Rahul Sinha in New Delhi.');
    const canonicalPath = legacyContent?.path
      ?? (activeTreatment
        ? `/treatments/${activeTreatment.slug}/`
        : isTreatmentDirectory
          ? '/treatments/'
          : isArticleDirectory
            ? '/articles/'
            : '/');
    const robots = (legacyContent && !mainPage) || isArticleDirectory || isNotFound
      ? 'noindex,follow'
      : 'index,follow';

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[name="keywords"]')?.setAttribute('content', seoPage?.keywords ?? '');
    document.querySelector('meta[name="robots"]')?.setAttribute('content', robots);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (isNotFound) canonical?.removeAttribute('href');
    else canonical?.setAttribute('href', `https://drrahulsinha.com${canonicalPath}`);

    const socialMetadata: Record<string, string> = {
      'og:title': title,
      'og:description': description,
      'og:url': `https://drrahulsinha.com${canonicalPath}`,
      'og:image': `https://drrahulsinha.com${seoPage?.image ?? '/images/about/dr-rahul-sinha.jpg'}`,
      'og:image:secure_url': `https://drrahulsinha.com${seoPage?.image ?? '/images/about/dr-rahul-sinha.jpg'}`,
      'og:image:alt': title,
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': `https://drrahulsinha.com${seoPage?.image ?? '/images/about/dr-rahul-sinha.jpg'}`,
      'twitter:image:alt': title,
    };
    Object.entries(socialMetadata).forEach(([property, content]) => {
      const selector = property.startsWith('og:')
        ? `meta[property="${property}"]`
        : `meta[name="${property}"]`;
      document.querySelector(selector)?.setAttribute('content', content);
    });
  }, [
    activeTreatment,
    currentPath,
    isArticleDirectory,
    isNotFound,
    isTreatmentDirectory,
    legacyContent,
    legacyRedirectTarget,
    mainPage,
  ]);

  const closeMenu = () => {
    setMenuOpen(false);
    setActiveMenu(null);
  };

  const scrollTreatments = (direction: 'previous' | 'next') => {
    const track = treatmentCarouselRef.current;
    const card = track?.querySelector<HTMLElement>('.treatment-slider-card');
    if (!track || !card) return;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const distance = card.getBoundingClientRect().width + gap;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    track.scrollBy({ left: direction === 'next' ? distance : -distance, behavior });
  };

  const updateTreatmentSliderEdges = () => {
    const track = treatmentCarouselRef.current;
    if (!track) return;

    const atStart = track.scrollLeft <= 3;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 3;
    setTreatmentSliderEdges((current) =>
      current.atStart === atStart && current.atEnd === atEnd
        ? current
        : { atStart, atEnd },
    );
  };

  useEffect(() => {
    if (!activeMenu) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveMenu(null);
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [activeMenu]);

  async function submitAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${apiUrl}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          preferredDate: form.preferredDate || undefined,
        }),
      });
      const result: { message?: string } = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'We could not send your request. Please call the clinic.');
      }

      setStatus({
        type: 'success',
        text: 'Thank you. The clinic will contact you to confirm your appointment.',
      });
      setForm({ name: '', phone: '', service: '', preferredDate: '' });
    } catch (error) {
      setStatus({
        type: 'error',
        text:
          error instanceof TypeError
            ? 'The booking service is unavailable right now. Please call +91 99101 75955.'
            : error instanceof Error
              ? error.message
              : 'We could not send your request. Please call the clinic.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {activeMenu && (
        <button
          type="button"
          className="mega-menu-backdrop"
          aria-label="Close navigation menu"
          tabIndex={-1}
          onClick={() => setActiveMenu(null)}
        />
      )}
      <header className="site-header">
        <div className="header-contact-bar">
          <div className="header-contact-inner">
            <div className="header-contact-details">
              <a className="header-contact-item" href="tel:+919910175955">
                <Phone size={15} />
                <span>+91-9910175955</span>
              </a>
              <a className="header-contact-item header-contact-email" href="mailto:drrahulsinha@gmail.com">
                <Mail size={15} />
                <span>drrahulsinha@gmail.com</span>
              </a>
              <span className="header-contact-item header-contact-hours">
                <Clock3 size={15} />
                <span>Mon - Fri: 9.00am - 5.00pm</span>
              </span>
            </div>
            <span className="header-contact-item header-contact-address">
              <MapPin size={15} />
              <span className="header-address-wide">Max Multispeciality Centre, Pitampura &amp; Shalimar Bagh, New Delhi</span>
              <span className="header-address-compact">Pitampura &amp; Shalimar Bagh, New Delhi</span>
            </span>
          </div>
        </div>

        <div className="header-main">
          <div className="container nav-row">
            <a className="brand" href="/" aria-label="Dr. Rahul Sinha home" onClick={closeMenu}>
              <span className="brand-mark">
                <span>RS</span>
                <i />
              </span>
              <span className="brand-copy">
                <strong>Dr. Rahul Sinha</strong>
                <small>GENERAL & LAPAROSCOPIC SURGEON</small>
              </span>
            </a>

            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen(!menuOpen);
                if (menuOpen) setActiveMenu(null);
              }}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
              <a href="/#home" onClick={closeMenu}>Home</a>
              {navigationMenuLinks.map(({ key, label }) => (
                <button
                  type="button"
                  className={activeMenu === key ? 'nav-menu-button is-active' : 'nav-menu-button'}
                  aria-expanded={activeMenu === key}
                  aria-controls="site-mega-menu"
                  key={key}
                  onClick={() => setActiveMenu(activeMenu === key ? null : key)}
                >
                  {label}
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
              ))}
              <a href="/#patient-guide" onClick={closeMenu}>Patient guide</a>
              <a href="/#stories" onClick={closeMenu}>Patient stories</a>
              <a className="nav-cta" href="/#appointment" onClick={closeMenu}>
                Book a visit <ArrowRight size={15} />
              </a>
            </nav>
          </div>
          {activeMenu && (
            <section className="mega-menu-panel" id="site-mega-menu" aria-label={navigationMenus[activeMenu].title}>
              <div className="mega-menu-header">
                <div>
                  <h2>{navigationMenus[activeMenu].title}</h2>
                  <p>{navigationMenus[activeMenu].description}</p>
                </div>
                <button
                  type="button"
                  className="mega-menu-close"
                  aria-label="Close menu"
                  onClick={() => setActiveMenu(null)}
                >
                  <X size={19} />
                </button>
              </div>

              <div className={activeMenu === 'about' ? 'mega-menu-grid mega-menu-grid-about' : 'mega-menu-grid'}>
                {navigationMenus[activeMenu].groups.map((group) => (
                  <section className="mega-menu-column" key={group.title}>
                    <h3>
                      <span className="mega-menu-group-mark"><i /></span>
                      {group.title}
                    </h3>
                    <div className="mega-menu-items">
                      {group.items.map((item) => (
                        <a href={item.href} key={item.title} onClick={closeMenu}>
                          <strong>{item.title}</strong>
                          <small>{item.description}</small>
                        </a>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              <div className="mega-menu-footer">
                <p><Stethoscope size={16} /> {navigationMenus[activeMenu].note}</p>
                <div>
                  {activeMenu === 'treatment' && (
                    <a className="mega-menu-profile" href="/treatments/" onClick={closeMenu}>
                      View all treatments <ArrowRight size={14} />
                    </a>
                  )}
                  <a className="mega-menu-profile" href="/#about" onClick={closeMenu}>
                    View Dr. Sinha’s profile <ArrowRight size={14} />
                  </a>
                  <a className="mega-menu-cta" href="/#appointment" onClick={closeMenu}>
                    <CalendarDays size={15} /> Book a consultation <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </section>
          )}
        </div>
      </header>

      <main>
        {legacyRedirectTarget ? (
          <RedirectingPage />
        ) : activeTreatment ? (
          <TreatmentDetailPage service={activeTreatment} />
        ) : isTreatmentDirectory ? (
          <TreatmentDirectoryPage treatments={services} additionalAreas={additionalTreatmentAreas} />
        ) : isArticleDirectory ? (
          <ArticleDirectoryPage />
        ) : legacyContent && mainPageSlug ? (
          <MainSitePage slug={mainPageSlug} treatments={services} />
        ) : legacyContent ? (
          <MigratedContentPage entry={legacyContent} />
        ) : currentPath === '/' ? (
          <>
        <section className="hero" id="home">
          <div className="hero-stage">
            <div className="hero-video-wrap" aria-hidden="true">
              <video
                autoPlay
                className="hero-video"
                loop
                muted
                playsInline
                poster="https://www.gastroliver.in/Images/hero/dr_ankita_clinic_hero_hd.webp"
                preload="metadata"
                ref={heroVideoRef}
              >
                <source src="https://www.gastroliver.in/videos/hero-clinic.mp4" type="video/mp4" />
                <source src="https://www.gastroliver.in/videos/hero-consultation.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="hero-atmosphere" aria-hidden="true" />
            <div className="container hero-grid">
              <div className="hero-copy">
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  DR. RAHUL SINHA · NEW DELHI
                </div>
                <h1>
                  Surgical expertise.
                  <br />
                  <em>A more human approach.</em>
                </h1>
                <p className="hero-description">
                  General, laparoscopic and bariatric surgery guided by experience, clear answers and
                  care that begins with listening.
                </p>
                <div className="hero-actions">
                  <a className="button button-accent" href="#appointment">
                    Book a consultation <ArrowRight size={16} />
                  </a>
                  <a className="button button-outline-light" href="#care">
                    Explore surgical care <ArrowRight size={15} />
                  </a>
                </div>
                <div className="hero-proof">
                  <div className="proof-icon"><BadgeCheck size={18} /></div>
                  <p>
                    <strong>MBBS, DNB (General Surgery)</strong>
                    <span>Senior Consultant · Max Healthcare</span>
                  </p>
                </div>
              </div>

            </div>
            <div className="container hero-stats">
              {experience.map((item) => (
                <div className="hero-stat" key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <div className="hero-bottom container">
              <span className="hero-bottom-line" />
              <a href="#care" aria-label="Scroll to areas of care">
                EXPLORE AREAS OF CARE <ArrowDown size={13} />
              </a>
            </div>
          </div>

          <div className="service-ribbon" role="region" aria-label="Surgical specialties">
            <div className="marquee-label"><i /> SURGICAL CARE</div>
            <div className="marquee-viewport">
              <div className="marquee-track">
                {[0, 1, 2, 3].map((copy) => (
                  <div className="marquee-group" aria-hidden={copy !== 0} key={copy}>
                    {['Hernia surgery', 'Gallbladder care', 'Laparoscopic surgery', 'Bariatric surgery'].map(
                      (label) => (
                        <span className="marquee-item" key={`${copy}-${label}`}>
                          <i /> {label} <span className="marquee-plus">+</span>
                        </span>
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="care-section section-pad" id="care">
          <div className="container">
            <div className="care-top">
              <div className="care-eyebrow"><i /> OUR CARE AREAS <i /></div>
              <h2>
                Thoughtful surgical care,
                <br />
                <em>centred around you.</em>
              </h2>
              <p>
                Explore the main areas of care and discuss an approach that fits your
                individual needs.
              </p>
              <a className="care-top-cta" href="/#appointment">
                <CalendarDays size={14} /> Schedule a consultation <ArrowRight size={14} />
              </a>
            </div>
            <div className="service-grid">
              {services.map(({ number, title, slug, category, image, description, procedures, icon: Icon }) => (
                <a className={`service-card service-card-${slug}`} href={`/treatments/${slug}/`} key={number}>
                  <div className="service-card-image-wrap">
                    <img
                      className="service-card-image"
                      src={image}
                      alt={`${title} consultation with Dr. Rahul Sinha`}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="service-number">{number} / 04</span>
                    <span className="service-icon"><Icon size={17} strokeWidth={1.8} /></span>
                  </div>
                  <div className="service-card-copy">
                    <span className="service-card-kicker">{category}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <ul className="service-tags" aria-label="Treatments and procedures">
                      {procedures.map((procedure) => <li key={procedure}><Check size={11} /> {procedure}</li>)}
                    </ul>
                    <span className="service-link">
                      Explore this service <ArrowRight size={14} />
                    </span>
                  </div>
                </a>
              ))}
            </div>
            <div className="care-values-strip">
              <div className="care-values-intro">
                <span><HeartHandshake size={18} /></span>
                <div><small>PERSONALISED CARE</small><strong>Thoughtful guidance at every step</strong></div>
              </div>
              <div className="care-values-items">
                <span><ShieldCheck size={14} /> Individual assessment</span>
                <span><Check size={14} /> Clear next steps</span>
                <span><HeartHandshake size={14} /> Care shaped around you</span>
              </div>
            </div>
            <p className="medical-disclaimer">
              Treatment decisions are made after an individual consultation and clinical
              assessment. This website does not replace medical advice.
            </p>
          </div>
        </section>

        <section className="journey-section section-pad" id="care-journey">
          <div className="container">
            <div className="journey-heading">
              <div className="care-eyebrow"><i /> YOUR CARE JOURNEY <i /></div>
              <h2>
                From your first visit to
                <br />
                <em>care with clarity.</em>
              </h2>
            </div>
            <div className="journey-grid">
              {careJourney.map(({ step, label, title, description, action, image, icon: Icon }) => (
                <article className="journey-card" key={step}>
                  <img
                    className="journey-card-image"
                    src={image}
                    alt={`${title} - Dr. Rahul Sinha's surgical care journey`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="journey-step">{step}</span>
                  <span className="journey-icon"><Icon size={16} strokeWidth={1.9} /></span>
                  <div className="journey-card-copy">
                    <span className="journey-card-label">{label}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <a className="journey-card-action" href="/#appointment">
                      {action} <ArrowRight size={14} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
            <p className="journey-summary">
              Thoughtful surgical care, planned around your individual needs.
            </p>
            <div className="journey-footer">
              <a className="journey-cta" href="/#appointment">
                <CalendarDays size={14} /> Schedule your consultation <ArrowRight size={14} />
              </a>
              <div className="journey-values">
                <span><ShieldCheck size={14} /> Experienced care</span>
                <span><HeartHandshake size={14} /> Personalised approach</span>
                <span><Check size={14} /> Clear next steps</span>
              </div>
            </div>
          </div>
        </section>

        <section className="journey-prompt-section" aria-label="Help choosing your next step">
          <div className="container">
            <div className="journey-prompt">
              <img
                className="journey-prompt-image"
                src="/images/about/dr-rahul-sinha.jpg"
                alt="Dr. Rahul Sinha speaking with a patient"
                loading="lazy"
                decoding="async"
              />
              <div className="journey-prompt-copy">
                <h2>
                  Not sure where to begin with <em>your care?</em>
                </h2>
                <p>
                  Bring your concerns and questions to a consultation with Dr. Sinha to discuss
                  what assessment or next steps may be appropriate for you.
                </p>
                <div className="journey-prompt-points">
                  <span><ShieldCheck size={13} /> Individual assessment</span>
                  <span><HeartHandshake size={13} /> Patient-first guidance</span>
                  <span><Check size={13} /> Clear next steps</span>
                </div>
              </div>
              <div className="journey-prompt-action">
                <a href="/#appointment">
                  <CalendarDays size={14} /> Book a consultation <ArrowRight size={14} />
                </a>
                <small>A conversation is a good place to start.</small>
              </div>
            </div>
          </div>
        </section>

        <section className="about-section section-pad" id="about">
          <div className="container about-grid">
            <div className="about-visual">
              <div className="about-portrait-frame">
                <img
                  className="about-portrait"
                  src="/images/about/dr-rahul-sinha.jpg"
                  alt="Dr. Rahul Sinha speaking with a patient during a consultation"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="about-profile-card">
                <span className="about-profile-label">SURGEON PROFILE</span>
                <h3>Dr. Rahul Sinha</h3>
                <p>Senior Consultant General &amp; Laparoscopic Surgeon</p>
                <div className="about-profile-stats">
                  <span><strong>24+</strong> years’ experience</span>
                  <span><strong>10k+</strong> patients cared for</span>
                </div>
              </div>
              <div className="about-inset-card">
                <img
                  src="https://drrahulsinha.com/wp-content/uploads/2021/10/Dr-rahul-sinaa.jpg"
                  alt="Dr. Rahul Sinha"
                  loading="lazy"
                />
                <div>
                  <strong>Max Healthcare</strong>
                  <span>Pitampura &amp; Shalimar Bagh</span>
                </div>
              </div>
            </div>

            <div className="about-content">
              <div className="about-eyebrow"><i /> MEET THE EXPERT <i /></div>
              <div className="about-heading">
                <h2>
                  Surgical care guided by
                  <br />
                  <em>experience and trust.</em>
                </h2>
              </div>
              <p className="about-intro">
                Dr. Rahul Sinha combines extensive surgical experience with a thoughtful,
                patient-first approach—helping you understand your options and feel confident
                about the next step.
              </p>
              <div className="about-credentials">
                <article className="about-credential-card">
                  <span><Clock3 size={17} /></span>
                  <div><strong>24+ years’ experience</strong><small>General &amp; laparoscopic surgery</small></div>
                </article>
                <article className="about-credential-card">
                  <span><Stethoscope size={17} /></span>
                  <div><strong>Senior Consultant Surgeon</strong><small>Max Healthcare, New Delhi</small></div>
                </article>
                <article className="about-credential-card">
                  <span><BadgeCheck size={17} /></span>
                  <div><strong>MBBS &amp; DNB</strong><small>General Surgery</small></div>
                </article>
                <article className="about-credential-card">
                  <span><MapPin size={17} /></span>
                  <div><strong>Two clinic locations</strong><small>Pitampura &amp; Shalimar Bagh</small></div>
                </article>
              </div>
              <div className="about-actions">
                <a className="button button-dark" href="#appointment">
                  <CalendarDays size={15} /> Consult with Dr. Sinha <ArrowRight size={15} />
                </a>
                <a className="button button-light" href="#approach">
                  View care approach <ArrowRight size={15} />
                </a>
                <a className="about-call-link" href="tel:+919910175955">
                  <Phone size={15} /> Call the clinic
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="approach-section section-pad" id="approach">
          <div className="container approach-grid">
            <div className="approach-copy">
              <div className="section-index section-index-light">
                <span>04</span>
                <i />
                YOUR CONSULTATION
              </div>
              <h2>
                A good plan
                <br />
                <em>starts with you.</em>
              </h2>
              <p>
                No rushed answers or one-size-fits-all advice. Your appointment is a chance to share
                what’s concerning you, understand your options, and decide on the next step
                together.
              </p>
              <a className="button button-light" href="#appointment">
                Take the first step <ArrowRight size={16} />
              </a>
            </div>
            <div className="approach-steps">
              <div className="approach-step">
                <span className="step-count">01</span>
                <div>
                  <h3>Tell us what’s on your mind</h3>
                  <p>Request a visit and share the best way to reach you.</p>
                </div>
              </div>
              <div className="approach-step">
                <span className="step-count">02</span>
                <div>
                  <h3>Get time to be heard</h3>
                  <p>Discuss your concerns and any questions you may have.</p>
                </div>
              </div>
              <div className="approach-step">
                <span className="step-count">03</span>
                <div>
                  <h3>Understand your options</h3>
                  <p>Leave with a clearer picture of possible next steps.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="stories-section section-pad" id="stories">
          <div className="container">
            <div className="stories-heading">
              <div>
                <div className="section-index">
                  <span>05</span>
                  <i />
                  PATIENT STORIES
                </div>
                <h2>
                  Stories shared by patients
                  <br />
                  <em>in their own words.</em>
                </h2>
              </div>
              <div className="stories-proof-panel" aria-label="Experience and patients cared for">
                <div><strong>24+</strong><span>years’ experience</span></div>
                <i />
                <div><strong>10k+</strong><span>patients cared for</span></div>
              </div>
            </div>
            <div className="stories-grid">
              {patientStories.map((story) => (
                <article className="story-card" key={story.name}>
                  <div className="story-card-top">
                    <Quote className="story-quote-mark" size={20} strokeWidth={1.7} />
                    <span>Patient story</span>
                  </div>
                  <p>“{story.quote}”</p>
                  <div className="story-author">
                    <span>{story.name.split(' ').map((part) => part[0]).join('')}</span>
                    <strong>{story.name}</strong>
                  </div>
                </article>
              ))}
            </div>
            <div className="stories-footer">
              <div className="stories-trust-items">
                <span><ShieldCheck size={14} /> Patient feedback, as published</span>
                <span><HeartHandshake size={14} /> Individual care approach</span>
                <span><MapPin size={14} /> Two Max Healthcare locations</span>
              </div>
              <div className="stories-actions">
                <a className="stories-primary-action" href="/#appointment">
                  <CalendarDays size={14} /> Request an appointment <ArrowRight size={14} />
                </a>
                <a className="stories-secondary-action" href="tel:+919910175955">
                  <Phone size={14} /> Call the clinic
                </a>
              </div>
            </div>
            <p className="stories-note">
              Patient feedback is shown as published on the clinic’s existing website; individual experiences may vary.
            </p>
          </div>
        </section>

        <section className="treatment-slider-section section-pad" id="treatment-slider">
          <div className="container">
            <div className="treatment-slider-heading">
              <div>
                <div className="care-eyebrow"><i /> SURGICAL TREATMENTS <i /></div>
                <h2>
                  Explore surgical care &amp;
                  <br />
                  <em>treatment options.</em>
                </h2>
              </div>
              <div className="treatment-slider-heading-actions">
                <a className="treatment-directory-link" href="/treatments/">
                  View all treatments <ArrowRight size={14} />
                </a>
                <a className="treatment-book-link" href="/#appointment">
                  <CalendarDays size={14} /> Book a consultation
                </a>
              </div>
            </div>
            <div className="treatment-slider-toolbar">
              <span>All treatments <small>{treatmentCarouselItems.length} areas of care</small></span>
              <div className="treatment-slider-buttons">
                <button
                  type="button"
                  aria-label="Previous treatments"
                  disabled={treatmentSliderEdges.atStart}
                  onClick={() => scrollTreatments('previous')}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Next treatments"
                  disabled={treatmentSliderEdges.atEnd}
                  onClick={() => scrollTreatments('next')}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
            <div
              className="treatment-slider-track"
              ref={treatmentCarouselRef}
              onScroll={updateTreatmentSliderEdges}
              role="region"
              aria-label="Treatment options carousel"
              aria-roledescription="carousel"
              tabIndex={0}
            >
              {treatmentCarouselItems.map(({ number, title, slug, category, image, description, procedures, href }) => (
                <article className="treatment-slider-card" key={slug} aria-roledescription="slide">
                  <div className="treatment-slider-image-wrap">
                    <img
                      src={image}
                      alt={`${title} care with Dr. Rahul Sinha`}
                      loading="lazy"
                      decoding="async"
                    />
                    <span>{number} / 06</span>
                  </div>
                  <div className="treatment-slider-card-content">
                    <span className="treatment-slider-category">{category}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <ul>
                      {procedures.slice(0, 3).map((procedure) => <li key={procedure}>{procedure}</li>)}
                    </ul>
                    <div className="treatment-slider-card-actions">
                      <a href={href}>{href.includes('#') ? 'View procedures' : 'Treatment details'} <ArrowRight size={13} /></a>
                      <a href="/#appointment"><CalendarDays size={13} /> Book a visit</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="treatment-slider-footer">
              <span>Every treatment plan follows an individual clinical assessment.</span>
              <a href="/#patient-guide">Prepare for your visit <ArrowRight size={14} /></a>
            </div>
          </div>
        </section>

        <section className="patient-guide-section section-pad" id="patient-guide">
          <div className="container">
            <div className="stories-heading">
              <div>
                <div className="section-index">
                  <span>06</span>
                  <i />
                  PATIENT GUIDE
                </div>
                <h2>
                  Feel prepared
                  <br />
                  <em>for your next step.</em>
                </h2>
              </div>
              <p>Practical prompts to help you prepare for a conversation with the clinic.</p>
            </div>
            <div className="guide-grid">
              {patientGuideCards.map((card, index) => (
                <article className="guide-card" key={card.title}>
                  <span className="guide-card-number">0{index + 1}</span>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>
            <div className="faq-list">
              <h3>Common questions</h3>
              {patientGuideFaqs.map((faq) => (
                <details className="faq-item" key={faq.question}>
                  <summary>{faq.question}<ChevronDown size={17} /></summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="articles-section section-pad" id="articles">
          <div className="container">
            <div className="stories-heading">
              <div>
                <div className="section-index">
                  <span>07</span>
                  <i />
                  HEALTH ARTICLES
                </div>
                <h2>
                  Clear information,
                  <br />
                  <em>without the noise.</em>
                </h2>
              </div>
              <p>Earlier articles from the clinic are available in the article library.</p>
            </div>
            <div className="articles-grid">
              {legacyArticles.slice(0, 2).map((article) => (
                <a className="article-card" href={article.path} key={article.slug}>
                  <span>REVIEW IN PROGRESS <ArrowUpRight size={15} /></span>
                  <h3>{article.title}</h3>
                  <p>This previously published article is temporarily unavailable while it is reviewed.</p>
                  <strong>View review notice <ArrowRight size={15} /></strong>
                </a>
              ))}
              <a className="article-card article-library-card" href="/articles/">
                <span>ARTICLE LIBRARY <BookOpen size={15} /></span>
                <h3>Browse all articles</h3>
                <p>Find earlier articles and other practical information in one place.</p>
                <strong>Open the library <ArrowRight size={15} /></strong>
              </a>
            </div>
            <p className="stories-note">Archived articles are being reviewed for currency and are not a substitute for individual medical advice.</p>
          </div>
        </section>

        <section className="appointment-section section-pad" id="appointment">
          <div className="container appointment-grid">
            <div className="appointment-copy">
              <div className="section-index">
                <span>08</span>
                <i />
                GET IN TOUCH
              </div>
              <h2>
                Let’s start
                <br />
                <em>with a conversation.</em>
              </h2>
              <p>
                Leave your details and the clinic will call you to arrange a suitable time. For
                urgent concerns, please call the clinic directly.
              </p>
              <a className="phone-card" href="tel:+919910175955">
                <span className="phone-card-icon"><Phone size={18} /></span>
                <span>
                  <small>CALL THE CLINIC</small>
                  <strong>+91 99101 75955</strong>
                </span>
                <ArrowUpRight size={17} />
              </a>
              <div className="clinic-location">
                <MapPin size={17} />
                <span>
                  <strong>Max Multispeciality Centre</strong>
                  Pitampura & Shalimar Bagh, New Delhi
                </span>
              </div>
              <p className="privacy-note">
                Please don’t include medical records or sensitive health details in this form.
              </p>
            </div>

            <form className="appointment-form" onSubmit={submitAppointment}>
              <div className="form-heading">
                <div className="form-icon"><CalendarDays size={20} /></div>
                <div>
                  <h3>Request an appointment</h3>
                  <p>We’ll get back to you to confirm.</p>
                </div>
              </div>
              <label>
                Your name <span className="required-mark">*</span>
                <input
                  autoComplete="name"
                  maxLength={100}
                  name="name"
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="e.g. Ananya Sharma"
                  required
                  value={form.name}
                />
              </label>
              <label>
                Phone number <span className="required-mark">*</span>
                <input
                  autoComplete="tel"
                  maxLength={20}
                  name="phone"
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  placeholder="+91 98765 43210"
                  required
                  type="tel"
                  value={form.phone}
                />
              </label>
              <div className="form-row">
                <label>
                  Area of care <span className="required-mark">*</span>
                  <span className="select-wrap">
                    <select
                      name="service"
                      onChange={(event) => setForm({ ...form, service: event.target.value })}
                      required
                      value={form.service}
                    >
                      <option value="" disabled>Select an area</option>
                      <option value="Hernia surgery">Hernia surgery</option>
                      <option value="Gallbladder care">Gallbladder care</option>
                      <option value="Laparoscopic surgery">Laparoscopic surgery</option>
                      <option value="Bariatric surgery">Bariatric surgery</option>
                      <option value="Proctology">Proctology</option>
                      <option value="Other procedures">Other procedures</option>
                      <option value="General consultation">General consultation</option>
                    </select>
                    <ChevronDownIcon />
                  </span>
                </label>
                <label>
                  Preferred date
                  <input
                    name="preferredDate"
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(event) => setForm({ ...form, preferredDate: event.target.value })}
                    type="date"
                    value={form.preferredDate}
                  />
                </label>
              </div>
              <button className="button button-dark form-submit" disabled={submitting} type="submit">
                {submitting ? 'Sending request…' : 'Send appointment request'}
                {submitting ? null : <ArrowRight size={16} />}
              </button>
              {status && (
                <p className={`form-status ${status.type}`} role="status">
                  {status.type === 'success' && <Check size={15} />}
                  {status.text}
                </p>
              )}
              <p className="form-footnote">* Required fields · Your details are shared only with the clinic.</p>
            </form>
          </div>
        </section>
          </>
        ) : (
          <NotFoundPage />
        )}
      </main>

      <footer className="site-footer" id="contact">
        <div className="container footer-main">
          <a className="brand footer-brand" href="/">
            <span className="brand-mark">
              <span>RS</span>
              <i />
            </span>
            <span className="brand-copy">
              <strong>Dr. Rahul Sinha</strong>
              <small>GENERAL & LAPAROSCOPIC SURGEON</small>
            </span>
          </a>
          <p>Thoughtful surgical care.<br />A clearer way forward.</p>
          <a className="footer-call" href="tel:+919910175955">
            <Phone size={16} /> +91 99101 75955 <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Dr. Rahul Sinha. All rights reserved.</span>
          <span>For emergencies, please contact your local emergency services.</span>
          <a href="mailto:drraahulsinha@gmail.com">drraahulsinha@gmail.com</a>
        </div>
      </footer>
    </>
  );
}

function RedirectingPage() {
  return (
    <section className="not-found-page section-pad">
      <div className="container">
        <div className="section-index"><span>301</span><i /> PAGE MOVED</div>
        <h1>This page has moved.</h1>
        <p>You’re being taken to the current page for this information.</p>
        <a className="button button-dark" href="/">
          Go to homepage <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}

function TreatmentDetailPage({ service }: { service: (typeof services)[number] }) {
  const Icon = service.icon;
  const relatedTreatments = services.filter((item) => item.slug !== service.slug).slice(0, 3);

  return (
    <section className="treatment-page section-pad">
      <div className="container">
        <a className="treatment-breadcrumb" href="/treatments/">
          <ArrowDown size={14} /> All treatments
        </a>
        <div className="treatment-page-hero">
          <div>
            <div className="section-index">
              <span>{service.number}</span>
              <i />
              {service.category}
            </div>
            <h1>{service.title}</h1>
            <p>{service.overview}</p>
            <div className="treatment-page-actions">
              <a className="button button-dark" href="/#appointment">
                <CalendarDays size={15} /> Request a consultation <ArrowRight size={16} />
              </a>
              <a className="inline-link" href="/#patient-guide">
                Prepare for your visit <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <div className="treatment-detail-image">
            <img
              src={service.image}
              alt={`${service.title} consultation and assessment with Dr. Rahul Sinha`}
            />
            <div><Icon size={19} /><span>Individual assessment<br /><strong>Care shaped around your needs</strong></span></div>
          </div>
        </div>
        <div className="treatment-focus">
          <div>
            <span className="main-page-kicker">WHAT YOU CAN DISCUSS</span>
            <h2>Make space for the <em>right questions.</em></h2>
          </div>
          <ul>
            {service.procedures.map((procedure) => (
              <li key={procedure}><Check size={14} /> {procedure}</li>
            ))}
          </ul>
        </div>
        <div className="treatment-information">
          <article>
            <span>01</span>
            <h2>Start with your concerns</h2>
            <p>
              Share what has brought you in, relevant health history and any questions you would
              like to cover.
            </p>
          </article>
          <article>
            <span>02</span>
            <h2>Explore the options</h2>
            <p>
              Discuss the options that may be relevant to you, including benefits, risks,
              alternatives and uncertainties.
            </p>
          </article>
          <article>
            <span>03</span>
            <h2>Agree on a next step</h2>
            <p>
              If treatment is being considered, ask about preparation, recovery expectations and
              follow-up before making a decision.
            </p>
          </article>
        </div>
        <section className="treatment-visit-panel">
          <div className="treatment-visit-icon"><CalendarDays size={20} /></div>
          <div>
            <span className="main-page-kicker">BEFORE YOUR VISIT</span>
            <h2>A little preparation can help.</h2>
            <p>Bring any relevant reports you already have and note the questions you want to ask. Please do not send private health records through the website form.</p>
          </div>
          <a className="button button-dark" href="/#appointment">Plan a consultation <ArrowRight size={15} /></a>
        </section>
        <section className="related-treatments">
          <div className="main-page-section-heading">
            <span className="main-page-kicker">EXPLORE MORE</span>
            <h2>Other areas of <em>care.</em></h2>
          </div>
          <div className="related-treatments-grid">
            {relatedTreatments.map((treatment) => (
              <a href={`/treatments/${treatment.slug}/`} key={treatment.slug}>
                <img
                  src={treatment.image}
                  alt={`${treatment.title} with Dr. Rahul Sinha`}
                  loading="lazy"
                  decoding="async"
                />
                <span>{treatment.category}</span>
                <h3>{treatment.title}</h3>
                <strong>Explore service <ArrowRight size={14} /></strong>
              </a>
            ))}
          </div>
        </section>
        <div className="treatment-page-footer">
          <p>Information on this page is general. Recommendations depend on individual clinical assessment.</p>
          <a className="button button-accent" href="/#appointment">
            Talk to the clinic <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

function NotFoundPage() {
  return (
    <section className="not-found-page section-pad">
      <div className="container">
        <div className="section-index"><span>404</span><i /> PAGE NOT FOUND</div>
        <h1>This page isn’t here.</h1>
        <p>Use the link below to return to the homepage and explore available care.</p>
        <a className="button button-dark" href="/">
          Go to homepage <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}

function ChevronDownIcon() {
  return <span className="select-chevron"><ChevronDown size={14} /></span>;
}

export default function App() {
  return window.location.pathname.startsWith('/admin') ? <AdminApp /> : <PublicSite />;
}
