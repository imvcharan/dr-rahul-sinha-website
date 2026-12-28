import {
  type Dispatch,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';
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
  LegacyBlogPostPage,
  LegacyPage,
  LegacyTreatmentPage,
  TreatmentDirectoryPage,
  TreatmentPageSidebar,
} from './content/LegacyContent';
import {
  legacyArticles,
  legacyArticlesByPath,
  legacyPagesByPath,
  getLegacyTreatmentImage,
  isLegacyTreatment,
  legacyRoutesByPath,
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

type AppointmentFormValues = {
  name: string;
  phone: string;
  service: string;
  preferredDate: string;
};

type AppointmentStatus = { type: 'success' | 'error'; text: string };

const appointmentServices = [
  'Hernia surgery',
  'Gallbladder care',
  'Laparoscopic surgery',
  'Bariatric surgery',
  'Proctology',
  'Other procedures',
  'General consultation',
];

function getLocalDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const services = [
  {
    title: 'Hernia surgery',
    slug: 'hernia-surgery',
    publicPath: '/hernia-surgery/',
    category: 'HERNIA CARE',
    image: '/images/treatments/hernia-surgery.jpg',
    description:
      'Discuss inguinal, umbilical and ventral hernia care in Delhi, including laparoscopic and open approaches.',
    procedures: [
      'Inguinal hernia repair',
      'Umbilical and ventral hernia repair',
      'Laparoscopic or open approach',
    ],
    overview:
      'A hernia is the bulging of tissue or an internal organ through a weakened area. Dr. Rahul Sinha discusses the symptoms, previous assessments and whether laparoscopic or open hernia repair may be appropriate after an individual clinical assessment.',
    icon: ShieldCheck,
  },
  {
    title: 'Gallbladder care',
    slug: 'gallbladder-care',
    publicPath: '/gallbladder-care/',
    category: 'GALLBLADDER CARE',
    image: '/images/treatments/gallbladder-care.jpg',
    description:
      'Discuss gallbladder stone symptoms, laparoscopic cholecystectomy and recovery planning in Delhi.',
    procedures: [
      'Gallbladder stone assessment',
      'Laparoscopic cholecystectomy',
      'Post-surgery diet and recovery guidance',
    ],
    overview:
      'Gallbladder stones can cause abdominal pain, nausea or infection. A consultation can clarify the diagnosis and whether laparoscopic (keyhole) gallbladder removal or another treatment may be appropriate for your condition.',
    icon: HeartHandshake,
  },
  {
    title: 'Laparoscopic surgery',
    slug: 'laparoscopic-surgery',
    publicPath: '/laparoscopic-care/',
    category: 'MINIMALLY INVASIVE CARE',
    image: '/images/treatments/laparoscopic-surgery.jpg',
    description:
      'Discuss appendicectomy and minimally invasive abdominal surgery options in Delhi.',
    procedures: [
      'Laparoscopic appendicectomy',
      'Adrenal gland surgery',
      'Open or laparoscopic abdominal surgery',
    ],
    overview:
      'Laparoscopic surgery uses small incisions and a camera to perform selected abdominal procedures. Dr. Rahul Sinha discusses appendicectomy, adrenal gland surgery and other suitable operations, with the approach chosen through individual clinical assessment.',
    icon: Stethoscope,
  },
  {
    title: 'Bariatric surgery',
    slug: 'bariatric-surgery',
    publicPath: '/bariatric-surgery/',
    category: 'WEIGHT CARE',
    image: '/images/treatments/bariatric-surgery.jpg',
    description:
      'Discuss weight-loss surgery options, eligibility and ongoing support in Delhi.',
    procedures: [
      'BMI and health-risk assessment',
      'Gastric sleeve or bypass discussion',
      'Dietary and follow-up planning',
    ],
    overview:
      'Bariatric surgery is an option for selected people with significant obesity when supervised weight-management measures have not achieved sufficient improvement. Eligibility, expected benefits, risks and long-term lifestyle support are reviewed through an individual assessment.',
    icon: BadgeCheck,
  },
];

const additionalTreatmentAreas = [
  {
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
    href: service.publicPath,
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

type NavigationMenuKey = 'about' | 'treatment' | 'laser' | 'hernia' | 'gallbladder';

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
  { key: 'about', label: 'About Us' },
  { key: 'treatment', label: 'Treatment' },
  { key: 'laser', label: 'Laser Surgery' },
  { key: 'hernia', label: 'Hernia' },
  { key: 'gallbladder', label: 'Gallbladder' },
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
        ],
      },
    ],
  },
  treatment: {
    title: 'Treatments & surgical care',
    description: 'Browse surgical services and additional areas of care.',
    note: 'Treatment decisions follow an individual consultation and clinical assessment.',
    groups: [
      {
        title: 'Laparoscopic & abdominal care',
        items: [
          { title: 'Laparoscopic surgery', description: 'Current consultation information', href: '/laparoscopic-care/' },
          { title: 'Laparoscopic surgery article', description: 'Original treatment page', href: '/laparoscopic-surgery/' },
          { title: 'Laparoscopic appendicectomy', description: 'Appendix procedure information', href: '/laparoscopic-appendectomy/' },
          { title: 'Diagnostic laparoscopy', description: 'Procedure information', href: '/diagnostic-laparoscopy/' },
          { title: 'GERD treatment', description: 'Treatment information', href: '/gerd-treatment/' },
        ],
      },
      {
        title: 'Bariatric care',
        items: [
          { title: 'Bariatric surgery', description: 'Evaluation and ongoing support', href: '/bariatric-surgery/' },
          { title: 'Weight loss surgery in Delhi', description: 'Treatment information', href: '/weight-loss-surgery-in-delhi/' },
          { title: 'Bariatric surgery hospital', description: 'Hospital and treatment information', href: '/bariatric-weight-loss-surgery-hospital-in-delhi/' },
          { title: 'Bariatric procedure', description: 'Procedure information', href: '/bariatric-procedure/' },
          { title: 'FAQs about bariatric surgery', description: 'Common questions about treatment', href: '/faqs-about-bariatric-surgery/' },
        ],
      },
      {
        title: 'Bariatric procedures',
        items: [
          { title: 'Gastric banding surgery', description: 'Procedure information', href: '/gastric-banding-surgery/' },
          { title: 'Gastric sleeve surgery', description: 'Procedure information', href: '/gastric-sleeve-surgery/' },
          { title: 'Roux-en-Y gastric bypass', description: 'Procedure information', href: '/roux-en-y-gastric-bypass/' },
          { title: 'Mini gastric bypass', description: 'Procedure information', href: '/mini-gastric-bypass-surgery-in-delhi/' },
          { title: 'Revision bariatric surgery', description: 'Procedure information', href: '/revision-bariatric-surgery/' },
          { title: 'Diabetic surgery', description: 'Treatment information', href: '/diabetic-surgery/' },
        ],
      },
      {
        title: 'Other surgical care',
        items: [
          { title: 'Proctology', description: 'Piles, fistula and fissure care', href: '/treatments/#proctology' },
          { title: 'Other procedures', description: 'Circumcision and breast surgery enquiries', href: '/treatments/#other-procedures' },
          { title: 'Rectal prolapse', description: 'Treatment information', href: '/rectal-prolapse-surgeon/' },
          { title: 'Excess sweating surgery', description: 'Treatment information', href: '/surgical-treatment-of-excess-sweating/' },
          { title: 'Hyperhidrosis treatment', description: 'Treatment information', href: '/hyperhindrosis-surgeon/' },
        ],
      },
    ],
  },
  laser: {
    title: 'Laser surgery',
    description: 'Explore laser-related treatment and procedure topics.',
    note: 'Discuss suitability and current treatment options with the clinic.',
    groups: [
      {
        title: 'Proctology',
        items: [
          { title: 'Piles surgery', description: 'Procedure information', href: '/piles-surgery-and-there-treatment/' },
          { title: 'Anal fistula treatment', description: 'Procedure information', href: '/anal-fistula-treatment/' },
          { title: 'Anal fissure', description: 'Treatment information', href: '/anal-fissure/' },
          { title: 'Anal fissure treatment in Delhi', description: 'Additional treatment information', href: '/anal-fissure-treatment-in-delhi/' },
        ],
      },
      {
        title: 'Related procedures',
        items: [
          { title: 'Pilonidal sinus surgery', description: 'Procedure information', href: '/pilonidal-sinus-laser-surgery/' },
          { title: 'Circumcision surgery', description: 'Procedure information', href: '/zsr-circumcision-surgery/' },
        ],
      },
    ],
  },
  hernia: {
    title: 'Hernia care',
    description: 'Explore hernia surgery and related information.',
    note: 'Treatment decisions follow an individual consultation and clinical assessment.',
    groups: [
      {
        title: 'Hernia surgery',
        items: [
          { title: 'Hernia surgery', description: 'Current consultation information', href: '/hernia-surgery/' },
          { title: 'Hernia surgeon in Delhi', description: 'Original treatment page', href: '/hernia-surgeon-in-delhi/' },
          { title: 'Inguinal hernia', description: 'Laparoscopic and open approaches', href: '/hernia-surgery/#inguinal-hernia' },
          { title: 'Ventral hernia', description: 'Laparoscopic and open approaches', href: '/hernia-surgery/#ventral-hernia' },
        ],
      },
      {
        title: 'Hernia information',
        items: [
          { title: 'Types of hernia', description: 'Explore common hernia topics', href: '/types-of-hernia/' },
          { title: 'Types of hernia surgery', description: 'Surgery information', href: '/types-of-hernia-surgery/' },
          { title: 'Surgery instructions', description: 'Preparation and recovery information', href: '/pre-and-post-surgery-instructions-of-hernia-surgery/' },
          { title: 'Hernia surgery costs', description: 'Discuss current pricing with the clinic', href: '/hernia-surgery-costs-in-delhi/' },
        ],
      },
    ],
  },
  gallbladder: {
    title: 'Gallbladder care',
    description: 'Explore gallbladder surgery information and related procedures.',
    note: 'Discuss diagnosis, treatment options and recovery with the clinic.',
    groups: [
      {
        title: 'Gallbladder care',
        items: [
          { title: 'Gallbladder surgery', description: 'Current consultation information', href: '/gallbladder-care/' },
        ],
      },
      {
        title: 'Procedure information',
        items: [
          { title: 'Gallbladder stone surgery', description: 'Treatment information', href: '/best-gallbladder-surgeon-for-gallbladder-stone-surgery-in-delhi/' },
          { title: 'Laparoscopic cholecystectomy', description: 'Procedure information', href: '/laparoscopic-cholecystectomy/' },
        ],
      },
    ],
  },
};

function PublicSite() {
  const currentPath = normalizeSitePath(window.location.pathname);
  const legacyRoute = legacyRoutesByPath.get(currentPath) ?? null;
  const legacyTargetPath = normalizeSitePath(
    legacyRoute?.targetPath.split('#')[0] ?? currentPath,
  );
  const legacyContent = legacyPagesByPath.get(currentPath)
    ?? legacyArticlesByPath.get(currentPath)
    ?? legacyPagesByPath.get(legacyTargetPath)
    ?? legacyArticlesByPath.get(legacyTargetPath)
    ?? null;
  const activeTreatment = services.find(
    (service) => normalizeSitePath(service.publicPath) === currentPath
      || normalizeSitePath(service.publicPath) === legacyTargetPath,
  ) ?? null;
  const mainPageSlug = legacyContent && isMainPageSlug(legacyContent.slug) ? legacyContent.slug : null;
  const mainPage = mainPageSlug ? mainPages[mainPageSlug] : null;
  const isTreatmentDirectory = currentPath === '/treatments' || legacyTargetPath === '/treatments';
  const isArticleDirectory = currentPath === '/articles' || legacyTargetPath === '/articles';
  const isAppointmentPage = currentPath === '/appointment' || legacyTargetPath === '/appointment';
  const isHomePage = currentPath === '/' || legacyTargetPath === '/';
  const isLegacyTreatmentPage = Boolean(legacyContent && isLegacyTreatment(legacyContent, currentPath));
  const isNotFound = !legacyRoute
    && !activeTreatment
    && !isTreatmentDirectory
    && !isArticleDirectory
    && !isAppointmentPage
    && !legacyContent
    && !isHomePage;
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<NavigationMenuKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<AppointmentStatus | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const treatmentCarouselRef = useRef<HTMLDivElement>(null);
  const [treatmentSliderEdges, setTreatmentSliderEdges] = useState({ atStart: true, atEnd: false });
  const [form, setForm] = useState<AppointmentFormValues>({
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
    const targetId = window.location.hash.slice(1)
      || legacyRoute?.targetPath.split('#')[1]
      || '';
    if (targetId) document.getElementById(targetId)?.scrollIntoView({ block: 'start' });
  }, [legacyRoute]);

  useEffect(() => {
    const seoPath = currentPath === '/' ? '/' : `${currentPath}/`;
    const canonicalPath = activeTreatment && currentPath.startsWith('/treatments/')
      ? activeTreatment.publicPath
      : currentPath === '/' ? '/' : `${currentPath}/`;
    const seoPage = seoPages[seoPath as keyof typeof seoPages]
      ?? seoPages[canonicalPath as keyof typeof seoPages]
      ?? null;
    const title = seoPage?.title
      ?? (isLegacyTreatmentPage && legacyContent
        ? `${legacyContent.title} | Dr. Rahul Sinha`
        : activeTreatment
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
      ?? (isLegacyTreatmentPage && legacyContent
        ? `${legacyContent.title} information in New Delhi. Read details and request a consultation with Dr. Rahul Sinha.`
        : activeTreatment?.description
          ?? (mainPage
            ? mainPage.description
            : legacyContent
              ? `${legacyContent.title} information is under review. Contact the clinic for current details.`
              : 'Explore surgical care and request a consultation with Dr. Rahul Sinha in New Delhi.'));
    const robots = (legacyContent && !mainPage && !isAppointmentPage)
      || (legacyRoute && !mainPage && !isAppointmentPage)
      || isArticleDirectory
      || isNotFound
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
    isAppointmentPage,
    isNotFound,
    isTreatmentDirectory,
    legacyContent,
    legacyRoute,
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
    if (!form.service) {
      setStatus({ type: 'error', text: 'Please select an area of care.' });
      document.getElementById('appointment-service')?.focus();
      return;
    }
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
            <span className="header-contact-item header-contact-address">
              <MapPin size={15} />
              <span className="header-address-wide">Max Multispeciality Centre, Pitampura &amp; Shalimar Bagh, New Delhi</span>
              <span className="header-address-compact">Pitampura &amp; Shalimar Bagh, New Delhi</span>
            </span>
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
              <a href="/contact/" onClick={closeMenu}>Contact Us</a>
              <a className="nav-cta" href="/appointment/" onClick={closeMenu}>
                Book a visit <ArrowRight size={15} />
              </a>
            </nav>
          </div>
          {activeMenu && (
            <section
              className={`mega-menu-panel${
                activeMenu === 'treatment'
                  ? ' mega-menu-panel-treatment'
                  : activeMenu === 'about' ? '' : ' mega-menu-panel-submenu'
              }`}
              id="site-mega-menu"
              aria-label={navigationMenus[activeMenu].title}
            >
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

              <div className={`mega-menu-grid ${
                activeMenu === 'about'
                  ? 'mega-menu-grid-about'
                  : activeMenu === 'treatment'
                    ? 'mega-menu-grid-treatment'
                    : 'mega-menu-grid-submenu'
              }`}>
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
                {activeMenu === 'treatment' && (
                  <div>
                    <a className="mega-menu-profile" href="/treatments/" onClick={closeMenu}>
                      View all treatments <ArrowRight size={14} />
                    </a>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </header>

      <main>
        {activeTreatment && !isLegacyTreatmentPage ? (
          <TreatmentDetailPage
            service={activeTreatment}
          />
        ) : isTreatmentDirectory ? (
          <TreatmentDirectoryPage treatments={services} additionalAreas={additionalTreatmentAreas} />
        ) : isArticleDirectory ? (
          <ArticleDirectoryPage />
        ) : isAppointmentPage ? (
          <AppointmentPage
            form={form}
            setForm={setForm}
            submitAppointment={submitAppointment}
            submitting={submitting}
            status={status}
          />
        ) : legacyContent && mainPageSlug ? (
          <MainSitePage slug={mainPageSlug} treatments={services} />
        ) : legacyContent && legacyContent.type === 'article' ? (
          <LegacyBlogPostPage entry={legacyContent} />
        ) : legacyContent && isLegacyTreatmentPage ? (
          <LegacyTreatmentPage
            entry={legacyContent}
            image={getLegacyTreatmentImage(currentPath)}
          />
        ) : legacyContent ? (
          <LegacyPage entry={legacyContent} />
        ) : isHomePage ? (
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
                  <a className="button button-accent" href="/appointment/">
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
              <a className="care-top-cta" href="/appointment/">
                <CalendarDays size={14} /> Schedule a consultation <ArrowRight size={14} />
              </a>
            </div>
            <div className="service-grid">
              {services.map(({ title, slug, publicPath, category, image, description, procedures, icon: Icon }) => (
                <a className={`service-card service-card-${slug}`} href={publicPath} key={slug}>
                  <div className="service-card-image-wrap">
                    <img
                      className="service-card-image"
                      src={image}
                      alt={`${title} consultation with Dr. Rahul Sinha`}
                      loading="lazy"
                      decoding="async"
                    />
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
                    <a className="journey-card-action" href="/appointment/">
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
              <a className="journey-cta" href="/appointment/">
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
                <a href="/appointment/">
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
                <a className="button button-dark" href="/appointment/">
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
              <a className="button button-light" href="/appointment/">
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
                <a className="stories-primary-action" href="/appointment/">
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
                <a className="treatment-book-link" href="/appointment/">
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
              {treatmentCarouselItems.map(({ title, slug, category, image, description, procedures, href }) => (
                <article className="treatment-slider-card" key={slug} aria-roledescription="slide">
                  <div className="treatment-slider-image-wrap">
                    <img
                      src={image}
                      alt={`${title} care with Dr. Rahul Sinha`}
                      loading="lazy"
                      decoding="async"
                    />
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
                      <a href="/appointment/"><CalendarDays size={13} /> Book a visit</a>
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

        <section className="appointment-cta-section section-pad">
          <div className="container">
            <div className="appointment-cta-card">
              <div>
                <span className="main-page-kicker">YOUR NEXT STEP</span>
                <h2>Let’s talk through <em>your care.</em></h2>
                <p>Request a visit with Dr. Sinha’s clinic and the team will contact you to confirm a suitable time.</p>
              </div>
              <div className="appointment-cta-actions">
                <a className="button button-dark" href="/appointment/">
                  Request an appointment <ArrowRight size={16} />
                </a>
                <a className="appointment-cta-phone" href="tel:+919910175955">
                  <Phone size={15} /> +91 99101 75955
                </a>
              </div>
            </div>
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

function AppointmentPage({
  form,
  setForm,
  submitAppointment,
  submitting,
  status,
}: {
  form: AppointmentFormValues;
  setForm: Dispatch<SetStateAction<AppointmentFormValues>>;
  submitAppointment: (event: FormEvent<HTMLFormElement>) => void;
  submitting: boolean;
  status: AppointmentStatus | null;
}) {
  return (
    <section className="appointment-section appointment-page section-pad">
      <div className="container">
        <header className="appointment-page-heading">
          <div className="section-index"><span>YOUR VISIT</span><i /> APPOINTMENTS</div>
          <h1>Request an <em>appointment.</em></h1>
          <p>Share your contact details and the clinic will reach out to arrange a suitable time.</p>
        </header>
        <div className="appointment-grid">
          <div className="appointment-copy">
            <h2>Start with a <em>conversation.</em></h2>
            <p>
              Use your visit to share your concerns, ask questions and discuss appropriate next
              steps after an individual clinical assessment.
            </p>
            <a className="phone-card" href="tel:+919910175955">
              <span className="phone-card-icon"><Phone size={18} /></span>
              <span><small>CALL THE CLINIC</small><strong>+91 99101 75955</strong></span>
              <ArrowUpRight size={17} />
            </a>
            <div className="clinic-location">
              <MapPin size={17} />
              <span><strong>Max Multispeciality Centre</strong>Pitampura &amp; Shalimar Bagh, New Delhi</span>
            </div>
            <div className="appointment-help-links">
              <span>Explore care before your visit</span>
              <a href="/treatments/">View treatment areas <ArrowRight size={14} /></a>
              <a href="/doctors/">Meet the surgeon <ArrowRight size={14} /></a>
            </div>
            <p className="privacy-note">
              Please don’t include medical records or sensitive health details in this form.
            </p>
          </div>

          <form className="appointment-form" onSubmit={submitAppointment}>
            <div className="form-heading">
              <div className="form-icon"><CalendarDays size={20} /></div>
              <div><h3>Appointment request</h3><p>The clinic will contact you to confirm.</p></div>
            </div>
            <label>
              <span className="form-field-label">Your name <span className="required-mark">*</span></span>
              <input
                autoComplete="name"
                maxLength={100}
                name="name"
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="e.g. Ananya Sharma"
                required
                value={form.name}
              />
            </label>
            <label>
              <span className="form-field-label">Phone number <span className="required-mark">*</span></span>
              <input
                autoComplete="tel"
                maxLength={20}
                name="phone"
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                placeholder="+91 98765 43210"
                required
                type="tel"
                value={form.phone}
              />
            </label>
            <div className="form-row">
              <label>
                <span className="form-field-label">Area of care <span className="required-mark">*</span></span>
                <AreaOfCareSelect
                  invalid={status?.type === 'error' && !form.service}
                  onChange={(service) => setForm((current) => ({ ...current, service }))}
                  value={form.service}
                />
              </label>
              <label>
                <span className="form-field-label">Preferred date</span>
                <input
                  name="preferredDate"
                  min={getLocalDateInputValue(new Date())}
                  onChange={(event) => setForm((current) => ({ ...current, preferredDate: event.target.value }))}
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
      </div>
    </section>
  );
}

function AreaOfCareSelect({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => appointmentServices.indexOf(value));
  const wrapperRef = useRef<HTMLDivElement>(null);
  const typeaheadRef = useRef('');

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, []);

  const selectedIndex = appointmentServices.indexOf(value);
  const activeOptionId = open && activeIndex >= 0
    ? `appointment-service-option-${activeIndex}`
    : undefined;

  const selectOption = (index: number) => {
    const service = appointmentServices[index];
    if (!service) return;
    onChange(service);
    setActiveIndex(index);
    setOpen(false);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      if (!open) {
        const startIndex = selectedIndex >= 0
          ? selectedIndex
          : direction === 1 ? 0 : appointmentServices.length - 1;
        setActiveIndex(startIndex);
        setOpen(true);
        return;
      }

      const startIndex = activeIndex >= 0 ? activeIndex : selectedIndex;
      setActiveIndex((startIndex + direction + appointmentServices.length) % appointmentServices.length);
      return;
    }

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActiveIndex(event.key === 'Home' ? 0 : appointmentServices.length - 1);
      setOpen(true);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!open) {
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
        setOpen(true);
      } else {
        selectOption(activeIndex >= 0 ? activeIndex : selectedIndex >= 0 ? selectedIndex : 0);
      }
      return;
    }

    if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const search = `${typeaheadRef.current}${event.key}`.toLocaleLowerCase();
      typeaheadRef.current = search;
      window.setTimeout(() => {
        if (typeaheadRef.current === search) typeaheadRef.current = '';
      }, 700);
      const startIndex = Math.max(activeIndex, selectedIndex);
      const matches = appointmentServices.map((service) => service.toLocaleLowerCase().startsWith(search));
      const nextIndex = [...matches.slice(startIndex + 1), ...matches.slice(0, startIndex + 1)].indexOf(true);
      if (nextIndex >= 0) {
        const optionIndex = (startIndex + 1 + nextIndex) % appointmentServices.length;
        setActiveIndex(optionIndex);
        setOpen(true);
      }
    }
  };

  return (
    <div className="select-wrap" ref={wrapperRef}>
      <input
        aria-activedescendant={activeOptionId}
        aria-controls="appointment-service-options"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-invalid={invalid}
        aria-label="Area of care"
        aria-required="true"
        autoComplete="off"
        className="area-select-trigger"
        id="appointment-service"
        onClick={() => {
          setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
          setOpen((current) => !current);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Select an area"
        readOnly
        role="combobox"
        value={value}
      />
      <span className={`area-select-chevron${open ? ' is-open' : ''}`}>
        <ChevronDown aria-hidden="true" size={16} />
      </span>
      {open && (
        <ul
          aria-labelledby="appointment-service"
          className="area-select-options"
          id="appointment-service-options"
          role="listbox"
        >
          {appointmentServices.map((service, index) => (
            <li
              aria-selected={value === service}
              className={activeIndex === index ? 'is-active' : undefined}
              id={`appointment-service-option-${index}`}
              key={service}
              onClick={() => selectOption(index)}
              onMouseEnter={() => setActiveIndex(index)}
              role="option"
            >
              <span>{service}</span>
              {value === service && <Check aria-hidden="true" size={15} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TreatmentDetailPage({
  service,
}: {
  service: (typeof services)[number];
}) {
  const relatedTreatments = services.filter((item) => item.slug !== service.slug).slice(0, 3);
  const procedureAnchors: Partial<Record<string, string>> = {
    'Inguinal hernia repair': 'inguinal-hernia',
    'Umbilical and ventral hernia repair': 'ventral-hernia',
  };

  return (
    <section className="treatment-page section-pad">
      <div
        className="treatment-page-hero"
        style={{ backgroundImage: `linear-gradient(rgba(10, 45, 42, 0.58), rgba(10, 45, 42, 0.58)), url("${service.image}")` }}
      >
        <div className="container treatment-hero-copy">
          <div className="section-index">
            <i />
            {service.category}
          </div>
          <h1>{service.title}</h1>
          <p>{service.overview}</p>
          <div className="treatment-page-actions">
            <a className="button button-dark" href="/appointment/">
              <CalendarDays size={15} /> Request a consultation <ArrowRight size={16} />
            </a>
            <a className="inline-link" href="/#patient-guide">
              Prepare for your visit <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="treatment-content-layout">
          <TreatmentPageSidebar
            title={service.title}
            links={[
              { label: 'What you can discuss', href: '#treatment-options' },
              { label: 'Your consultation', href: '#care-steps' },
              { label: 'Prepare for your visit', href: '#visit-preparation' },
            ]}
          />
          <div className="treatment-detail-main">
            <div className="treatment-focus" id="treatment-options">
              <div>
                <span className="main-page-kicker">WHAT YOU CAN DISCUSS</span>
                <h2>Make space for the <em>right questions.</em></h2>
              </div>
              <ul>
                {service.procedures.map((procedure) => (
                  <li
                    id={service.slug === 'hernia-surgery' ? procedureAnchors[procedure] : undefined}
                    key={procedure}
                  >
                    <Check size={14} /> {procedure}
                  </li>
                ))}
              </ul>
            </div>
            <div className="treatment-information" id="care-steps">
              <article>
                <h2>Start with your concerns</h2>
                <p>
                  Share what has brought you in, relevant health history and any questions you would
                  like to cover.
                </p>
              </article>
              <article>
                <h2>Explore the options</h2>
                <p>
                  Discuss the options that may be relevant to you, including benefits, risks,
                  alternatives and uncertainties.
                </p>
              </article>
              <article>
                <h2>Agree on a next step</h2>
                <p>
                  If treatment is being considered, ask about preparation, recovery expectations and
                  follow-up before making a decision.
                </p>
              </article>
            </div>
            <section className="treatment-visit-panel" id="visit-preparation">
              <div className="treatment-visit-icon"><CalendarDays size={20} /></div>
              <div>
                <span className="main-page-kicker">BEFORE YOUR VISIT</span>
                <h2>A little preparation can help.</h2>
                <p>Bring any relevant reports you already have and note the questions you want to ask. Please do not send private health records through the website form.</p>
              </div>
              <a className="button button-dark" href="/appointment/">Plan a consultation <ArrowRight size={15} /></a>
            </section>
          </div>
        </div>
        <section className="related-treatments">
          <div className="main-page-section-heading">
            <span className="main-page-kicker">EXPLORE MORE</span>
            <h2>Other areas of <em>care.</em></h2>
          </div>
          <div className="related-treatments-grid">
            {relatedTreatments.map((treatment) => (
              <a href={treatment.publicPath} key={treatment.slug}>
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
          <a className="button button-accent" href="/appointment/">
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

export default function App() {
  return window.location.pathname.startsWith('/admin') ? <AdminApp /> : <PublicSite />;
}
