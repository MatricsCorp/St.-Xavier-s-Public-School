import { useEffect, useRef, useState, type FormEvent } from 'react';
import { getTodayIST } from '../../core/dateUtils';
import type { LandingVariantSpec } from '../../core/landingVariants';
import { validateIndianWhatsappPhone } from '../../core/manualShareEngine';
import type { LandingController } from '../../hooks/useLandingController';
import type { SchoolStore } from '../../state/useSchoolStore';
import type { AdmissionApplication } from '../../types/school';
import type { NavSection } from '../DashboardView';
import { DEFAULT_GRIEVANCE_OFFICER } from '../../core/disclosureEngine';
import type { PrintablePayload } from '../PrintableDocumentModal';

interface Props {
  controller: LandingController;
  spec: LandingVariantSpec;
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection, subTab?: string) => void;
  onPrint?: (doc: PrintablePayload) => void;
  onOpenDisclosure?: () => void;
}

const UNMARKED_WINDOW_INDICES = new Set([9, 16, 23, 36]);

const CAMPUS_VIDEO_CHAPTERS = [
  {
    id: 'basketball',
    time: 0,
    labelEn: 'Basketball court',
    labelHi: 'बास्केटबॉल कोर्ट',
  },
  {
    id: 'lab',
    time: 4.6,
    labelEn: 'Science lab',
    labelHi: 'विज्ञान प्रयोगशाला',
  },
  {
    id: 'football',
    time: 10.75,
    labelEn: 'Football ground',
    labelHi: 'फुटबॉल मैदान',
  },
] as const;

const ADMISSION_CLASS_OPTIONS = [
  'Nursery',
  'LKG',
  'UKG',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 11',
] as const;

export function HorizonDigitalLanding({ controller, store, onEnterWorkspace, onOpenDisclosure }: Props) {
  const { state, language, isHi, campusFacts, scrollToAnchor } = controller;

  const [colorTheme, setColorTheme] = useState<'green' | 'blue'>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('theme');
      if (param === 'blue') return 'blue';
    }
    return 'green';
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [yearsCount, setYearsCount] = useState(25);

  // Campus video controls (lazy-loaded when near viewport to save mobile bandwidth)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);
  const [videoShouldLoad, setVideoShouldLoad] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  // Admissions enquiry state (live School OS inbox submission)
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [childName, setChildName] = useState('');
  const [dob, setDob] = useState('');
  const [applyingClass, setApplyingClass] = useState('');
  const [dpdpConsent, setDpdpConsent] = useState(false);
  const [updatesOptIn, setUpdatesOptIn] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});
  const [formErrorMsg, setFormErrorMsg] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);

  const maxDob = getTodayIST();
  const cbseAffNo = (state.config.cbseAffiliationNo || '3330048').trim();

  // "25+" count-up once when the theme mounts (respects prefers-reduced-motion)
  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setYearsCount(25);
      return;
    }
    let current = 0;
    setYearsCount(0);
    const timer = window.setInterval(() => {
      current += 1;
      setYearsCount(current);
      if (current >= 25) {
        window.clearInterval(timer);
      }
    }, 48);
    return () => window.clearInterval(timer);
  }, []);

  // Lazy-load campus video when approaching viewport, autoplay while visible, sync chapter tabs
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      userPausedRef.current = true;
      setVideoPaused(true);
    }

    let loadObserver: IntersectionObserver | null = null;
    let playObserver: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      loadObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setVideoShouldLoad(true);
            loadObserver?.disconnect();
          }
        },
        { rootMargin: '400px 0px' }
      );
      loadObserver.observe(video);

      playObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !userPausedRef.current) {
              setVideoShouldLoad(true);
              video.play().catch(() => {});
            } else if (!entry.isIntersecting) {
              video.pause();
            }
          });
        },
        { threshold: 0.35 }
      );
      playObserver.observe(video);
    } else {
      setVideoShouldLoad(true);
    }

    const handleTimeUpdate = () => {
      const t = video.currentTime;
      let nextIdx = 0;
      for (let i = 0; i < CAMPUS_VIDEO_CHAPTERS.length; i += 1) {
        if (t >= CAMPUS_VIDEO_CHAPTERS[i].time - 0.05) {
          nextIdx = i;
        }
      }
      setActiveChapterIdx(nextIdx);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => {
      loadObserver?.disconnect();
      playObserver?.disconnect();
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, []);

  const handleToggleVideo = () => {
    setVideoShouldLoad(true);
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
      setVideoPaused(false);
    } else {
      userPausedRef.current = true;
      video.pause();
      setVideoPaused(true);
    }
  };

  const handleSelectChapter = (idx: number) => {
    const chapter = CAMPUS_VIDEO_CHAPTERS[idx];
    if (!chapter) return;
    setVideoShouldLoad(true);
    setActiveChapterIdx(idx);
    const video = videoRef.current;
    if (video) {
      try {
        video.currentTime = chapter.time;
      } catch {
        // Seek will settle when metadata finishes loading
      }
      if (!userPausedRef.current) {
        video.play().catch(() => {});
      }
    }
  };

  const handleJump = (e: React.MouseEvent, targetHref: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollToAnchor(targetHref);
  };

  const handleEnquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormErrorMsg(null);

    const trimmedParent = guardianName.trim();
    const trimmedChild = childName.trim();
    const phoneCheck = validateIndianWhatsappPhone(phone);
    const dobValid = /^\d{4}-\d{2}-\d{2}$/.test(dob);
    const classValid = applyingClass.trim().length > 0;

    const nextErrors = {
      parent: !trimmedParent,
      phone: !phoneCheck.valid,
      child: !trimmedChild,
      dob: !dobValid,
      className: !classValid,
    };
    setFieldErrors(nextErrors);

    if (nextErrors.parent || nextErrors.child || nextErrors.className || nextErrors.dob) {
      setFormErrorMsg(
        isHi
          ? 'कृपया माता-पिता, बच्चे का नाम, जन्मतिथि और कक्षा सहित सभी विवरण भरें।'
          : 'Please complete every field including parent name, student date of birth, and class.'
      );
      return;
    }

    if (nextErrors.phone) {
      setFormErrorMsg(
        isHi
          ? 'कृपया 6–9 से शुरू होने वाला 10 अंकों का सही मोबाइल नंबर दर्ज करें।'
          : 'Enter a valid 10-digit Indian mobile number starting with 6–9.'
      );
      return;
    }

    if (!dpdpConsent) {
      setFormErrorMsg(
        isHi
          ? 'कृपया पूछताछ भेजने से पहले अभिभावक सहमति बॉक्स चुनें।'
          : 'Please confirm parent/guardian consent to submit your enquiry.'
      );
      return;
    }

    const consentPurposes: ('admissions_processing' | 'communications_whatsapp_sms')[] = ['admissions_processing'];
    if (updatesOptIn) consentPurposes.push('communications_whatsapp_sms');

    const created = store.submitPublicAdmissionEnquiry({
      studentName: trimmedChild,
      dob,
      applyingClass,
      fatherName: trimmedParent,
      primaryPhone: phoneCheck.localTenDigits || phone.trim(),
      address: 'Korba, Chhattisgarh',
      whatsappAvailable: updatesOptIn,
      preferredLanguage: language,
      consentPurposes,
      consentNoticeVersion: 'DPDP-2026.1',
      consentUpdatesOptIn: updatesOptIn,
    });

    setSubmittedApp(created);
    setGuardianName('');
    setPhone('');
    setChildName('');
    setDob('');
    setApplyingClass('');
    setDpdpConsent(false);
    setUpdatesOptIn(false);
    setFieldErrors({});
  };

  return (
    <div className="hdx-root" data-hdx-theme={colorTheme}>
      {/* Top Demo Notice + Colour Theme Switcher */}
      <aside className="hdx-demo-strip" id="top" aria-label={isHi ? 'डिज़ाइन डेमो सूचना' : 'Design demo notice'}>
        <span>
          {isHi
            ? 'डिज़ाइन डेमो। आँकड़े, नाम और क्लिप प्रदर्शनात्मक हैं — यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
            : "Design demo. Figures, names and clips are samples. This is not the school's official website."}
        </span>
        <span className="hdx-theme-switch" role="group" aria-label={isHi ? 'रंग थीम' : 'Colour theme'}>
          <button
            type="button"
            data-theme-link="green"
            aria-pressed={colorTheme === 'green'}
            onClick={() => setColorTheme('green')}
          >
            {isHi ? 'जेवियर हरा' : 'Xavier green'}
          </button>
          <button
            type="button"
            data-theme-link="blue"
            aria-pressed={colorTheme === 'blue'}
            onClick={() => setColorTheme('blue')}
          >
            {isHi ? 'रात्रि नीला' : 'Night blue'}
          </button>
        </span>
      </aside>

      {/* ============ HERO ============ */}
      <header className="hdx-hero">
        <div className="hdx-hero__orbs" aria-hidden="true">
          <span className="hdx-orb hdx-orb--pink hdx-float" />
          <span className="hdx-orb hdx-orb--blue hdx-float" />
          <span className="hdx-orb hdx-orb--gold hdx-float" />
          <span className="hdx-orb hdx-orb--violet hdx-float" />
        </div>

        <div
          className="hdx-hero__campus"
          role="img"
          aria-label={
            isHi
              ? 'रात्रि में रोशन कक्षाओं की खिड़कियों सहित प्रस्तावित सेंट जेवियर्स विद्यालय भवन'
              : "The proposed St. Xavier's building at night, with classroom windows lit"
          }
        />
        <div className="hdx-hero__shade" aria-hidden="true" />

        <svg className="hdx-hero__streaks" aria-hidden="true" viewBox="0 0 1440 260" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hdx-g-gold" x1="0" x2="1">
              <stop offset="0" stopColor={colorTheme === 'green' ? '#e8c25a' : '#f5b83d'} stopOpacity="0" />
              <stop offset=".35" stopColor={colorTheme === 'green' ? '#e8c25a' : '#f5b83d'} />
              <stop offset="1" stopColor={colorTheme === 'green' ? '#ffe39a' : '#ffdf8a'} stopOpacity=".1" />
            </linearGradient>
            <linearGradient id="hdx-g-blue" x1="1" x2="0">
              <stop offset="0" stopColor={colorTheme === 'green' ? '#4fe0a6' : '#3fb4ff'} stopOpacity="0" />
              <stop offset=".35" stopColor={colorTheme === 'green' ? '#4fe0a6' : '#4fc3ff'} />
              <stop offset="1" stopColor={colorTheme === 'green' ? '#b5e05a' : '#a77bff'} stopOpacity=".1" />
            </linearGradient>
            <filter id="hdx-glow" x="-10%" y="-50%" width="120%" height="200%">
              <feGaussianBlur stdDeviation="5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M-20 138 C 300 214, 560 196, 900 186 S 1300 150, 1460 220"
            fill="none"
            stroke="url(#hdx-g-gold)"
            strokeWidth="2.5"
            opacity=".9"
            filter="url(#hdx-glow)"
          />
          <path
            className="hdx-streak"
            d="M-20 138 C 300 214, 560 196, 900 186 S 1300 150, 1460 220"
            fill="none"
            stroke="#ffe3a0"
            strokeWidth="3"
            filter="url(#hdx-glow)"
          />
          <path
            d="M1460 108 C 1180 204, 900 206, 560 192 S 140 165, -20 226"
            fill="none"
            stroke="url(#hdx-g-blue)"
            strokeWidth="2.5"
            opacity=".9"
            filter="url(#hdx-glow)"
          />
          <path
            className="hdx-streak hdx-streak--late"
            d="M1460 108 C 1180 204, 900 206, 560 192 S 140 165, -20 226"
            fill="none"
            stroke="#bfe8ff"
            strokeWidth="3"
            filter="url(#hdx-glow)"
          />
        </svg>

        {/* Glass Top Navbar */}
        <nav className="hdx-nav hdx-glass-frost" aria-label={isHi ? 'मुख्य नेविगेशन' : 'Main'}>
          <a
            className="hdx-brand"
            href="#top"
            onClick={(e) => handleJump(e, '#top')}
            aria-label={isHi ? 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा' : "St. Xavier's Public School, Korba, home"}
          >
            <svg className="hdx-crest" viewBox="0 0 100 116" aria-hidden="true">
              <path
                className="hdx-shield"
                d="M50 4 L92 15 V52 C92 79 73 95 50 106 C27 95 8 79 8 52 V15 Z"
                fill="#0d2a4f"
                stroke="#f5c451"
                strokeWidth="5"
              />
              <text
                x="50"
                y="66"
                textAnchor="middle"
                fontFamily="Playfair Display, serif"
                fontWeight="700"
                fontSize="34"
                fill="#f5c451"
              >
                SX
              </text>
            </svg>
            <span className="hdx-brand__text">
              <span className="hdx-brand__name">{isHi ? 'सेंट जेवियर्स' : "St. Xavier's"}</span>
              <span className="hdx-brand__place">
                {isHi ? 'पब्लिक स्कूल, कोरबा' : 'PUBLIC SCHOOL, KORBA'}
              </span>
            </span>
          </a>

          <div className="hdx-nav__links">
            <a href="#top" aria-current="page" className="is-active" onClick={(e) => handleJump(e, '#top')}>
              {isHi ? 'मुख्य पृष्ठ' : 'Home'}
            </a>
            <a href="#about" onClick={(e) => handleJump(e, '#about')}>
              {isHi ? 'परिचय' : 'About'}
            </a>
            <a href="#academics" onClick={(e) => handleJump(e, '#academics')}>
              {isHi ? 'शिक्षा' : 'Academics'}
            </a>
            <a href="#campus" onClick={(e) => handleJump(e, '#campus')}>
              {isHi ? 'परिसर' : 'Campus'}
            </a>
            <a className="hdx-wide-only" href="#campus" onClick={(e) => handleJump(e, '#campus')}>
              {isHi ? 'गतिविधियाँ' : 'Activities'}
            </a>
            <a className="hdx-wide-only" href="#alumni" onClick={(e) => handleJump(e, '#alumni')}>
              {isHi ? 'पूर्व छात्र' : 'Alumni'}
            </a>
            <a href="#admissions" onClick={(e) => handleJump(e, '#admissions')}>
              {isHi ? 'प्रवेश' : 'Admissions'}
            </a>
            <a
              href="#disclosure"
              onClick={(e) => {
                e.preventDefault();
                onOpenDisclosure?.();
              }}
            >
              {isHi ? 'अनिवार्य प्रकटीकरण' : 'Disclosure'}
            </a>
          </div>

          <div className="hdx-nav__actions">
            <button
              type="button"
              className="hdx-btn-clear hdx-btn-sm hdx-nav__portal"
              onClick={() => onEnterWorkspace('parent_portal')}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <circle cx="12" cy="8" r="5" />
                <path d="M20 21a8 8 0 0 0-16 0" />
              </svg>
              {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
            </button>
            <a className="hdx-btn-gold hdx-btn-sm" href="#admissions" onClick={(e) => handleJump(e, '#admissions')}>
              {isHi ? 'पूछताछ' : 'Enquiry'}
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
            <button
              className="hdx-nav__menu"
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="hdx-mobile-menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div className="hdx-mobile-menu hdx-glass-frost" id="hdx-mobile-menu">
            <a href="#top" onClick={(e) => handleJump(e, '#top')}>{isHi ? 'मुख्य पृष्ठ' : 'Home'}</a>
            <a href="#about" onClick={(e) => handleJump(e, '#about')}>{isHi ? 'परिचय' : 'About'}</a>
            <a href="#academics" onClick={(e) => handleJump(e, '#academics')}>{isHi ? 'शिक्षा' : 'Academics'}</a>
            <a href="#campus" onClick={(e) => handleJump(e, '#campus')}>{isHi ? 'परिसर जीवन' : 'Campus'}</a>
            <a href="#smart-school" onClick={(e) => handleJump(e, '#smart-school')}>{isHi ? 'स्मार्ट स्कूल' : 'Smart School'}</a>
            <a href="#alumni" onClick={(e) => handleJump(e, '#alumni')}>{isHi ? 'पूर्व छात्र' : 'Alumni'}</a>
            <a href="#admissions" onClick={(e) => handleJump(e, '#admissions')}>{isHi ? 'प्रवेश एवं पूछताछ' : 'Admissions and enquiry'}</a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEnterWorkspace('parent_portal');
              }}
            >
              {isHi ? 'अभिभावक पोर्टल खोलें' : 'Parent Portal'}
            </button>
          </div>
        )}

        {/* Hero Glass Card */}
        <section className="hdx-hero__copy hdx-glass-clear" aria-labelledby="hdx-hero-title">
          <p className="hdx-kicker">
            <span className="hdx-kicker__line" aria-hidden="true" />
            {isHi ? 'रजत जयंती · 2001 – 2026' : 'SILVER JUBILEE · 2001 – 2026'}
          </p>
          <h1 id="hdx-hero-title">
            {isHi ? (
              <>
                हर बच्चा संभावनाओं का{' '}
                <span className="hdx-nowrap-line">
                  <span className="hdx-gold">एक अनंत संसार है।</span>
                </span>
              </>
            ) : (
              <>
                Every Child is a{' '}
                <span className="hdx-nowrap-line">
                  World of <span className="hdx-gold">Possibilities.</span>
                </span>
              </>
            )}
          </h1>
          <p className="hdx-hero__tagline">
            {isHi ? 'खोजें। कल्पना करें। अभिव्यक्त हों। बनें।' : 'Discover. Imagine. Express. Become.'}
          </p>
          <p className="hdx-hero__lead">
            {isHi
              ? 'सेंट जेवियर्स में हम प्रतिभा को निखारते हैं, जिज्ञासा जगाते हैं और अवसरों से भरा भविष्य रचते हैं।'
              : "At St. Xavier's, we nurture talent, ignite curiosity and create a future full of opportunities."}
          </p>
          <div className="hdx-hero__ctas">
            <a className="hdx-btn-gold" href="#about" onClick={(e) => handleJump(e, '#about')}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
                <path d="M22 10v6" />
                <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
              </svg>
              {isHi ? 'हमारा विद्यालय देखें' : 'Explore Our School'}
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
            <a className="hdx-btn-clear" href="#campus" onClick={(e) => handleJump(e, '#campus')}>
              <svg className="hdx-play" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M10 8.2 16 12l-6 3.8z" />
              </svg>
              {isHi ? 'वर्चुअल परिसर भ्रमण' : 'Virtual Campus Tour'}
            </a>
          </div>
        </section>

        {/* Illuminated Crest Pedestal & Burst Scene */}
        <div className="hdx-hero__scene" aria-hidden="true">
          <div className="hdx-stage-glow hdx-glow" />
          <div className="hdx-stage" />
          <div className="hdx-reflection">
            <img
              src="/assets/xavier-landing/img/burst.webp"
              srcSet="/assets/xavier-landing/img/burst-sm.webp 820w, /assets/xavier-landing/img/burst.webp 1500w"
              sizes="(max-width: 860px) 118vw, 57vw"
              loading="lazy"
              decoding="async"
              alt=""
            />
          </div>
          <img
            className="hdx-burst"
            src="/assets/xavier-landing/img/burst.webp"
            srcSet="/assets/xavier-landing/img/burst-sm.webp 820w, /assets/xavier-landing/img/burst.webp 1500w"
            sizes="(max-width: 860px) 118vw, 57vw"
            fetchPriority="high"
            decoding="async"
            alt=""
          />
          <svg className="hdx-burst__crest" viewBox="0 0 100 116">
            <path
              className="hdx-shield"
              d="M50 4 L92 15 V52 C92 79 73 95 50 106 C27 95 8 79 8 52 V15 Z"
              fill="#0d2a4f"
              stroke="#f5c451"
              strokeWidth="4"
            />
            <path
              d="M50 14 L83 23 V52 C83 73 68 86 50 95 C32 86 17 73 17 52 V23 Z"
              fill="none"
              stroke="#f5c451"
              strokeWidth="1.5"
              opacity=".7"
            />
            <text
              x="50"
              y="66"
              textAnchor="middle"
              fontFamily="Playfair Display, serif"
              fontWeight="700"
              fontSize="34"
              fill="#f5c451"
            >
              SX
            </text>
          </svg>
          <span className="hdx-twinkle hdx-twinkle--1" />
          <span className="hdx-twinkle hdx-twinkle--2" />
          <span className="hdx-twinkle hdx-twinkle--3" />
          <span className="hdx-twinkle hdx-twinkle--4" />
          <span className="hdx-twinkle hdx-twinkle--5" />
        </div>

        {/* 25+ Years Crest Counter */}
        <div className="hdx-hero__stat hdx-glass-clear">
          <div className="hdx-hero__stat-top">
            <span className="hdx-hero__years">{yearsCount}+</span>
            <svg viewBox="0 0 32 40" width="30" height="38" aria-hidden="true" className="hdx-laurel">
              <path d="M8 38C10 26 17 14 28 4" />
              <path d="M14 24c-5 0-8-2-9-6 5-1 8 1 9 6Z" />
              <path d="M18 17c-4-2-6-5-5-9 4 1 6 4 5 9Z" />
              <path d="M17 20c4-3 8-3 11 0-4 3-8 3-11 0Z" />
              <path d="M21 12c3-4 6-5 9-4-2 4-5 5-9 4Z" />
              <path d="M11 31c-5 1-8-1-10-4 5-2 8-1 10 4Z" />
            </svg>
          </div>
          <span className="hdx-hero__stat-label">
            {isHi ? (
              <>
                वर्षों की
                <br />
                उत्कृष्टता
              </>
            ) : (
              <>
                Years of
                <br />
                Excellence
              </>
            )}
          </span>
        </div>

        {/* 5 Bottom Glass Pillar Anchors */}
        <ul className="hdx-hero__pillars" aria-label={isHi ? 'सेंट जेवियर्स के मुख्य आधार' : "What St. Xavier's stands for"}>
          <li>
            <a className="hdx-pill hdx-glass-clear" href="#pillar-academic" onClick={(e) => handleJump(e, '#pillar-academic')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 7v14" />
                <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
              </svg>
              <span>{isHi ? 'शैक्षणिक उत्कृष्टता' : 'Academic Excellence'}</span>
            </a>
          </li>
          <li>
            <a className="hdx-pill hdx-glass-clear" href="#pillar-sports" onClick={(e) => handleJump(e, '#pillar-sports')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              <span>{isHi ? 'खेल एवं प्रदर्शन कला' : 'Sports & Performing Arts'}</span>
            </a>
          </li>
          <li>
            <a className="hdx-pill hdx-glass-clear" href="#pillar-innovation" onClick={(e) => handleJump(e, '#pillar-innovation')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                <path d="M9 18h6" />
                <path d="M10 22h4" />
              </svg>
              <span>{isHi ? 'नवाचार एवं प्रौद्योगिकी' : 'Innovation & Technology'}</span>
            </a>
          </li>
          <li>
            <a className="hdx-pill hdx-glass-clear" href="#pillar-holistic" onClick={(e) => handleJump(e, '#pillar-holistic')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span>{isHi ? 'समग्र विकास' : 'Holistic Development'}</span>
            </a>
          </li>
          <li>
            <a className="hdx-pill hdx-glass-clear" href="#alumni" onClick={(e) => handleJump(e, '#alumni')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
                <path d="m21 3 1 11h-2" />
                <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
                <path d="M3 4h8" />
              </svg>
              <span>{isHi ? 'सशक्त पूर्व-छात्र नेटवर्क' : 'A Strong Alumni Network'}</span>
            </a>
          </li>
        </ul>

        <a className="hdx-hero__scroll" href="#about" onClick={(e) => handleJump(e, '#about')}>
          <svg className="hdx-bob" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <rect x="6" y="2" width="12" height="20" rx="6" />
            <path d="M12 6v4" />
          </svg>
          {isHi ? 'नीचे स्क्रॉल करें' : 'Scroll to Explore'}
        </a>
      </header>

      <main id="main">
        {/* ============ ABOUT (Dynamic School OS Facts) ============ */}
        <section className="hdx-section hdx-about" id="about" aria-labelledby="hdx-about-title">
          <span className="hdx-orb hdx-orb--blue hdx-orb--section-a" aria-hidden="true" />
          <div className="hdx-wrap hdx-about__grid">
            <div>
              <p className="hdx-kicker">
                <span className="hdx-kicker__line" aria-hidden="true" />
                {isHi ? 'कोरबा में 25 गौरवशाली वर्ष' : '25 YEARS IN KORBA'}
              </p>
              <h2 id="hdx-about-title">
                {isHi ? 'नर्सरी से कक्षा 12, एक ही परिसर में' : 'Nursery to Class 12, on one campus'}
              </h2>
              <p className="hdx-lead">
                {isHi
                  ? `वर्ष ${campusFacts.foundedYear} से सेंट जेवियर्स एक ऐसे सीबीएसई विद्यालय के रूप में विकसित हुआ है जहाँ ${campusFacts.studentStrengthLabel} विद्यार्थी ${campusFacts.facultyCount} शिक्षकों के साथ नर्सरी के पहले दिन से कक्षा 12 की बोर्ड परीक्षा तक सीखते हैं।`
                  : `Since ${campusFacts.foundedYear}, St. Xavier's has grown into a CBSE school where ${campusFacts.studentStrengthLabel} students learn with ${campusFacts.facultyCount} teachers, from their first day in Nursery to their board exams in Class 12.`}
              </p>
              <p className="hdx-muted">
                {isHi
                  ? 'यहाँ विद्यालय का दिन देखभाल और नियमितता पर चलता है: प्रातःकालीन प्रार्थना, हर नाम जानने वाले कक्षा शिक्षक, और दिन की पूरी जानकारी पाने वाले अभिभावक।'
                  : 'A school day here runs on care and routine: the morning assembly, a class teacher who knows every name, and parents who hear how the day went.'}
              </p>
            </div>
            <dl className="hdx-facts">
              <div className="hdx-fact hdx-glass-clear">
                <dt>{isHi ? 'स्थापना वर्ष' : 'Year founded'}</dt>
                <dd>{campusFacts.foundedYear}</dd>
              </div>
              <div className="hdx-fact hdx-glass-clear">
                <dt>{isHi ? 'विद्यार्थी' : 'Students'}</dt>
                <dd>{campusFacts.studentStrengthLabel}</dd>
              </div>
              <div className="hdx-fact hdx-glass-clear">
                <dt>{isHi ? 'शिक्षक' : 'Teachers'}</dt>
                <dd>{campusFacts.facultyCount}</dd>
              </div>
              <div className="hdx-fact hdx-glass-clear">
                <dt>{isHi ? 'कक्षाएँ' : 'Classrooms'}</dt>
                <dd>{campusFacts.classroomsCount}</dd>
              </div>
              <div className="hdx-fact hdx-glass-clear">
                <dt>{isHi ? 'प्रयोगशालाएँ' : 'Laboratories'}</dt>
                <dd>{campusFacts.labsCount}</dd>
              </div>
              <div className="hdx-fact hdx-glass-clear">
                <dt>{isHi ? 'सीबीएसई संबद्धता' : 'CBSE affiliation'}</dt>
                <dd className="hdx-fact--small">{cbseAffNo}</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ============ ACADEMICS / 5 PILLARS ============ */}
        <section className="hdx-section hdx-pillars" id="academics" aria-labelledby="hdx-pillars-title">
          <span className="hdx-orb hdx-orb--pink hdx-orb--section-b" aria-hidden="true" />
          <div className="hdx-wrap">
            <p className="hdx-kicker">
              <span className="hdx-kicker__line" aria-hidden="true" />
              {isHi ? 'जहाँ हर संभावना खिलती है' : 'WHERE POSSIBILITIES BEGIN'}
            </p>
            <h2 id="hdx-pillars-title">
              {isHi ? 'यहाँ हर बच्चे के आगे बढ़ने के पाँच आयाम' : 'Five ways every child grows here'}
            </h2>
            <div className="hdx-pillar-grid">
              <article className="hdx-pillar hdx-glass-clear" id="pillar-academic">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 7v14" />
                  <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
                </svg>
                <h3>{isHi ? 'शैक्षणिक उत्कृष्टता' : 'Academic Excellence'}</h3>
                <p>
                  {isHi
                    ? 'नर्सरी से कक्षा 12 तक सीबीएसई शिक्षण, तथा सीनियर सेकेंडरी में विज्ञान, वाणिज्य एवं कला संकाय।'
                    : 'CBSE learning from Nursery to Class 12, with Science, Commerce and Humanities in the senior school.'}
                </p>
                <ul className="hdx-chips">
                  <li>{isHi ? 'गणित' : 'Mathematics'}</li>
                  <li>{isHi ? 'जीव विज्ञान' : 'Biology'}</li>
                  <li>{isHi ? 'वाणिज्य' : 'Commerce'}</li>
                  <li>{isHi ? 'कला संकाय' : 'Humanities'}</li>
                  <li>{isHi ? 'कंप्यूटर विज्ञान' : 'Computer Science'}</li>
                </ul>
              </article>

              <article className="hdx-pillar hdx-glass-clear" id="pillar-sports">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
                <h3>{isHi ? 'खेल एवं प्रदर्शन कला' : 'Sports & Performing Arts'}</h3>
                <p>
                  {isHi
                    ? 'खेल मैदान और मंच जहाँ विद्यार्थी पूरे वर्ष अभ्यास, प्रतियोगिता और कला प्रदर्शन करते हैं।'
                    : 'Courts, fields and a stage where students train, compete and perform all through the year.'}
                </p>
                <ul className="hdx-chips">
                  <li>{isHi ? 'बास्केटबॉल' : 'Basketball'}</li>
                  <li>{isHi ? 'फुटबॉल' : 'Football'}</li>
                  <li>{isHi ? 'एथलेटिक्स' : 'Athletics'}</li>
                  <li>{isHi ? 'कथक' : 'Kathak'}</li>
                  <li>{isHi ? 'नृत्य' : 'Dance'}</li>
                  <li>{isHi ? 'संगीत' : 'Music'}</li>
                </ul>
              </article>

              <article className="hdx-pillar hdx-glass-clear" id="pillar-innovation">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                  <path d="M9 18h6" />
                  <path d="M10 22h4" />
                </svg>
                <h3>{isHi ? 'नवाचार एवं प्रौद्योगिकी' : 'Innovation & Technology'}</h3>
                <p>
                  {isHi
                    ? 'विज्ञान एवं कंप्यूटर प्रयोगशालाएँ तथा एक स्कूल ऐप जो हर अभिभावक को सूचित रखता है।'
                    : 'Science and computer laboratories, and a school app that keeps every parent informed.'}
                </p>
                <ul className="hdx-chips">
                  <li>{isHi ? 'विज्ञान प्रयोगशालाएँ' : 'Science labs'}</li>
                  <li>{isHi ? 'कंप्यूटर लैब' : 'Computer lab'}</li>
                  <li>{isHi ? 'स्कूल ऐप' : 'School app'}</li>
                </ul>
              </article>

              <article className="hdx-pillar hdx-glass-clear" id="pillar-holistic">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <h3>{isHi ? 'समग्र विकास' : 'Holistic Development'}</h3>
                <p>
                  {isHi
                    ? 'प्रार्थना सभा, क्लब, चित्रकला और सेवा गतिविधियाँ जो आत्मविश्वास, संवेदनशीलता और उत्तरदायित्व का निर्माण करती हैं।'
                    : 'Assemblies, clubs, art and service that build confidence, kindness and responsibility.'}
                </p>
                <ul className="hdx-chips">
                  <li>{isHi ? 'क्लब' : 'Clubs'}</li>
                  <li>{isHi ? 'चित्रकला' : 'Painting'}</li>
                  <li>{isHi ? 'प्रार्थना सभा' : 'Assemblies'}</li>
                  <li>{isHi ? 'समाज सेवा' : 'Service'}</li>
                </ul>
              </article>

              <article className="hdx-pillar hdx-glass-clear" id="alumni">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                  <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
                  <path d="m21 3 1 11h-2" />
                  <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
                  <path d="M3 4h8" />
                </svg>
                <h3>{isHi ? 'सशक्त पूर्व-छात्र नेटवर्क' : 'A Strong Alumni Network'}</h3>
                <p>
                  {isHi
                    ? 'पच्चीस वर्षों के जेवियर पूर्व छात्र, जो मार्गदर्शन और सहयोग के लिए नई पीढ़ी के साथ खड़े हैं।'
                    : 'Twenty-five years of Xaverians, ready to come back, mentor and guide the next batch.'}
                </p>
                <ul className="hdx-chips">
                  <li>{isHi ? 'मेंटरिंग' : 'Mentoring'}</li>
                  <li>{isHi ? 'पूर्व-छात्र मिलन' : 'Reunions'}</li>
                  <li>{isHi ? 'करियर मार्गदर्शन' : 'Career talks'}</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* ============ CAMPUS LIFE (3-Tab Video Showcase) ============ */}
        <section className="hdx-section hdx-campus" id="campus" aria-labelledby="hdx-campus-title">
          <span className="hdx-orb hdx-orb--gold hdx-orb--section-c" aria-hidden="true" />
          <div className="hdx-wrap hdx-campus__grid">
            <div>
              <p className="hdx-kicker">
                <span className="hdx-kicker__line" aria-hidden="true" />
                {isHi ? 'परिसर जीवन' : 'CAMPUS LIFE'}
              </p>
              <h2 id="hdx-campus-title">
                {isHi ? 'खेल मैदान, प्रयोगशालाओं और ऊर्जा से भरा दिन' : 'A day full of courts, labs and fields'}
              </h2>
              <p className="hdx-lead">
                {isHi
                  ? 'उन प्रमुख स्थानों का संक्षिप्त भ्रमण करें जहाँ विद्यार्थी अपना पूरा दिन बिताते हैं।'
                  : 'Take a short tour of the places where students spend their day.'}
              </p>
              <div className="hdx-tabs" role="tablist" aria-label={isHi ? 'स्थान चुनें' : 'Choose a place'}>
                {CAMPUS_VIDEO_CHAPTERS.map((chapter, idx) => {
                  const selected = idx === activeChapterIdx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`hdx-tab ${selected ? 'is-active' : ''}`}
                      onClick={() => handleSelectChapter(idx)}
                    >
                      {isHi ? chapter.labelHi : chapter.labelEn}
                    </button>
                  );
                })}
              </div>
              <p className="hdx-note">
                {isHi
                  ? 'इस डिज़ाइन के लिए तैयार प्रदर्शनात्मक क्लिप। वास्तविक वेबसाइट पर विद्यालय की अनुमति से लिए गए वीडियो दिखाए जाएँगे।'
                  : "Sample clips made for this design. The live site will show the school's own videos, filmed with permission."}
              </p>
            </div>

            <figure className="hdx-video-frame hdx-glass-clear">
              <video
                ref={videoRef}
                id="hdx-campus-video"
                src={videoShouldLoad ? '/assets/xavier-landing/video/campus-life.mp4' : undefined}
                poster="/assets/xavier-landing/img/campus-life-poster.jpg"
                muted
                loop
                playsInline
                preload={videoShouldLoad ? 'metadata' : 'none'}
                aria-label={
                  isHi
                    ? 'बास्केटबॉल, रसायन प्रयोगशाला और फुटबॉल खेलते विद्यार्थियों की झलक'
                    : 'Students playing basketball, doing a chemistry experiment and playing football'
                }
              />
              <button
                type="button"
                className="hdx-video-toggle hdx-btn-clear hdx-btn-sm"
                aria-pressed={videoPaused}
                onClick={handleToggleVideo}
              >
                {videoPaused ? (isHi ? 'चलाएँ' : 'Play') : (isHi ? 'रोकें' : 'Pause')}
              </button>
            </figure>
          </div>
        </section>

        {/* ============ SMART SCHOOL ============ */}
        <section className="hdx-section hdx-smart" id="smart-school" aria-labelledby="hdx-smart-title">
          <span className="hdx-orb hdx-orb--violet hdx-orb--section-d" aria-hidden="true" />
          <div className="hdx-wrap hdx-smart__grid">
            <div>
              <p className="hdx-kicker">
                <span className="hdx-kicker__line" aria-hidden="true" />
                {isHi ? 'स्मार्ट स्कूल' : 'SMART SCHOOL'}
              </p>
              <h2 id="hdx-smart-title">
                {isHi ? 'हर रोशन खिड़की एक सक्रिय कक्षा है' : 'Every lit window is a class at work'}
              </h2>
              <p className="hdx-lead">
                {isHi
                  ? 'शिक्षक प्रत्येक सुबह अपने फ़ोन से उपस्थिति दर्ज करते हैं। प्राचार्या हर कक्षा को एक नज़र में देखती हैं, और अभिभावकों को हिन्दी या अंग्रेज़ी में दैनिक सूचना मिलती है।'
                  : "Teachers mark attendance on their phones each morning. The principal sees every class at a glance, and parents get the day's update in Hindi or English."}
              </p>
              <ol className="hdx-day">
                <li>
                  <span className="hdx-day__time">8:00</span>
                  <span>
                    <strong>{isHi ? 'प्रातःकालीन घंटी।' : 'Morning bell.'}</strong>{' '}
                    {isHi ? 'उपस्थिति दर्ज होते ही हर कक्षा की खिड़की रोशन होती है।' : 'Attendance is marked and each window lights up.'}
                  </span>
                </li>
                <li>
                  <span className="hdx-day__time">8:40</span>
                  <span>
                    <strong>{isHi ? 'प्रथम कालांश।' : 'First period.'}</strong>{' '}
                    {isHi ? 'गृहकार्य और कक्षा नोट्स हर अभिभावक तक पहुँचते हैं।' : 'Homework and notes reach every parent.'}
                  </span>
                </li>
                <li>
                  <span className="hdx-day__time">10:30</span>
                  <span>
                    <strong>{isHi ? 'विद्यालय कार्यालय।' : 'School office.'}</strong>{' '}
                    {isHi ? 'एक ही काउंटर से शुल्क एवं रसीद प्रबंधन।' : 'Fees and receipts from one counter.'}
                  </span>
                </li>
                <li>
                  <span className="hdx-day__time">12:00</span>
                  <span>
                    <strong>{isHi ? 'परीक्षा कक्ष।' : 'Exam hall.'}</strong>{' '}
                    {isHi ? 'अंक एक बार दर्ज हों और रिपोर्ट कार्ड तुरंत तैयार।' : 'Marks go in once. Report cards come out ready.'}
                  </span>
                </li>
                <li>
                  <span className="hdx-day__time">2:00</span>
                  <span>
                    <strong>{isHi ? 'छुट्टी का समय।' : 'Home time.'}</strong>{' '}
                    {isHi ? 'अभिभावक देखते हैं कि आज विद्यालय में दिन कैसा रहा।' : 'Parents see how the day went.'}
                  </span>
                </li>
              </ol>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="hdx-btn-gold hdx-btn-sm"
                  onClick={() => onEnterWorkspace('parent_portal')}
                >
                  {isHi ? 'लाइव अभिभावक पोर्टल खोलें' : 'Open Live Parent Portal'}
                </button>
                <button
                  type="button"
                  className="hdx-btn-clear hdx-btn-sm"
                  onClick={() => onEnterWorkspace('dashboard')}
                >
                  {isHi ? 'स्कूल OS डैशबोर्ड देखें' : 'Preview School OS'}
                </button>
              </div>
            </div>

            <div className="hdx-smart__devices">
              <div className="hdx-dash hdx-glass-clear" aria-label={isHi ? 'प्राचार्य डैशबोर्ड, सैंपल डेटा' : "Principal's dashboard, sample data"}>
                <div className="hdx-dash__head">
                  <span>{isHi ? 'आज' : 'Today'}</span>
                  <span className="hdx-tag">{isHi ? 'सैंपल डेटा' : 'Sample data'}</span>
                </div>
                <p className="hdx-dash__big">
                  <strong>46</strong>
                  {isHi ? '50 में से कक्षाएँ दर्ज' : 'of 50 classes marked'}
                </p>
                <div className="hdx-windows" aria-hidden="true">
                  {Array.from({ length: 50 }, (_, idx) => (
                    <span key={idx} className={UNMARKED_WINDOW_INDICES.has(idx) ? 'off' : undefined} />
                  ))}
                </div>
                <p className="hdx-dash__sub">{isHi ? 'प्रविष्टि लंबित' : 'Not marked yet'}</p>
                <ul className="hdx-dash__list">
                  <li>
                    <span>{isHi ? 'कक्षा 12 कंप्यूटर' : 'Class 12 Computer'}</span>
                    <span>{isHi ? 'लैब पीरियड' : 'Lab period'}</span>
                  </li>
                  <li>
                    <span>{isHi ? 'कक्षा 9 B' : 'Class 9 B'}</span>
                    <span>{isHi ? 'शिक्षक अवकाश पर' : 'Teacher on leave'}</span>
                  </li>
                  <li>
                    <span>{isHi ? 'कक्षा 7 A' : 'Class 7 A'}</span>
                    <span>{isHi ? 'प्रविष्टि शेष' : 'No entry yet'}</span>
                  </li>
                  <li>
                    <span>{isHi ? 'कक्षा 4 D' : 'Class 4 D'}</span>
                    <span>{isHi ? 'प्रविष्टि शेष' : 'No entry yet'}</span>
                  </li>
                </ul>
              </div>

              <div className="hdx-phone" aria-label={isHi ? 'अभिभावक ऐप, सैंपल डेटा' : 'Parent app, sample data'}>
                <div className="hdx-phone__screen">
                  <p className="hdx-phone__hello">{isHi ? 'सुप्रभात' : 'Good morning'}</p>
                  <p className="hdx-phone__child">{isHi ? 'अनन्या, कक्षा 7 B' : 'Ananya, Class 7 B'}</p>
                  <div className="hdx-phone__card hdx-phone__card--gold">
                    <strong>{isHi ? 'आज कक्षा में उपस्थित' : 'In class today'}</strong>
                    <span>{isHi ? 'प्रातः 8:06 बजे दर्ज' : 'Marked present at 8:06 am'}</span>
                  </div>
                  <div className="hdx-phone__card">
                    <strong>{isHi ? '2 गृहकार्य' : '2 homework tasks'}</strong>
                    <span>{isHi ? 'गणित अभ्यास 7.2, हिन्दी पठन' : 'Maths exercise 7.2, Hindi reading'}</span>
                  </div>
                  <div className="hdx-phone__card">
                    <strong>{isHi ? 'दिसंबर का शुल्क प्राप्त' : 'Fees paid for December'}</strong>
                    <span>{isHi ? 'रसीद यहाँ सहेजी गई है' : 'Receipt saved here'}</span>
                  </div>
                  <div className="hdx-phone__card">
                    <strong>{isHi ? 'कक्षा शिक्षक का संदेश' : 'Message from class teacher'}</strong>
                    <span lang="hi">कल पेंटिंग के लिए रंग साथ भेजें।</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ ADMISSIONS ============ */}
        <section className="hdx-section hdx-admissions" id="admissions" aria-labelledby="hdx-adm-title">
          <span className="hdx-orb hdx-orb--blue hdx-orb--section-e" aria-hidden="true" />
          <div className="hdx-wrap hdx-admissions__grid">
            <div>
              <p className="hdx-kicker">
                <span className="hdx-kicker__line" aria-hidden="true" />
                {isHi ? 'प्रवेश' : 'ADMISSIONS'}
              </p>
              <h2 id="hdx-adm-title">
                {isHi ? 'परिसर पधारें और कक्षाओं की रोशनी देखें' : 'Come and see the lights on'}
              </h2>
              <p className="hdx-lead">
                {isHi
                  ? 'परिसर भ्रमण निर्धारित करें, शिक्षकों से मिलें और कक्षाएँ स्वयं देखें।'
                  : 'Book a visit, meet the teachers and see the classrooms for yourself.'}
              </p>
              <ol className="hdx-steps">
                <li>
                  <span className="hdx-steps__n">1</span>
                  {isHi ? 'प्रवेश पूछताछ भेजें' : 'Send an enquiry'}
                </li>
                <li>
                  <span className="hdx-steps__n">2</span>
                  {isHi ? 'परिसर का भ्रमण करें' : 'Visit the campus'}
                </li>
                <li>
                  <span className="hdx-steps__n">3</span>
                  {isHi ? 'प्रवेश फ़ॉर्म पूर्ण करें' : 'Complete the admission form'}
                </li>
                <li>
                  <span className="hdx-steps__n">4</span>
                  {isHi ? 'सेंट जेवियर्स में आपका स्वागत है' : "Welcome to St. Xavier's"}
                </li>
              </ol>
            </div>

            {submittedApp ? (
              <div className="hdx-enquiry hdx-glass-clear" data-testid="hdx-enquiry-confirmation">
                <h3>{isHi ? 'प्रवेश पूछताछ दर्ज हो गई' : 'Admission Enquiry Received'}</h3>
                <p className="hdx-lead mt-0">
                  {isHi
                    ? `${submittedApp.studentName} (${submittedApp.applyingClass}) का आवेदन कार्यालय प्रवेश इनबॉक्स में सहेजा गया है।`
                    : `Recorded for ${submittedApp.studentName} (${submittedApp.applyingClass}) in the St. Xavier's Korba admissions office inbox.`}
                </p>
                <p className="text-sm text-[var(--gold)] font-semibold">
                  {isHi ? 'आवेदन क्रमांक: ' : 'Reference No.: '}
                  <span className="font-mono-tabular">{submittedApp.applicationNo}</span>
                </p>
                <button
                  type="button"
                  className="hdx-btn-gold hdx-btn-full"
                  onClick={() => setSubmittedApp(null)}
                >
                  {isHi ? 'नया आवेदन दर्ज करें' : 'Submit another enquiry'}
                </button>
              </div>
            ) : (
              <form className="hdx-enquiry hdx-glass-clear" noValidate onSubmit={handleEnquirySubmit}>
                <h3>{isHi ? 'प्रवेश के विषय में पूछें' : 'Ask about admission'}</h3>
                <div className="hdx-field">
                  <label htmlFor="hdx-f-parent">{isHi ? 'माता-पिता का नाम' : "Parent's name"}</label>
                  <input
                    id="hdx-f-parent"
                    name="parent"
                    autoComplete="name"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    aria-invalid={fieldErrors.parent ? 'true' : 'false'}
                    required
                  />
                </div>
                <div className="hdx-field">
                  <label htmlFor="hdx-f-phone">{isHi ? 'मोबाइल नंबर' : 'Mobile number'}</label>
                  <input
                    id="hdx-f-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder={isHi ? '10 अंक' : '10 digits'}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={fieldErrors.phone ? 'true' : 'false'}
                    required
                  />
                </div>
                <div className="hdx-field-row">
                  <div className="hdx-field">
                    <label htmlFor="hdx-f-child">{isHi ? 'बच्चे का नाम' : "Child's name"}</label>
                    <input
                      id="hdx-f-child"
                      name="child"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      aria-invalid={fieldErrors.child ? 'true' : 'false'}
                      required
                    />
                  </div>
                  <div className="hdx-field">
                    <label htmlFor="hdx-f-dob">{isHi ? 'जन्मतिथि' : 'Date of birth'}</label>
                    <input
                      id="hdx-f-dob"
                      name="dob"
                      type="date"
                      max={maxDob}
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      aria-invalid={fieldErrors.dob ? 'true' : 'false'}
                      required
                    />
                  </div>
                </div>
                <div className="hdx-field">
                  <label htmlFor="hdx-f-class">{isHi ? 'कक्षा' : 'Class'}</label>
                  <select
                    id="hdx-f-class"
                    name="class"
                    value={applyingClass}
                    onChange={(e) => setApplyingClass(e.target.value)}
                    aria-invalid={fieldErrors.className ? 'true' : 'false'}
                    required
                  >
                    <option value="">{isHi ? 'चुनें' : 'Choose'}</option>
                    {ADMISSION_CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2 text-xs text-[var(--ink-muted)] border border-white/15 rounded-xl p-3 bg-white/5">
                  <p className="font-semibold text-[var(--ink-strong,#fff)] text-[11px] uppercase tracking-wider">
                    {isHi ? 'उद्देश्य-विशेष गोपनीयता सूचना (DPDP-2026.1)' : 'Purpose-Specific Privacy Notice (DPDP-2026.1)'}
                  </p>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={dpdpConsent}
                      onChange={(e) => setDpdpConsent(e.target.checked)}
                      className="mt-0.5 accent-[#e8c25a]"
                      required
                    />
                    <span>
                      <strong>{isHi ? 'अनिवार्य: ' : 'Required: '}</strong>
                      {isHi
                        ? 'केवल प्रवेश पूछताछ और परामर्श के लिए इस विवरण के उपयोग की अनुमति देता/देती हूँ।'
                        : "I consent to St. Xavier's Korba using these details solely for admission enquiry & counselling."}
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={updatesOptIn}
                      onChange={(e) => setUpdatesOptIn(e.target.checked)}
                      className="mt-0.5 accent-[#e8c25a]"
                    />
                    <span>
                      <strong>{isHi ? 'वैकल्पिक: ' : 'Optional: '}</strong>
                      {isHi
                        ? 'मेरे नंबर पर प्रवेश तिथियों व फॉलो-अप के लिए WhatsApp/SMS संदेश भेजें।'
                        : 'Send optional admission follow-up updates to my number via WhatsApp/SMS.'}
                    </span>
                  </label>
                  <p className="text-[11px] opacity-80">
                    {isHi
                      ? 'अलग सत्यापित सहमति के बिना छात्र की वास्तविक तस्वीर प्रकाशित नहीं की जाती।'
                      : 'Real student photographs are never published without separate verifiable parental consent.'}
                  </p>
                </div>
                <button className="hdx-btn-gold hdx-btn-full" type="submit">
                  {isHi ? 'पूछताछ भेजें' : 'Send enquiry'}
                </button>
                <p
                  className={`hdx-form-msg ${formErrorMsg ? 'is-error' : ''}`}
                  role="status"
                  aria-live="polite"
                >
                  {formErrorMsg ?? ''}
                </p>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="hdx-footer">
        <div className="hdx-wrap hdx-footer__grid">
          <div className="hdx-footer__brand">
            <a
              className="hdx-brand"
              href="#top"
              onClick={(e) => handleJump(e, '#top')}
              aria-label={isHi ? 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा — ऊपर जाएँ' : "St. Xavier's Public School, Korba — back to top"}
            >
              <svg className="hdx-crest" viewBox="0 0 100 116" aria-hidden="true">
                <path
                  className="hdx-shield"
                  d="M50 4 L92 15 V52 C92 79 73 95 50 106 C27 95 8 79 8 52 V15 Z"
                  fill="#0d2a4f"
                  stroke="#f5c451"
                  strokeWidth="5"
                />
                <text
                  x="50"
                  y="66"
                  textAnchor="middle"
                  fontFamily="Playfair Display, serif"
                  fontWeight="700"
                  fontSize="34"
                  fill="#f5c451"
                >
                  SX
                </text>
              </svg>
              <span className="hdx-brand__text">
                <span className="hdx-brand__name">{isHi ? 'सेंट जेवियर्स' : "St. Xavier's"}</span>
                <span className="hdx-brand__place">
                  {isHi ? 'पब्लिक स्कूल, कोरबा' : 'PUBLIC SCHOOL, KORBA'}
                </span>
              </span>
            </a>
            <p className="hdx-muted">
              {isHi
                ? 'वार्ड क्र. 32, आई.टी.आई. रामपुर, कोरबा, छत्तीसगढ़ 495677'
                : 'Ward No. 32, ITI Rampur, Korba, Chhattisgarh 495677'}
            </p>
          </div>

          <nav aria-label={isHi ? 'विद्यालय' : 'School'}>
            <h4>{isHi ? 'विद्यालय' : 'School'}</h4>
            <a href="#about" onClick={(e) => handleJump(e, '#about')}>{isHi ? 'परिचय' : 'About'}</a>
            <a href="#academics" onClick={(e) => handleJump(e, '#academics')}>{isHi ? 'शिक्षा' : 'Academics'}</a>
            <a href="#campus" onClick={(e) => handleJump(e, '#campus')}>{isHi ? 'परिसर जीवन' : 'Campus life'}</a>
            <a href="#admissions" onClick={(e) => handleJump(e, '#admissions')}>{isHi ? 'प्रवेश' : 'Admissions'}</a>
          </nav>

          <nav aria-label={isHi ? 'अभिभावक' : 'Parents'}>
            <h4>{isHi ? 'अभिभावक' : 'Parents'}</h4>
            <a
              href="#smart-school"
              onClick={(e) => {
                e.preventDefault();
                onEnterWorkspace('parent_portal');
              }}
            >
              {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
            </a>
            <a href="#smart-school" onClick={(e) => handleJump(e, '#smart-school')}>{isHi ? 'सूचनाएँ' : 'Circulars'}</a>
            <a href="#smart-school" onClick={(e) => handleJump(e, '#smart-school')}>{isHi ? 'शुल्क भुगतान' : 'Fee payment'}</a>
          </nav>

          <nav aria-label={isHi ? 'जानकारी' : 'Information'}>
            <h4>{isHi ? 'जानकारी' : 'Information'}</h4>
            <a
              href="#disclosure"
              onClick={(e) => {
                e.preventDefault();
                onOpenDisclosure?.();
              }}
            >
              {isHi ? 'अनिवार्य सार्वजनिक प्रकटीकरण' : 'Mandatory public disclosure'}
            </a>
            <a href="#academics" onClick={(e) => handleJump(e, '#academics')}>{isHi ? 'संकाय एवं करियर' : 'Careers'}</a>
            <a href="#admissions" onClick={(e) => handleJump(e, '#admissions')}>{isHi ? 'संपर्क' : 'Contact'}</a>
          </nav>
        </div>

        <div className="hdx-wrap mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <p className="font-semibold text-[#e8c25a]">
              {isHi ? 'शिकायत एवं DPDP निवारण अधिकारी:' : 'Grievance & DPDP Redressal Officer:'}{' '}
              {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).name}
            </p>
            <p className="hdx-muted">
              {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).email} ·{' '}
              {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).phone}
            </p>
          </div>
          <p className="hdx-muted max-w-md text-[11px]">
            {isHi
              ? 'नोट: इस पृष्ठ के नमूना चित्र प्रदर्शनात्मक हैं; वास्तविक छात्र फ़ोटो सत्यापित अभिभावक सहमति के बिना प्रकाशित नहीं किए जाते।'
              : 'Sample photos are illustrative. Real student photos are published only with verifiable parental consent on record.'}
          </p>
        </div>

        <p className="hdx-footer__demo">
          {isHi
            ? 'मैट्रिक्स कॉर्पोरेशन द्वारा डिज़ाइन डेमो। आँकड़े, नाम और क्लिप प्रदर्शनात्मक हैं। यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
            : "Design demo by Matrics Corporation. Figures, names and clips are samples. This is not the school's official website."}
        </p>
      </footer>
    </div>
  );
}
