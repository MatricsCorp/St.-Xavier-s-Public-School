import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  Award,
  Bell,
  BookOpen,
  Brain,
  Briefcase,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Images,
  Landmark,
  Mail,
  MapPin,
  Menu,
  Music,
  Palette,
  Pause,
  Phone,
  Play,
  Printer,
  Receipt,
  Scale,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import basketballPosterImg from '../../assets/images/campus_motion_basketball.jpg';
import chemistryPosterImg from '../../assets/images/campus_motion_chemistry.jpg';
import footballPosterImg from '../../assets/images/campus_motion_football.jpg';
import heritageCampusImg from '../../assets/images/sxps_heritage_campus_hero_1797560432341.jpg';
import steamRoboticsLabImg from '../../assets/images/sxps_steam_robotics_lab_1797560425993.jpg';
import artsStudioImg from '../../assets/images/tech_arts_studio_1797689426639.jpg';
import daylightCampusHeroImg from '../../assets/images/tech_hero_campus_daylight_1797679856853.jpg';
import innovationStudioImg from '../../assets/images/tech_innovation_studio_1797679856634.jpg';
import readingAtriumImg from '../../assets/images/tech_reading_atrium_1797689425261.jpg';
import sportsCourtyardImg from '../../assets/images/tech_sports_courtyard_1797689422008.jpg';
import { formatCircularAudience } from '../../core/landingHelpers';
import { formatVariantCopy, pickVariantText, type LandingVariantSpec } from '../../core/landingVariants';
import { formatINR } from '../../core/schoolEngine';
import type { LandingController } from '../../hooks/useLandingController';
import type { SchoolStore } from '../../state/useSchoolStore';
import type { NavSection } from '../DashboardView';
import { LandingAdmissionsAndPortals } from '../LandingAdmissionsAndPortals';
import { ResilientImage } from '../LandingModals';
import type { PrintablePayload } from '../PrintableDocumentModal';

const CAMPUS_MOTION_VIDEO_SRC = '/assets/aistudio/Campus_in_Motion_-_student_activities_demo_8df9123e.mp4';
const SNAP_EASE = [0.16, 1, 0.3, 1] as const;

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.42, ease: SNAP_EASE },
} as const;

interface Props {
  controller: LandingController;
  spec: LandingVariantSpec;
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection) => void;
  onPrint: (doc: PrintablePayload) => void;
}

/**
 * Heritage emerald & gold shield crest for Campus in Motion (matching school uniform identity).
 */
function XavierShieldCrest({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M22 2L40 8.5V22.5C40 34 32 42.5 22 46C12 42.5 4 34 4 22.5V8.5L22 2Z"
        fill="#062B19"
        stroke="#E4BE54"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M22 5.5L36.5 10.8V22.2C36.5 31.6 30 38.7 22 41.8C14 38.7 7.5 31.6 7.5 22.2V10.8L22 5.5Z"
        fill="#0D6A3B"
        fillOpacity="0.45"
        stroke="#18A058"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <text
        x="22"
        y="28"
        textAnchor="middle"
        fill="#E4BE54"
        fontSize="15"
        fontWeight="800"
        fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
        letterSpacing="0.5"
      >
        SX
      </text>
    </svg>
  );
}

interface ActivitySegmentVideoProps {
  startTime: number;
  endTime: number;
  posterSrc: string;
  controlledTime?: number | null;
  paused?: boolean;
  loadVideo?: boolean;
  ariaLabel: string;
  className?: string;
}

function ActivitySegmentVideo({
  startTime,
  endTime,
  posterSrc,
  controlledTime = null,
  paused = false,
  loadVideo = true,
  ariaLabel,
  className = '',
}: ActivitySegmentVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!loadVideo) return;
    const vid = videoRef.current;
    if (!vid) return;

    const target = controlledTime !== null ? controlledTime : startTime;
    const seekIfReady = () => {
      try {
        if (Math.abs(vid.currentTime - target) > 0.08) {
          vid.currentTime = target;
        }
      } catch {
        // Ignore seek errors before metadata resolves
      }
    };

    if (vid.readyState >= 1) {
      seekIfReady();
    } else {
      vid.addEventListener('loadedmetadata', seekIfReady, { once: true });
    }
  }, [loadVideo, startTime, controlledTime]);

  useEffect(() => {
    if (!loadVideo) return;
    const vid = videoRef.current;
    if (!vid) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (paused || controlledTime !== null || prefersReduced) {
      vid.pause();
      return;
    }

    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Graceful fallback when browser defers autoplay
      });
    }
  }, [loadVideo, paused, controlledTime, startTime, endTime]);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || controlledTime !== null) return;
    if (vid.currentTime >= endTime || vid.currentTime < startTime - 0.25) {
      vid.currentTime = startTime;
    }
  };

  if (hasError || !loadVideo) {
    return (
      <img
        src={posterSrc}
        alt={ariaLabel}
        decoding="async"
        referrerPolicy="no-referrer"
        className={className}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      src={`${CAMPUS_MOTION_VIDEO_SRC}#t=${startTime}`}
      poster={posterSrc}
      muted
      playsInline
      preload="metadata"
      onTimeUpdate={handleTimeUpdate}
      onError={() => setHasError(true)}
      aria-label={ariaLabel}
      className={className}
    />
  );
}

type TourSceneKey = 'basketball' | 'chemistry' | 'football';
type StreamTabId = 'science' | 'commerce' | 'humanities' | 'electives';
type PortalPreviewTab = 'attendance' | 'fees' | 'circulars';

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.|Smt\.|Shri)\s+/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function splitDateBadge(rawDate: string): { day: string; month: string } {
  const tokens = rawDate.trim().split(/\s+/);
  if (tokens.length >= 2) {
    return { day: tokens[0], month: tokens[1].slice(0, 4) };
  }
  return { day: rawDate.slice(0, 6), month: '' };
}

export function CampusInMotionLanding({ controller, spec, store, onEnterWorkspace, onPrint }: Props) {
  const {
    state,
    language,
    isHi,
    mobileNavOpen,
    openMobileNav,
    closeMobileNav,
    openLightbox,
    showFeeTable,
    setShowFeeTable,
    sortedFeeStructures,
    upcomingEvents,
    leaders,
    scrollToAnchor,
    newsletterEmail,
    setNewsletterEmail,
    newsletterError,
    newsletterSubscribed,
    newsletterSaving,
    handleNewsletterSubmit,
    cleanPhoneDisplay,
    telHref,
    mailHref,
    cleanPrincipalName,
    campusFacts,
  } = controller;

  const session = state.config.activeSession;
  const foundedYearNum = Number(campusFacts.foundedYear) || 2001;
  const yearsSinceFounding = Math.max(25, new Date().getFullYear() - foundedYearNum);

  const [navScrolled, setNavScrolled] = useState(false);
  const [portalsMenuOpen, setPortalsMenuOpen] = useState(false);
  const portalsDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => setNavScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!portalsMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (portalsDropdownRef.current && !portalsDropdownRef.current.contains(e.target as Node)) {
        setPortalsMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPortalsMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [portalsMenuOpen]);

  // Interactive Video Tour Modal (lazy-loaded strictly on user click)
  const [tourOpen, setTourOpen] = useState(false);
  const [tourScene, setTourScene] = useState<TourSceneKey>('basketball');
  const [tourPaused, setTourPaused] = useState(false);

  const tourSegments: Record<
    TourSceneKey,
    { start: number; end: number; labelEn: string; labelHi: string; posterSrc: string }
  > = {
    basketball: {
      start: 0.1,
      end: 4.3,
      labelEn: 'Basketball Court',
      labelHi: 'बास्केटबॉल कोर्ट',
      posterSrc: basketballPosterImg,
    },
    chemistry: {
      start: 4.6,
      end: 10.2,
      labelEn: 'Chemistry Lab',
      labelHi: 'रसायन प्रयोगशाला',
      posterSrc: chemistryPosterImg,
    },
    football: {
      start: 10.5,
      end: 12.6,
      labelEn: 'Football Turf',
      labelHi: 'फुटबॉल टर्फ',
      posterSrc: footballPosterImg,
    },
  };

  const openVideoTour = (scene: TourSceneKey = 'basketball') => {
    setTourScene(scene);
    setTourPaused(false);
    setTourOpen(true);
  };

  useEffect(() => {
    if (!tourOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTourOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [tourOpen]);

  // Visual Lab Stage
  const [labShowcaseTab, setLabShowcaseTab] = useState<'studio' | 'chemistry'>('studio');
  const [labMode, setLabMode] = useState<'manual' | 'play'>('manual');
  const [labVideoActivated, setLabVideoActivated] = useState(false);
  const [pourProgress, setPourProgress] = useState(46);

  const labScrubTime = labMode === 'play' ? null : 4.6 + (pourProgress / 100) * 5.2;
  const reactionStageLabel =
    pourProgress < 30
      ? isHi
        ? '01 · तैयारी'
        : '01 · Prep'
      : pourProgress < 72
        ? isHi
          ? '02 · अभिक्रिया'
          : '02 · Reaction'
        : isHi
          ? '03 · संतुलन'
          : '03 · Equilibrium';

  // Sports football clip toggle
  const [mosaicFootballPlaying, setMosaicFootballPlaying] = useState(false);

  // Academic Stream Visual Matrix
  const [activeStream, setActiveStream] = useState<StreamTabId>('science');
  const streamData: Record<
    StreamTabId,
    {
      labelEn: string;
      labelHi: string;
      titleEn: string;
      titleHi: string;
      subjects: { en: string; hi: string; icon: typeof Atom }[];
      facilityEn: string;
      facilityHi: string;
      pathwayEn: string;
      pathwayHi: string;
    }
  > = {
    science: {
      labelEn: 'Science',
      labelHi: 'विज्ञान',
      titleEn: 'PCM & PCB',
      titleHi: 'विज्ञान संकाय',
      subjects: [
        { en: 'Physics', hi: 'भौतिकी', icon: Atom },
        { en: 'Chemistry', hi: 'रसायन विज्ञान', icon: FlaskConical },
        { en: 'Maths / Bio', hi: 'गणित / जीव विज्ञान', icon: Calculator },
        { en: 'Computer Science', hi: 'कंप्यूटर साइंस', icon: Code2 },
        { en: 'English Core', hi: 'अंग्रेज़ी कोर', icon: BookOpen },
        { en: 'Physical Ed.', hi: 'शारीरिक शिक्षा', icon: Trophy },
      ],
      facilityEn: `${campusFacts.labsCount} Labs · ${campusFacts.labAreaSqm} m²`,
      facilityHi: `${campusFacts.labsCount} लैब · ${campusFacts.labAreaSqm} वर्ग मी.`,
      pathwayEn: 'Engineering · Medicine · Research · CS',
      pathwayHi: 'इंजीनियरिंग · चिकित्सा · शोध · CS',
    },
    commerce: {
      labelEn: 'Commerce',
      labelHi: 'वाणिज्य',
      titleEn: 'Finance & Enterprise',
      titleHi: 'वाणिज्य एवं उद्यमिता',
      subjects: [
        { en: 'Accountancy', hi: 'लेखाशास्त्र', icon: Calculator },
        { en: 'Business Studies', hi: 'व्यवसाय अध्ययन', icon: Briefcase },
        { en: 'Economics', hi: 'अर्थशास्त्र', icon: TrendingUp },
        { en: 'Entrepreneurship', hi: 'उद्यमिता', icon: Cpu },
        { en: 'Applied Maths', hi: 'गणित', icon: Atom },
        { en: 'English Core', hi: 'अंग्रेज़ी कोर', icon: BookOpen },
      ],
      facilityEn: 'Smart Rooms · CS Lab',
      facilityHi: 'स्मार्ट कक्षाएँ · CS लैब',
      pathwayEn: 'CA · Finance · Management · Startups',
      pathwayHi: 'CA · वित्त · प्रबंधन · स्टार्टअप',
    },
    humanities: {
      labelEn: 'Humanities',
      labelHi: 'मानविकी',
      titleEn: 'Law, Mind & Society',
      titleHi: 'मानविकी एवं विधि',
      subjects: [
        { en: 'Legal Studies', hi: 'लीगल स्टडीज़', icon: Scale },
        { en: 'Psychology', hi: 'मनोविज्ञान', icon: Brain },
        { en: 'History / Pol. Sci.', hi: 'इतिहास / राजनीति', icon: Landmark },
        { en: 'Economics', hi: 'अर्थशास्त्र', icon: TrendingUp },
        { en: 'Painting', hi: 'चित्रकला', icon: Palette },
        { en: 'English Core', hi: 'अंग्रेज़ी कोर', icon: BookOpen },
      ],
      facilityEn: `${campusFacts.libraryAreaSqm} m² Library · Press`,
      facilityHi: `${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय`,
      pathwayEn: 'Law · Civil Services · Design · Media',
      pathwayHi: 'विधि · सिविल सेवा · डिज़ाइन · मीडिया',
    },
    electives: {
      labelEn: 'New Electives (6)',
      labelHi: 'नए विषय (6)',
      titleEn: '6 CBSE Electives',
      titleHi: '6 नए सीबीएसई विषय',
      subjects: [
        { en: 'Legal Studies', hi: 'लीगल स्टडीज़', icon: Scale },
        { en: 'Entrepreneurship', hi: 'उद्यमिता', icon: Briefcase },
        { en: 'Psychology', hi: 'मनोविज्ञान', icon: Brain },
        { en: 'Kathak', hi: 'कथक', icon: Music },
        { en: 'Dance', hi: 'नृत्य', icon: Sparkles },
        { en: 'Painting', hi: 'चित्रकला', icon: Palette },
      ],
      facilityEn: 'Arts, Dance & Reading Studios',
      facilityHi: 'कला व कथक स्टूडियो',
      pathwayEn: 'Creative & Interdisciplinary Careers',
      pathwayHi: 'रचनात्मक एवं बहुआयामी करियर',
    },
  };
  const currentStream = streamData[activeStream];

  // Fee Estimator + visual stacked proportion bar
  const [selectedFeeClass, setSelectedFeeClass] = useState<string>(
    sortedFeeStructures[0]?.className ?? 'Nursery'
  );
  const activeFee =
    sortedFeeStructures.find((row) => row.className === selectedFeeClass) ?? sortedFeeStructures[0];
  const feeTotalWithTransport = activeFee
    ? activeFee.tuitionAnnual + activeFee.examFee + activeFee.transportAnnual
    : 1;
  const tuitionPct = activeFee ? Math.round((activeFee.tuitionAnnual / feeTotalWithTransport) * 100) : 60;
  const examPct = activeFee ? Math.round((activeFee.examFee / feeTotalWithTransport) * 100) : 10;
  const transportPct = Math.max(0, 100 - tuitionPct - examPct);

  const [portalPreviewTab, setPortalPreviewTab] = useState<PortalPreviewTab>('attendance');

  const primaryNavLinks = [
    { href: '#about', label: isHi ? 'परिचय' : 'About' },
    { href: '#academics', label: isHi ? 'शिक्षा' : 'Academics' },
    { href: '#sports', label: isHi ? 'खेल' : 'Sports' },
    { href: '#arts', label: isHi ? 'कथक व कला' : 'Arts' },
    { href: '#campus-life', label: isHi ? 'परिसर' : 'Campus Life' },
    { href: '#admissions', label: isHi ? 'प्रवेश' : 'Admissions' },
  ];

  const portalDropdownItems: { label: string; desc: string; section: NavSection }[] = [
    {
      label: isHi ? 'अभिभावक पोर्टल' : 'Parent Portal',
      desc: isHi ? 'उपस्थिति, रसीद व परिपत्र' : 'Attendance, receipts & notices',
      section: 'parent_portal',
    },
    {
      label: isHi ? 'विद्यार्थी पोर्टल' : 'Student Portal',
      desc: isHi ? 'गृहकार्य व परीक्षा परिणाम' : 'Homework & exam schedule',
      section: 'parent_portal',
    },
    {
      label: isHi ? 'विद्यालय प्रबंधन (ERP)' : 'School OS / Staff',
      desc: isHi ? 'प्रशासनिक कार्यक्षेत्र' : 'Admissions & academics desk',
      section: 'dashboard',
    },
  ];

  const footerNavLinks = [
    ...primaryNavLinks,
    { href: '#events', label: isHi ? 'कैलेंडर व परिपत्र' : 'Calendar' },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setPortalsMenuOpen(false);
    closeMobileNav();
    scrollToAnchor(href);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="mh-root min-h-screen bg-white text-[#0A2417] overflow-x-clip">
        {/* Quiet Demo Notice Strip */}
        <div className="bg-[#F3F7F4] text-[#3E5649] border-b border-[#DCE5DF]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-center text-center">
            <p className="font-dm text-[11px] sm:text-xs font-medium text-[#3E5649]">
              {isHi
                ? 'मैट्रिक्स कॉर्पोरेशन द्वारा सेंट जेवियर्स पब्लिक स्कूल, कोरबा हेतु डिज़ाइन डेमो · आँकड़े सैंपल हैं; आधिकारिक वेबसाइट नहीं।'
                : "Design demo by Matrics Corporation for St. Xavier's Public School, Korba. Figures are samples; not the school's official website."}
            </p>
          </div>
        </div>

        {/* Sticky 3-Zone Header */}
        <header
          className={`sticky top-0 z-40 transition-all duration-200 ${
            navScrolled
              ? 'bg-white/95 backdrop-blur-md border-b border-[#D8E2DC] shadow-[0_2px_14px_-6px_rgba(6,43,25,0.12)]'
              : 'bg-white border-b border-[#E5ECE7]'
          }`}
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4 lg:gap-8">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
            >
              <XavierShieldCrest className="w-8 h-9 shrink-0" />
              <span className="font-tech-display text-[16px] sm:text-[18px] font-bold tracking-[-0.02em] text-[#062B19] uppercase">
                <span className="sm:hidden">{isHi ? 'सेंट जेवियर्स' : "St. Xavier's"}</span>
                <span className="hidden sm:inline">
                  {isHi ? 'सेंट जेवियर्स पब्लिक स्कूल' : "St. Xavier's Public School"}
                </span>
              </span>
            </a>

            <nav
              aria-label={isHi ? 'मुख्य नेविगेशन' : 'Primary navigation'}
              className="hidden lg:flex items-center gap-6"
            >
              {primaryNavLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="font-dm text-[13.5px] font-medium text-[#2A4235] hover:text-[#0D6A3B] transition-colors whitespace-nowrap shrink-0 py-1"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative hidden sm:block" ref={portalsDropdownRef}>
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={portalsMenuOpen}
                  onClick={() => setPortalsMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-[#0A2417] bg-white hover:bg-[#F3F7F4] border border-[#D2DDD6] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
                >
                  <span>{isHi ? 'पोर्टल' : 'Portals'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#3E5649] transition-transform duration-150 ${
                      portalsMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {portalsMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.16, ease: SNAP_EASE }}
                      role="menu"
                      className="absolute right-0 mt-2.5 w-64 bg-white border border-[#D8E2DC] rounded-xl shadow-[0_18px_45px_-16px_rgba(6,43,25,0.2)] overflow-hidden z-50"
                    >
                      <div className="divide-y divide-[#E9F0EB]">
                        {portalDropdownItems.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setPortalsMenuOpen(false);
                              onEnterWorkspace(item.section);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-[#F3F7F4] transition-colors flex items-center justify-between gap-2"
                          >
                            <span>
                              <span className="block text-[13px] font-semibold text-[#0A2417]">
                                {item.label}
                              </span>
                              <span className="block text-[11px] text-[#5C7367]">{item.desc}</span>
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#0D6A3B] shrink-0" />
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <a
                href="#admissions"
                onClick={(e) => handleNavClick(e, '#admissions')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px] sm:text-[13px] font-semibold text-white bg-[#0D6A3B] hover:bg-[#09522D] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <span>{isHi ? 'परिसर भ्रमण' : 'Visit Campus'}</span>
              </a>

              <button
                type="button"
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
                onClick={() => (mobileNavOpen ? closeMobileNav() : openMobileNav())}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D8E2DC] text-[#0A2417] hover:bg-[#F3F7F4] transition-colors"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileNavOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: SNAP_EASE }}
                className="lg:hidden border-t border-[#D8E2DC] bg-white text-[#0A2417] shadow-lg"
              >
                <div className="max-w-[1280px] mx-auto px-4 py-4 flex flex-col gap-1">
                  {primaryNavLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className="flex items-center justify-between px-2 py-3 text-[15px] font-medium text-[#0A2417] border-b border-[#E9F0EB] hover:text-[#0D6A3B] min-h-[44px]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 text-[#5C7367]" />
                    </a>
                  ))}
                  <div className="pt-4 grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        closeMobileNav();
                        onEnterWorkspace('parent_portal');
                      }}
                      className="w-full py-3 px-4 text-sm font-semibold rounded-lg border border-[#D8E2DC] text-[#0A2417] hover:bg-[#F3F7F4] min-h-[44px]"
                    >
                      {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
                    </button>
                    <a
                      href="#admissions"
                      onClick={(e) => handleNavClick(e, '#admissions')}
                      className="w-full py-3 px-4 text-center text-sm font-semibold rounded-lg text-white bg-[#0D6A3B] hover:bg-[#09522D] min-h-[44px]"
                    >
                      {isHi ? `प्रवेश ${session}` : `Apply for ${session}`}
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="top">
          {/* =====================================================
              HERO — Full-Bleed St. Xavier's Campus in Motion
                 with Dynamic Slanted Emerald & Gold Photo Collage
              ===================================================== */}
          <section className="relative bg-[#062B19] text-white overflow-hidden">
            <div className="relative min-h-[520px] sm:min-h-[570px] lg:min-h-[540px] xl:min-h-[615px] flex flex-col justify-end">
              {/* Left/Main Campus Facade Photo */}
              <div className="absolute inset-0 md:right-[24%] overflow-hidden">
                <img
                  src={daylightCampusHeroImg}
                  alt={
                    isHi
                      ? 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा का मुख्य परिसर एवं छात्र'
                      : "St. Xavier's Public School, Korba daylight campus with students"
                  }
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[68%_18%] md:object-[48%_22%] lg:object-[50%_20%]"
                />
                <div className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-36 bg-gradient-to-l from-[#062B19] via-[#062B19]/65 to-transparent" />
              </div>

              {/* Dynamic diagonal emerald geometric base on right */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-[44%] bg-gradient-to-br from-[#0A5730] via-[#062B19] to-[#041E11]"
                style={{ clipPath: 'polygon(16% 0, 100% 0, 100% 100%, 0% 100%)' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute top-0 right-0 w-[26%] h-[42%] bg-gradient-to-bl from-[#18A058]/35 via-[#0D6A3B]/25 to-transparent"
                style={{ clipPath: 'polygon(28% 0, 100% 0, 100% 100%, 0% 100%)' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute top-[2%] right-[14%] w-16 h-[32%] bg-[#E4BE54]/12"
                style={{ clipPath: 'polygon(35% 0, 100% 0, 65% 100%, 0% 100%)' }}
              />

              {/* Right-Side Slanted Collage Panels (Desktop & Tablet) */}
              <div className="hidden md:block absolute inset-y-0 right-0 w-[42%] lg:w-[39%] z-10 pointer-events-auto">
                {/* 1. Top-Left Slanted: Track & Athletics */}
                <button
                  type="button"
                  onClick={() => scrollToAnchor('#sports')}
                  aria-label={isHi ? 'एथलेटिक्स व खेल मैदान' : 'Explore athletics and sports'}
                  className="group absolute top-0 left-[2%] w-[64%] h-[34%] p-[2.5px] bg-gradient-to-br from-[#E4BE54] via-[#22A85A] to-[#E4BE54] cim-slant-frame transition-transform duration-300 hover:scale-[1.02] hover:z-30"
                >
                  <div className="w-full h-full overflow-hidden bg-[#041E11] cim-slant-frame">
                    <img
                      src={sportsCourtyardImg}
                      alt={isHi ? 'खेल प्रांगण एवं ट्रैक' : 'Students playing across the athletics track and courts'}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>

                {/* 2. Middle-Right Slanted: Robotics & Science Lab */}
                <button
                  type="button"
                  onClick={() => scrollToAnchor('#academics')}
                  aria-label={isHi ? 'रोबोटिक्स व विज्ञान लैब देखें' : 'Explore robotics and science labs'}
                  className="group absolute top-[22%] right-[-2%] w-[78%] h-[38%] p-[2.5px] bg-gradient-to-r from-[#22C55E] via-[#E4BE54] to-[#16A34A] cim-slant-edge-right transition-transform duration-300 hover:scale-[1.02] hover:z-30"
                >
                  <div className="w-full h-full overflow-hidden bg-[#041E11] cim-slant-edge-right">
                    <img
                      src={steamRoboticsLabImg}
                      alt={
                        isHi
                          ? 'रोबोटिक्स प्रयोगशाला में विद्यार्थी'
                          : 'Students building electronics and robots in the STEM lab'
                      }
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>

                {/* 3. Bottom-Left Slanted: Innovation Studio */}
                <button
                  type="button"
                  onClick={() => scrollToAnchor('#arts')}
                  aria-label={isHi ? 'पुस्तकालय व साहित्य' : 'View reading atrium and student press'}
                  className="group absolute bottom-[16%] left-[12%] w-[45%] h-[27%] p-[2px] bg-gradient-to-br from-[#22C55E] to-[#E4BE54] cim-slant-frame-tight transition-transform duration-300 hover:scale-[1.03] hover:z-30"
                >
                  <div className="w-full h-full overflow-hidden bg-[#041E11] cim-slant-frame-tight">
                    <img
                      src={readingAtriumImg}
                      alt={isHi ? 'पुस्तकालय एट्रियम' : 'Double-height library reading atrium'}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>

                {/* 4. Bottom-Right Slanted: Kathak & Fine Arts */}
                <button
                  type="button"
                  onClick={() => scrollToAnchor('#arts')}
                  aria-label={isHi ? 'कथक व चित्रकला स्टूडियो' : 'View Kathak dance and painting studio'}
                  className="group absolute bottom-[16%] right-[-2%] w-[45%] h-[27%] p-[2px] bg-gradient-to-br from-[#E4BE54] to-[#22C55E] cim-slant-edge-right transition-transform duration-300 hover:scale-[1.03] hover:z-30"
                >
                  <div className="w-full h-full overflow-hidden bg-[#041E11] cim-slant-edge-right">
                    <img
                      src={artsStudioImg}
                      alt={isHi ? 'कथक नृत्य एवं चित्रकला स्टूडियो' : 'Kathak dance and easel painting studio'}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>
              </div>

              {/* Balanced Deep Forest Scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#062B19] via-[#062B19]/34 via-[38%] to-[#062B19]/16 md:to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] z-20 bg-gradient-to-t from-[#062B19] via-[#062B19]/88 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none md:hidden absolute inset-0 z-20 bg-[#062B19]/42"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden md:block absolute left-1/2 bottom-[20%] -translate-x-1/2 w-[56%] h-[36%] z-20 bg-[radial-gradient(ellipse_at_center,rgba(6,43,25,0.78)_0%,rgba(6,43,25,0.34)_56%,transparent_100%)]"
              />

              {/* Centered Hero Headline, Subtitle & Dual CTAs */}
              <div className="relative z-30 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 lg:pt-28 xl:pt-44 pb-5 sm:pb-7 flex flex-col items-center text-center">
                <h1
                  className={`font-tech-display font-extrabold text-white tracking-[-0.025em] drop-shadow-[0_6px_28px_rgba(4,30,17,0.85)] [text-wrap:balance] ${
                    isHi ? 'leading-[1.15]' : 'uppercase leading-[0.98]'
                  }`}
                  style={{ fontSize: 'clamp(2.45rem, 5.9vw, 4.95rem)' }}
                >
                  {isHi ? 'गतिमान परिसर' : 'Campus in Motion'}
                </h1>

                <p className="font-dm text-[15px] sm:text-[17.5px] text-white/95 max-w-[54ch] leading-relaxed mt-2.5 drop-shadow-[0_2px_12px_rgba(4,30,17,0.9)]">
                  {isHi
                    ? `${yearsSinceFounding} वर्षों से सीखने, विज्ञान और संस्कृति में अग्रसर ज़ेवियरियंस — आई.टी.आई. रामपुर, कोरबा।`
                    : `${yearsSinceFounding} years of Xaverians on the move. Learning that inspires every student, every day, at I.T.I. Rampur, Korba.`}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mt-5 w-full sm:w-auto">
                  <a
                    href="#admissions"
                    onClick={(e) => handleNavClick(e, '#admissions')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-[#0D6A3B] hover:bg-[#108249] rounded-lg shadow-[0_12px_28px_-10px_rgba(4,30,17,0.85)] transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                  >
                    <span>{isHi ? `सत्र ${session} प्रवेश` : `Apply for ${session}`}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => openVideoTour('basketball')}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#062B19]/75 hover:bg-[#0D6A3B]/80 border border-white/40 backdrop-blur-sm rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                  >
                    <span className="w-5 h-5 rounded-full bg-white text-[#062B19] flex items-center justify-center shrink-0">
                      <Play className="w-2.5 h-2.5 ml-0.5 fill-current" />
                    </span>
                    <span>{isHi ? 'वीडियो टूर देखें' : 'Take the Video Tour'}</span>
                  </button>
                </div>

                {/* 4 Glass Stat Tiles + Watch #LifeatXaviers CTA */}
                <div className="w-full grid grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] gap-3 mt-6 sm:mt-7 xl:mt-8">
                  <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/[0.06] border border-white/15 backdrop-blur-sm text-left">
                    <Users className="w-5 h-5 text-emerald-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-tech-display text-lg sm:text-xl font-bold text-white leading-none tabular-nums">
                        {campusFacts.studentStrengthLabel}
                      </p>
                      <p className="font-dm text-[11.5px] text-emerald-100/80 mt-1 truncate">
                        {isHi ? 'ज़ेवियरियंस' : 'Xaverians'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/[0.06] border border-white/15 backdrop-blur-sm text-left">
                    <GraduationCap className="w-5 h-5 text-emerald-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-tech-display text-lg sm:text-xl font-bold text-white leading-none tabular-nums">
                        {campusFacts.facultyCount}
                      </p>
                      <p className="font-dm text-[11.5px] text-emerald-100/80 mt-1 truncate">
                        {isHi ? 'शिक्षक' : 'Teachers'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/[0.06] border border-white/15 backdrop-blur-sm text-left">
                    <Award className="w-5 h-5 text-emerald-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-tech-display text-lg sm:text-xl font-bold text-white leading-none tabular-nums">
                        {isHi ? `${yearsSinceFounding} वर्ष` : `${yearsSinceFounding} Years`}
                      </p>
                      <p className="font-dm text-[11.5px] text-emerald-100/80 mt-1 truncate">
                        {isHi ? `स्था. ${campusFacts.foundedYear}` : `Since ${campusFacts.foundedYear}`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToAnchor('#arts')}
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 backdrop-blur-sm text-left transition-colors"
                  >
                    <Palette className="w-5 h-5 text-emerald-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-tech-display text-[13.5px] sm:text-[14px] font-bold text-white leading-tight">
                        {isHi ? 'कथक, कला एवं लैब' : 'Kathak, Arts & Labs'}
                      </p>
                      <p className="font-dm text-[11px] text-emerald-100/80 mt-0.5 truncate">
                        {isHi ? 'जीवंत परिसर' : 'In Action'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openVideoTour('football')}
                    className="col-span-2 lg:col-span-1 flex items-center justify-center lg:justify-start gap-3 px-5 py-3.5 rounded-xl bg-[#041E11]/85 hover:bg-[#0D6A3B] border border-emerald-500/35 backdrop-blur-sm text-left transition-colors whitespace-nowrap"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#18A058] text-white flex items-center justify-center shrink-0">
                      <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                    </span>
                    <div>
                      <p className="font-dm text-[11px] text-emerald-200/85 leading-none">
                        {isHi ? 'देखें' : 'Watch'}
                      </p>
                      <p className="font-tech-display text-[13.5px] font-bold text-white mt-0.5 leading-none">
                        #LifeatXaviers
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Xavier's Campus Beat Bottom Announcement Strip */}
            <div className="bg-[#041E11] border-t border-white/10">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-center text-xs sm:text-[13px]">
                <span className="font-mono-tabular font-bold text-[#E4BE54] tracking-wide uppercase">
                  {isHi ? 'ज़ेवियर्स परिसर अपडेट:' : "Xavier's Campus Beat:"}
                </span>
                <a
                  href="#admissions"
                  onClick={(e) => handleNavClick(e, '#admissions')}
                  className="text-white/95 hover:text-[#E4BE54] transition-colors"
                >
                  {isHi
                    ? `नर्सरी से IX एवं XI प्रवेश खुला, ${session}`
                    : `Admissions open for Nursery to IX and XI, ${session}`}
                </a>
                <span aria-hidden="true" className="hidden sm:inline text-[#E4BE54]/60">
                  •
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStream('electives');
                    scrollToAnchor('#academics');
                  }}
                  className="text-white/95 hover:text-[#E4BE54] transition-colors"
                >
                  {isHi
                    ? 'कथक व चित्रकला सहित 6 नए विषय'
                    : 'Six new subjects, including Kathak and Painting'}
                </button>
                <span aria-hidden="true" className="hidden md:inline text-[#E4BE54]/60">
                  •
                </span>
                <a
                  href="https://www.stxavierskorba.com/aesthetika/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/95 hover:text-[#E4BE54] transition-colors"
                >
                  {isHi ? 'AESTHETIKA ई-पत्रिका अंक 10 जारी' : 'AESTHETIKA e-magazine, Vol. 10 is out'}
                </a>
              </div>
            </div>
          </section>

          {/* =====================================================
              1. ACADEMICS & LABS — White Band w/ Diagonal Accents
              ===================================================== */}
          <section
            id="academics"
            className="scroll-mt-[76px] relative bg-white cim-bottom-slant-lines border-b border-[#D8E2DC] py-14 sm:py-20"
          >
            <motion.div {...REVEAL_PROPS} className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#0D6A3B] uppercase">
                  {isHi ? '01 · पाठ्यक्रम एवं नवाचार' : '01 · Curriculum & STEM'}
                </p>
                <h2 className="font-tech-display text-[30px] sm:text-[42px] font-extrabold tracking-[-0.025em] leading-[1.06] text-[#0A2417] uppercase">
                  {isHi ? 'शिक्षा एवं प्रयोगशालाएँ' : 'Academics & Labs'}
                </h2>
                <p className="font-dm text-sm sm:text-[15px] text-[#3E5649]">
                  {isHi
                    ? 'सीबीएसई वरिष्ठ माध्यमिक संकाय, 6 नए ऐच्छिक विषय एवं आधुनिक विज्ञान-रोबोटिक्स प्रयोगशालाएँ।'
                    : `CBSE Senior Secondary streams, 6 electives & ${campusFacts.labsCount} hands-on labs spanning ${campusFacts.labAreaSqm} m².`}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                {/* Left 5 Cols: Interactive Lab Showcase */}
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <div className="relative flex-1 min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden bg-[#062B19] border border-[#D8E2DC] shadow-[0_18px_45px_-26px_rgba(6,43,25,0.28)]">
                    {labShowcaseTab === 'studio' ? (
                      <img
                        src={steamRoboticsLabImg}
                        alt={
                          isHi
                            ? 'रोबोटिक्स प्रयोगशाला में अभ्यास करते विद्यार्थी'
                            : 'Students building electronics and robots in the STEM lab'
                        }
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <ActivitySegmentVideo
                        startTime={4.6}
                        endTime={10.2}
                        posterSrc={chemistryPosterImg}
                        controlledTime={labMode === 'manual' ? labScrubTime : null}
                        paused={labMode !== 'play'}
                        loadVideo={labVideoActivated}
                        ariaLabel="Chemistry titration interactive demo"
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#041E11]/95 via-[#062B19]/65 to-transparent" />
                    <div className="absolute top-3.5 left-3.5 inline-flex p-1 bg-[#041E11]/80 backdrop-blur-sm border border-white/15 rounded-xl">
                      {(
                        [
                          { id: 'studio' as const, label: isHi ? 'रोबोटिक्स' : 'Robotics' },
                          { id: 'chemistry' as const, label: isHi ? 'रसायन डेमो' : 'Titration' },
                        ] as const
                      ).map((tab) => {
                        const active = labShowcaseTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setLabShowcaseTab(tab.id)}
                            className={`px-3 py-1.5 text-[11.5px] font-semibold rounded-lg transition-colors whitespace-nowrap ${
                              active ? 'bg-[#0D6A3B] text-white' : 'text-emerald-100/80 hover:text-white'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 text-white">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold">
                        {labShowcaseTab === 'studio' ? (
                          <Cpu className="w-4 h-4 text-[#E4BE54]" />
                        ) : (
                          <FlaskConical className="w-4 h-4 text-[#E4BE54]" />
                        )}
                        <span>
                          {labShowcaseTab === 'studio'
                            ? isHi
                              ? 'रोबोटिक्स · कोडिंग · इलेक्ट्रॉनिक्स'
                              : 'Robotics · Coding · Electronics'
                            : reactionStageLabel}
                        </span>
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#E4BE54]">
                        {`${campusFacts.labsCount} Labs · ${campusFacts.labAreaSqm} m²`}
                      </span>
                    </div>
                  </div>

                  {labShowcaseTab === 'chemistry' && (
                    <div className="p-4 rounded-xl bg-[#062B19] text-white border border-[#145334] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-xs text-[#E4BE54]">{reactionStageLabel}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setLabVideoActivated(true);
                            setLabMode((m) => (m === 'play' ? 'manual' : 'play'));
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15"
                        >
                          {labMode === 'play' ? (
                            <Pause className="w-3.5 h-3.5 text-[#E4BE54]" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-[#E4BE54]" />
                          )}
                          <span>{labMode === 'play' ? (isHi ? 'रोकें' : 'Pause') : isHi ? 'चलाएँ' : 'Play'}</span>
                        </button>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={pourProgress}
                        onChange={(e) => {
                          setLabVideoActivated(true);
                          setLabMode('manual');
                          setPourProgress(Number(e.target.value));
                        }}
                        aria-label={isHi ? 'प्रयोग चरण स्लाइडर' : 'Scrub chemistry titration stage'}
                        className="mh-slider w-full h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Right 7 Cols: 2 Stacked Crisp Editorial Cards */}
                <div className="lg:col-span-7 flex flex-col gap-5">
                  <div className="bg-white border border-[#D8E2DC] rounded-2xl p-6 shadow-[0_14px_38px_-24px_rgba(6,43,25,0.16)] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-tech-display text-xl sm:text-2xl font-bold text-[#0A2417] tracking-[-0.02em]">
                          {isHi ? 'उन्नत सीबीएसई पाठ्यक्रम' : 'Advanced CBSE Curriculum'}
                        </h3>
                        <p className="font-dm text-xs text-[#5C7367] mt-0.5">
                          {pickVariantText(spec.academicsSection.subtitleEn, spec.academicsSection.subtitleHi, language)}
                        </p>
                      </div>
                      <span className="font-mono-tabular text-[11px] font-semibold text-[#0D6A3B] bg-[#E6F4EC] px-2.5 py-1 rounded-md self-start whitespace-nowrap">
                        CBSE {campusFacts.cbseAffiliationNo}
                      </span>
                    </div>

                    <div
                      role="tablist"
                      aria-label={isHi ? 'संकाय चुनें' : 'Select stream'}
                      className="flex flex-wrap gap-1.5 p-1 bg-[#F3F7F4] border border-[#D8E2DC] rounded-xl w-fit max-w-full"
                    >
                      {(['science', 'commerce', 'humanities', 'electives'] as const).map((tabKey) => {
                        const active = activeStream === tabKey;
                        return (
                          <button
                            key={tabKey}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveStream(tabKey)}
                            className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[34px] ${
                              active ? 'text-[#0A2417]' : 'text-[#3E5649] hover:text-[#0A2417]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="cim-stream-pill"
                                transition={{ duration: 0.2, ease: SNAP_EASE }}
                                className="absolute inset-0 bg-white rounded-lg border border-[#D8E2DC] shadow-xs"
                              />
                            )}
                            <span className="relative z-10">
                              {isHi ? streamData[tabKey].labelHi : streamData[tabKey].labelEn}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeStream}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: SNAP_EASE }}
                        className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                      >
                        {currentStream.subjects.map((subj) => {
                          const Icon = subj.icon;
                          return (
                            <div
                              key={subj.en}
                              className="p-3 rounded-xl bg-[#F8FAF8] border border-[#E2EAE4] flex items-center gap-2.5"
                            >
                              <span className="w-8 h-8 rounded-lg bg-[#E6F4EC] text-[#0D6A3B] flex items-center justify-center shrink-0">
                                <Icon className="w-4 h-4" />
                              </span>
                              <span className="font-dm text-[13px] font-semibold text-[#0A2417] leading-tight">
                                {isHi ? subj.hi : subj.en}
                              </span>
                            </div>
                          );
                        })}
                      </motion.div>
                    </AnimatePresence>

                    <div className="pt-3 border-t border-[#E9F0EB] flex flex-wrap items-center justify-between gap-2 text-xs text-[#3E5649]">
                      <span className="font-mono-tabular font-semibold text-[#0A2417]">
                        {isHi ? currentStream.facilityHi : currentStream.facilityEn}
                      </span>
                      <span>{isHi ? currentStream.pathwayHi : currentStream.pathwayEn}</span>
                    </div>
                  </div>

                  <div className="bg-[#F3F7F4] border border-[#D8E2DC] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="space-y-2 min-w-0">
                      <h3 className="font-tech-display text-xl sm:text-2xl font-bold text-[#0A2417] tracking-[-0.02em]">
                        {isHi ? 'आधुनिक प्रयोगशालाएँ एवं STEM' : 'Modern Laboratories, STEM Programs'}
                      </h3>
                      <p className="font-dm text-xs sm:text-[13px] text-[#3E5649] max-w-[44ch]">
                        {isHi
                          ? 'भौतिकी, रसायन, जीव विज्ञान, कंप्यूटर एवं रोबोटिक्स के लिए पृथक व्यावहारिक प्रयोगशालाएँ।'
                          : `Dedicated Physics, Chemistry, Biology, CS & Robotics spaces built across ${campusFacts.classroomsCount} classrooms & ${campusFacts.labsCount} labs.`}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-1 font-mono-tabular text-xs font-semibold text-[#062B19]">
                        <span>{`${campusFacts.labsCount} ${isHi ? 'लैब' : 'Labs'}`}</span>
                        <span className="text-[#0D6A3B]">·</span>
                        <span>{`${campusFacts.labAreaSqm} m² ${isHi ? 'क्षेत्र' : 'Lab Wing'}`}</span>
                        <span className="text-[#0D6A3B]">·</span>
                        <span>{`${campusFacts.libraryAreaSqm} m² ${isHi ? 'पुस्तकालय' : 'Library'}`}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setLabShowcaseTab((prev) => (prev === 'studio' ? 'chemistry' : 'studio'))
                      }
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-lg text-white bg-[#0D6A3B] hover:bg-[#09522D] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <span>
                        {labShowcaseTab === 'studio'
                          ? isHi
                            ? 'टाइट्रेशन डेमो चलाएँ'
                            : 'Try Titration Demo'
                          : isHi
                            ? 'रोबोटिक्स लैब देखें'
                            : 'View Robotics Lab'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Fee Estimator + Stacked Proportion Bar */}
              <div
                id="fee-estimator"
                className="scroll-mt-[84px] bg-white border border-[#D8E2DC] rounded-2xl p-6 sm:p-7 shadow-[0_12px_32px_-24px_rgba(6,43,25,0.14)] space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <h3 className="font-tech-display text-xl sm:text-2xl font-bold text-[#0A2417] tracking-[-0.02em]">
                      {isHi ? `सत्र ${session} शुल्क अनुमानक` : `${session} Fee Estimator`}
                    </h3>
                    <span className="font-dm text-xs text-[#5C7367]">
                      {isHi ? 'सैंपल आँकड़े' : 'Sample figures'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFeeTable((v) => !v)}
                    aria-expanded={showFeeTable}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D8E2DC] text-[#0A2417] hover:bg-[#F3F7F4] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#0D6A3B]" />
                    <span>
                      {showFeeTable
                        ? isHi
                          ? 'तालिका छिपाएँ'
                          : 'Hide Table'
                        : isHi
                          ? 'सभी कक्षाएँ'
                          : 'Compare All Classes'}
                    </span>
                  </button>
                </div>

                {sortedFeeStructures.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {sortedFeeStructures.map((row) => {
                      const selected = activeFee?.className === row.className;
                      return (
                        <button
                          key={row.className}
                          type="button"
                          onClick={() => setSelectedFeeClass(row.className)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors min-h-[36px] ${
                            selected
                              ? 'bg-[#062B19] text-white border-[#062B19]'
                              : 'bg-[#F8FAF8] text-[#1A3828] border-[#D8E2DC] hover:border-[#0D6A3B]'
                          }`}
                        >
                          {row.className}
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeFee && (
                  <div className="space-y-4">
                    <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="p-4 rounded-xl bg-[#F8FAF8] border border-[#E2EAE4]">
                        <dt className="text-xs text-[#5C7367]">{isHi ? 'वार्षिक शिक्षण' : 'Annual Tuition'}</dt>
                        <dd className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#0A2417] mt-1">
                          {formatINR(activeFee.tuitionAnnual)}
                        </dd>
                      </div>
                      <div className="p-4 rounded-xl bg-[#F8FAF8] border border-[#E2EAE4]">
                        <dt className="text-xs text-[#5C7367]">{isHi ? 'प्रवेश (एक बार)' : 'Admission Fee'}</dt>
                        <dd className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#0A2417] mt-1">
                          {formatINR(activeFee.admissionFee)}
                        </dd>
                      </div>
                      <div className="p-4 rounded-xl bg-[#F8FAF8] border border-[#E2EAE4]">
                        <dt className="text-xs text-[#5C7367]">{isHi ? 'परीक्षा शुल्क' : 'Exam Fee'}</dt>
                        <dd className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#0A2417] mt-1">
                          {formatINR(activeFee.examFee)}
                        </dd>
                      </div>
                      <div className="p-4 rounded-xl bg-[#E6F4EC] border border-[#BBDDC8]">
                        <dt className="text-xs font-semibold text-[#0D6A3B]">
                          {isHi ? 'शिक्षण + परीक्षा' : 'Tuition + Exam (Annual)'}
                        </dt>
                        <dd className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#09522D] mt-1">
                          {formatINR(activeFee.tuitionAnnual + activeFee.examFee)}
                        </dd>
                      </div>
                    </dl>

                    <div className="space-y-2 pt-1">
                      <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#E9F0EB]">
                        <div
                          className="h-full bg-[#062B19] transition-all duration-300"
                          style={{ width: `${tuitionPct}%` }}
                        />
                        <div
                          className="h-full bg-[#0D6A3B] transition-all duration-300"
                          style={{ width: `${examPct}%` }}
                        />
                        <div
                          className="h-full bg-[#E4BE54] transition-all duration-300"
                          style={{ width: `${transportPct}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11.5px] font-mono-tabular text-[#3E5649]">
                        <span>
                          {isHi ? 'शिक्षण' : 'Tuition'} {tuitionPct}%
                        </span>
                        <span className="text-[#0D6A3B]">
                          {isHi ? 'परीक्षा' : 'Exam'} {examPct}%
                        </span>
                        <span className="text-[#8E6C18]">
                          {isHi ? 'परिवहन (वैकल्पिक)' : 'Transport (opt.)'} {transportPct}% ({formatINR(activeFee.transportAnnual)})
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <AnimatePresence>
                  {showFeeTable && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: SNAP_EASE }}
                      className="overflow-hidden pt-2"
                    >
                      <div className="overflow-x-auto border border-[#D8E2DC] rounded-xl">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="bg-[#F3F7F4] border-b border-[#D8E2DC] text-xs font-semibold text-[#3E5649]">
                              <th className="py-3 px-4">{isHi ? 'कक्षा' : 'Class'}</th>
                              <th className="py-3 px-4 text-right">{isHi ? 'शिक्षण' : 'Tuition'}</th>
                              <th className="py-3 px-4 text-right">{isHi ? 'प्रवेश' : 'Admission'}</th>
                              <th className="py-3 px-4 text-right">{isHi ? 'परीक्षा' : 'Exam'}</th>
                              <th className="py-3 px-4 text-right">{isHi ? 'परिवहन' : 'Transport'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E9F0EB]">
                            {sortedFeeStructures.map((row) => (
                              <tr key={row.className} className="hover:bg-[#F8FAF8] transition-colors">
                                <td className="py-2.5 px-4 font-semibold text-[#0A2417] whitespace-nowrap">
                                  {row.className}
                                </td>
                                <td className="py-2.5 px-4 text-right font-mono-tabular text-[#1A3828] whitespace-nowrap">
                                  {formatINR(row.tuitionAnnual)}
                                </td>
                                <td className="py-2.5 px-4 text-right font-mono-tabular text-[#1A3828] whitespace-nowrap">
                                  {formatINR(row.admissionFee)}
                                </td>
                                <td className="py-2.5 px-4 text-right font-mono-tabular text-[#1A3828] whitespace-nowrap">
                                  {formatINR(row.examFee)}
                                </td>
                                <td className="py-2.5 px-4 text-right font-mono-tabular font-semibold text-[#0D6A3B] whitespace-nowrap">
                                  {formatINR(row.transportAnnual)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </section>

          {/* =====================================================
              2. SPORTS & TRACK — White-to-Deep-Emerald Diagonal Split
              ===================================================== */}
          <section id="sports" className="scroll-mt-[76px] relative bg-white overflow-hidden py-16 sm:py-24">
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-[56%] bg-gradient-to-br from-[#0D6A3B] via-[#062B19] to-[#041E11] cim-sports-diag"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 right-[54%] w-3 bg-[#E4BE54]/85 rotate-[6deg] scale-y-125 opacity-70"
            />

            <motion.div
              {...REVEAL_PROPS}
              className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center"
            >
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-2.5">
                  <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#0D6A3B] uppercase">
                    {isHi ? '02 · खेल एवं एथलेटिक्स' : '02 · Athletics & Turf'}
                  </p>
                  <h2 className="font-tech-display text-[32px] sm:text-[42px] font-extrabold tracking-[-0.025em] leading-[1.04] text-[#0A2417] uppercase">
                    {isHi ? (
                      <>
                        खेल एवं ट्रैक:
                        <span className="block text-[#0D6A3B] normal-case font-bold mt-1">
                          विजेताओं का निर्माण
                        </span>
                      </>
                    ) : (
                      <>
                        Sports &amp; Track:
                        <span className="block text-[#0D6A3B] normal-case font-bold mt-1">
                          Building Champions
                        </span>
                      </>
                    )}
                  </h2>
                  <p className="font-dm text-sm sm:text-[15px] text-[#3E5649] max-w-[42ch] leading-relaxed">
                    {isHi
                      ? 'एथलेटिक्स ट्रैक, फुटबॉल टर्फ एवं बास्केटबॉल कोर्ट पर दैनिक खेल प्रशिक्षण और टीम भावना।'
                      : 'Daily track conditioning, football turf matches & basketball court coaching across our open campus grounds.'}
                  </p>
                </div>

                {/* Real Verified School Facility Numbers Only */}
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="p-4 rounded-xl bg-[#F3F7F4] border border-[#D8E2DC]">
                    <p className="font-tech-display text-2xl sm:text-3xl font-extrabold text-[#062B19] leading-none tabular-nums">
                      {campusFacts.campusAreaSqm.toLocaleString()}
                      <span className="text-sm font-semibold text-[#0D6A3B] ml-1">m²</span>
                    </p>
                    <p className="font-dm text-xs text-[#3E5649] mt-1.5">
                      {isHi ? 'कुल परिसर क्षेत्र' : 'Campus Grounds'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F3F7F4] border border-[#D8E2DC]">
                    <p className="font-tech-display text-2xl sm:text-3xl font-extrabold text-[#062B19] leading-none tabular-nums">
                      2
                    </p>
                    <p className="font-dm text-xs text-[#3E5649] mt-1.5">
                      {isHi ? 'बाहरी कोर्ट व टर्फ' : 'Outdoor Courts & Turf'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openVideoTour('football')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold rounded-lg text-white bg-[#0D6A3B] hover:bg-[#09522D] shadow-[0_12px_28px_-12px_rgba(6,43,25,0.4)] transition-colors min-h-[46px]"
                >
                  <span>{isHi ? 'खेल वीडियो देखें' : 'Explore Sports Programs'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Dynamic 3-Panel Slanted Sports Collage */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                <button
                  type="button"
                  onClick={() => openLightbox(0)}
                  className="group relative sm:col-span-7 aspect-[4/3] sm:aspect-auto sm:min-h-[360px] p-[2.5px] bg-gradient-to-br from-[#E4BE54] via-[#22A85A] to-[#0D6A3B] rounded-2xl overflow-hidden text-left shadow-xl"
                >
                  <div className="relative w-full h-full rounded-[13px] overflow-hidden bg-[#041E11]">
                    <ResilientImage
                      src={sportsCourtyardImg}
                      alt={isHi ? 'एथलेटिक्स ट्रैक व खेल प्रांगण' : 'Open-air athletics track and multi-sport courtyard'}
                      fallbackTitle="Athletics Track"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#041E11]/95 via-[#062B19]/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                      <div>
                        <p className="font-mono-tabular text-[11px] text-[#E4BE54]">
                          {isHi ? 'ट्रैक व दौड़' : 'Track & Field'}
                        </p>
                        <p className="font-tech-display text-lg font-bold">
                          {isHi ? 'एथलेटिक्स प्रांगण' : 'Athletics Meet'}
                        </p>
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-white/85 group-hover:text-[#E4BE54] transition-colors shrink-0" />
                    </div>
                  </div>
                </button>

                <div className="sm:col-span-5 flex flex-col gap-4">
                  <div className="group relative flex-1 min-h-[172px] p-[2px] bg-gradient-to-br from-[#22C55E] to-[#E4BE54] rounded-2xl overflow-hidden shadow-xl">
                    <div className="relative w-full h-full rounded-[13px] overflow-hidden bg-[#041E11]">
                      <ActivitySegmentVideo
                        startTime={10.5}
                        endTime={12.6}
                        posterSrc={footballPosterImg}
                        paused={!mosaicFootballPlaying}
                        loadVideo={mosaicFootballPlaying}
                        ariaLabel={isHi ? 'फुटबॉल अभ्यास वीडियो' : 'Football turf practice clip'}
                        className="w-full h-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#041E11]/95 to-transparent" />
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                        <div>
                          <p className="font-mono-tabular text-[10.5px] text-[#E4BE54]">
                            {isHi ? 'वीडियो क्लिप' : 'Motion Clip'}
                          </p>
                          <p className="font-tech-display text-[15px] font-bold">
                            {isHi ? 'फुटबॉल टर्फ' : 'Football Turf'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setMosaicFootballPlaying((p) => !p)}
                          aria-label={mosaicFootballPlaying ? 'Pause football clip' : 'Play football clip'}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#041E11]/85 hover:bg-[#0D6A3B] border border-white/25 text-white shrink-0 transition-colors"
                        >
                          {mosaicFootballPlaying ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 ml-0.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openVideoTour('basketball')}
                    className="group relative flex-1 min-h-[172px] p-[2px] bg-gradient-to-br from-[#E4BE54] to-[#22C55E] rounded-2xl overflow-hidden text-left shadow-xl"
                  >
                    <div className="relative w-full h-full rounded-[13px] overflow-hidden bg-[#041E11]">
                      <ResilientImage
                        src={basketballPosterImg}
                        alt={isHi ? 'बास्केटबॉल कोर्ट पर विद्यार्थी' : 'Students playing on the basketball court'}
                        fallbackTitle="Basketball Court"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#041E11]/95 to-transparent" />
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between text-white">
                        <div>
                          <p className="font-mono-tabular text-[10.5px] text-[#E4BE54]">
                            {isHi ? 'कोर्ट अभ्यास' : 'Court Play'}
                          </p>
                          <p className="font-tech-display text-[15px] font-bold">
                            {isHi ? 'बास्केटबॉल' : 'Basketball Court'}
                          </p>
                        </div>
                        <Play className="w-4 h-4 text-[#E4BE54] shrink-0" />
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          </section>

          {/* =====================================================
              3. KATHAK, ARTS & AESTHETIKA E-MAGAZINE — Warm Cream-Gold
              ===================================================== */}
          <section
            id="arts"
            className="scroll-mt-[76px] relative bg-gradient-to-br from-[#FBF7EC] via-[#F7F5EE] to-[#EEF5F0] border-y border-[#E4DEC9] py-16 sm:py-24 overflow-hidden"
          >
            <motion.div
              {...REVEAL_PROPS}
              className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
            >
              <div className="lg:col-span-6 space-y-6">
                <div className="relative">
                  <div className="grid grid-cols-12 gap-3.5 items-end">
                    <div className="col-span-7 aspect-[4/3] rounded-2xl overflow-hidden border-[3px] border-white shadow-[0_20px_48px_-24px_rgba(6,43,25,0.3)]">
                      <ResilientImage
                        src={artsStudioImg}
                        alt={isHi ? 'कथक नृत्य एवं चित्रकला स्टूडियो' : 'Kathak dance and easel painting studio'}
                        fallbackTitle="Kathak & Painting Studio"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="col-span-5 flex flex-col gap-3.5">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden border-[3px] border-white shadow-md">
                        <ResilientImage
                          src={readingAtriumImg}
                          alt={isHi ? 'आधुनिक पुस्तकालय एट्रियम' : 'Sunlit reading atrium and student press'}
                          fallbackTitle="Reading Atrium"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden border-[3px] border-white shadow-md">
                        <ResilientImage
                          src={innovationStudioImg}
                          alt={isHi ? 'नवाचार एवं रचनात्मक स्टूडियो' : 'Collaborative innovation and media studio'}
                          fallbackTitle="Innovation Studio"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#0D6A3B] uppercase">
                    {isHi ? '03 · संस्कृति एवं साहित्य' : '03 · Performing Arts & Press'}
                  </p>
                  <h2 className="font-tech-display text-[28px] sm:text-[36px] font-extrabold tracking-[-0.025em] leading-[1.08] text-[#062B19] uppercase">
                    {isHi ? 'कथक, कला एवं एस्थेटिका ई-पत्रिका' : 'Kathak, Arts & Aesthetika E-Magazine'}
                  </h2>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col md:flex-row items-center gap-7 lg:gap-8">
                <div className="space-y-4 text-center md:text-left max-w-xs">
                  <p className="font-dm text-sm font-medium text-[#0D6A3B]">
                    {isHi ? 'कथक · नृत्य · चित्रकला · संगीत' : 'Kathak · Dance · Painting · Music'}
                  </p>
                  <div className="space-y-1">
                    <h3 className="font-tech-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0A2417] leading-none">
                      AESTHETIKA
                    </h3>
                    <p className="font-dm text-lg text-[#3E5649]">
                      {isHi ? 'ई-पत्रिका · अंक 10 व 9' : 'e-Magazine · Vol. 10 & Vol. 9'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                    <a
                      href="https://www.stxavierskorba.com/aesthetika/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg text-white bg-[#0D6A3B] hover:bg-[#09522D] transition-colors whitespace-nowrap min-h-[44px]"
                    >
                      <span>{isHi ? 'AESTHETIKA पढ़ें' : 'Read AESTHETIKA'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="https://www.stxavierskorba.com/aesthetika-vol-9/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold rounded-lg text-[#062B19] bg-white hover:bg-[#F3F7F4] border border-[#D2DDD6] transition-colors whitespace-nowrap min-h-[44px]"
                    >
                      <span>{isHi ? 'अंक 9' : 'Vol. 9'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Layered CSS/HTML Tablet & Magazine Cover */}
                <div className="relative w-full max-w-[260px] mx-auto shrink-0 pt-2 pb-4">
                  <div className="relative w-[220px] ml-auto rounded-[20px] bg-[#0B1712] p-2.5 shadow-[0_26px_55px_-22px_rgba(6,43,25,0.48)] border border-[#1E3B2C]">
                    <div className="relative aspect-[3/4] rounded-[12px] overflow-hidden bg-[#062B19] text-white flex flex-col justify-between p-4">
                      <img
                        src={readingAtriumImg}
                        alt="Aesthetika digital edition backdrop"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover opacity-50"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#041E11] via-[#062B19]/60 to-[#062B19]/50" />
                      <div className="relative z-10 text-center">
                        <p className="font-mono-tabular text-[9px] tracking-[0.22em] text-[#E4BE54] uppercase">
                          SXPS Korba
                        </p>
                        <p className="font-tech-display text-[22px] font-extrabold tracking-tight leading-none mt-1">
                          AESTHETIKA
                        </p>
                        <p className="font-dm text-[10px] text-emerald-100/90 mt-0.5">e-Magazine</p>
                      </div>
                      <div className="relative z-10 text-center pt-2 border-t border-white/20">
                        <p className="font-mono-tabular text-[10px] font-semibold text-[#E4BE54]">
                          {isHi ? 'अंक 10 लाइव' : 'VOL. 10 LIVE'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 w-[132px] aspect-[3/4] rounded-lg overflow-hidden bg-[#0D6A3B] border-2 border-white shadow-[0_18px_36px_-14px_rgba(4,30,17,0.55)] -rotate-3">
                    <img
                      src={artsStudioImg}
                      alt="Aesthetika Vol 9 cover preview"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041E11]/95 via-[#062B19]/45 to-transparent" />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                      <p className="font-tech-display text-xs font-bold leading-none">AESTHETIKA</p>
                      <p className="font-mono-tabular text-[9px] text-[#E4BE54] mt-0.5">Vol. 9 Archive</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* =====================================================
              4. ADMISSIONS OPEN — Deep Forest Band + 4-Step Roadmap
              ===================================================== */}
          <section
            id="admissions"
            className="scroll-mt-[76px] relative bg-[#062B19] text-white overflow-hidden py-16 sm:py-22"
          >
            <img
              src={heritageCampusImg}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-18"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041E11]/95 via-[#062B19]/90 to-[#041E11]/92"
            />

            <motion.div
              {...REVEAL_PROPS}
              className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
            >
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#E4BE54] uppercase">
                  {isHi ? '04 · प्रवेश सत्र' : '04 · Enrolment Desk'}
                </p>
                <div className="space-y-1.5">
                  <h2 className="font-tech-display text-[38px] sm:text-[50px] font-extrabold tracking-[-0.03em] leading-[0.98] text-white uppercase">
                    {isHi ? 'प्रवेश प्रारंभ' : 'Admissions Open'}
                  </h2>
                  <p className="font-tech-display text-xl sm:text-2xl font-bold text-[#E4BE54]">
                    {isHi ? `शैक्षणिक सत्र ${session}` : `Academic Year ${session}`}
                  </p>
                  <p className="font-dm text-sm sm:text-base text-emerald-100/90 pt-1">
                    {isHi ? 'नर्सरी से कक्षा IX एवं XI' : 'Nursery to IX & XI'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#admissions-form"
                    onClick={(e) => handleNavClick(e, '#admissions-form')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg text-white bg-[#0D6A3B] hover:bg-[#108249] border border-[#18A058]/60 transition-colors min-h-[46px]"
                  >
                    <span>{isHi ? 'ऑनलाइन आवेदन' : 'Apply Online'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#fee-estimator"
                    onClick={(e) => handleNavClick(e, '#fee-estimator')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg text-white bg-white/10 hover:bg-white/18 border border-white/25 transition-colors min-h-[46px]"
                  >
                    <span>{isHi ? 'शुल्क देखें' : 'Compare Fees'}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <ol className="relative space-y-4">
                  {(
                    [
                      {
                        step: '1',
                        title: isHi ? 'ऑनलाइन पंजीयन' : 'Online Inquiry',
                        desc: isHi
                          ? 'नीचे दिया गया प्रवेश फ़ॉर्म भरें एवं जन्मतिथि दर्ज करें।'
                          : 'Submit student & guardian details with DOB below.',
                      },
                      {
                        step: '2',
                        title: isHi ? 'परिसर भ्रमण' : 'Campus Visit',
                        desc: isHi
                          ? 'आई.टी.आई. रामपुर परिसर, लैब एवं खेल मैदान का अवलोकन।'
                          : 'Tour labs, studios & grounds at I.T.I. Rampur.',
                      },
                      {
                        step: '3',
                        title: isHi ? 'संवाद एवं मूल्यांकन' : 'Interaction',
                        desc: isHi
                          ? 'प्राचार्या एवं संकाय प्रमुख के साथ छात्र-अभिभावक भेंट।'
                          : 'Friendly student-parent conversation with faculty.',
                      },
                      {
                        step: '4',
                        title: isHi ? 'अंतिम प्रवेश' : 'Final Enrollment',
                        desc: isHi
                          ? 'दस्तावेज़ सत्यापन, शुल्क रसीद एवं पोर्टल सक्रियण।'
                          : 'Document check, fee confirmation & Parent Portal access.',
                      },
                    ] as const
                  ).map((item, idx) => (
                    <li
                      key={item.step}
                      className="relative flex items-center gap-4 p-4 sm:p-4.5 rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-xs"
                    >
                      <div className="relative shrink-0">
                        <span className="w-11 h-11 rounded-full bg-[#0D6A3B] border-2 border-[#E4BE54] text-white font-tech-display text-lg font-extrabold flex items-center justify-center">
                          {item.step}
                        </span>
                        {idx < 3 && (
                          <span
                            aria-hidden="true"
                            className="hidden sm:block absolute left-1/2 top-full w-px h-4 bg-[#E4BE54]/45 -translate-x-1/2"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-tech-display text-base sm:text-lg font-bold text-white leading-snug">
                          {item.title}
                        </p>
                        <p className="font-dm text-xs sm:text-[13px] text-emerald-100/80 mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </motion.div>
          </section>

          {/* Live Inquiry Form (Mandatory DOB + DPDP Consent) & Parent/Student Portal Cards */}
          <div id="admissions-form" className="scroll-mt-[76px]">
            <LandingAdmissionsAndPortals
              store={store}
              isHi={isHi}
              onEnterWorkspace={onEnterWorkspace}
              variantTone="motion"
              kickerOverride={formatVariantCopy(
                pickVariantText(spec.admissionsSection.kickerEn, spec.admissionsSection.kickerHi, language),
                session
              )}
              titleOverride={pickVariantText(
                spec.admissionsSection.titleEn,
                spec.admissionsSection.titleHi,
                language
              )}
              subtitleOverride={pickVariantText(
                spec.admissionsSection.subtitleEn,
                spec.admissionsSection.subtitleHi,
                language
              )}
            />
          </div>

          {/* =====================================================
              5. CAMPUS LIFE — I.T.I. Rampur, Korba Collage,
                 Interactive School OS Preview, Leadership & Calendar
              ===================================================== */}
          <section id="campus-life" className="scroll-mt-[76px] bg-white border-t border-[#D8E2DC] py-16 sm:py-22">
            <motion.div {...REVEAL_PROPS} className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-4 space-y-4">
                  <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#0D6A3B] uppercase">
                    {isHi ? '05 · परिसर जीवन' : '05 · Campus Life'}
                  </p>
                  <h2 className="font-tech-display text-[30px] sm:text-[40px] font-extrabold tracking-[-0.025em] leading-[1.06] text-[#0A2417]">
                    {isHi ? 'परिसर जीवन:' : 'Campus Life:'}
                    <span className="block text-[#0D6A3B] font-bold text-[22px] sm:text-[26px] mt-1">
                      {isHi ? 'आई.टी.आई. रामपुर, कोरबा' : 'At I.T.I. Rampur, Korba'}
                    </span>
                  </h2>
                  <p className="font-dm text-sm text-[#3E5649] leading-relaxed">
                    {isHi
                      ? `${campusFacts.classroomsCount} कक्षाएँ, ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय एवं हरा-भरा खुला खेल प्रांगण।`
                      : `${campusFacts.classroomsCount} sunlit classrooms, a ${campusFacts.libraryAreaSqm} m² reading atrium & open green courts built for daily movement.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => openLightbox(0)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border border-[#D2DDD6] text-[#0A2417] hover:bg-[#F3F7F4] transition-colors min-h-[42px]"
                  >
                    <Images className="w-4 h-4 text-[#0D6A3B]" />
                    <span>{isHi ? 'पूरी गैलरी देखें' : 'Open Campus Gallery'}</span>
                  </button>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <button
                    type="button"
                    onClick={() => openLightbox(0)}
                    className="group relative sm:col-span-6 aspect-[4/3] sm:aspect-auto sm:min-h-[270px] rounded-2xl overflow-hidden border border-[#D8E2DC] text-left"
                  >
                    <ResilientImage
                      src={heritageCampusImg}
                      alt={isHi ? 'मुख्य विद्यालय भवन' : "St. Xavier's campus courtyard and facade"}
                      fallbackTitle="Campus Facade"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => openLightbox(1)}
                    className="group relative sm:col-span-3 aspect-[4/3] sm:aspect-auto sm:min-h-[270px] rounded-2xl overflow-hidden border border-[#D8E2DC] text-left"
                  >
                    <ResilientImage
                      src={readingAtriumImg}
                      alt={isHi ? 'पुस्तकालय एट्रियम' : 'Double-height library reading atrium'}
                      fallbackTitle="Reading Atrium"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => openLightbox(2)}
                    className="group relative sm:col-span-3 aspect-[4/3] sm:aspect-auto sm:min-h-[270px] rounded-2xl overflow-hidden border border-[#D8E2DC] text-left"
                  >
                    <ResilientImage
                      src={sportsCourtyardImg}
                      alt={isHi ? 'बाहरी खेल प्रांगण' : 'Open-air sports courtyard and courts'}
                      fallbackTitle="Sports Courtyard"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                </div>
              </div>

              {/* Interactive School OS / Parent Portal Preview */}
              <div
                id="portal-preview"
                className="scroll-mt-[84px] pt-10 border-t border-[#E2EAE4] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <div className="lg:col-span-4 space-y-4">
                  <p className="font-mono-tabular text-xs font-semibold text-[#0D6A3B] uppercase">
                    {isHi ? 'डिजिटल स्कूल ओएस' : 'School OS Preview'}
                  </p>
                  <h3 className="font-tech-display text-[26px] sm:text-[34px] font-bold tracking-[-0.025em] leading-[1.08] text-[#0A2417]">
                    {isHi ? 'एक ऐप। सब कुछ लाइव।' : 'One app. Always live.'}
                  </h3>
                  <ul className="space-y-2.5 text-sm font-medium text-[#1A3828]">
                    <li className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-[#E6F4EC] text-[#0D6A3B] flex items-center justify-center shrink-0">
                        <Smartphone className="w-4 h-4" />
                      </span>
                      <span>Google · Phone · Student ID</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-[#E6F4EC] text-[#0D6A3B] flex items-center justify-center shrink-0">
                        <Globe className="w-4 h-4" />
                      </span>
                      <span>{isHi ? 'अंग्रेज़ी एवं हिन्दी' : 'English & Hindi'}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-[#E6F4EC] text-[#0D6A3B] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </span>
                      <span>{isHi ? 'SMS व मुद्रित सुविधा' : 'SMS & Print fallback'}</span>
                    </li>
                  </ul>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('parent_portal')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg text-white bg-[#062B19] hover:bg-[#0D6A3B] transition-colors min-h-[44px]"
                  >
                    <span>{isHi ? 'पोर्टल खोलें' : 'Launch Portal'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="lg:col-span-8 bg-white border border-[#D8E2DC] rounded-2xl shadow-[0_20px_50px_-28px_rgba(6,43,25,0.18)] overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#F3F7F4] border-b border-[#D8E2DC] flex flex-wrap items-center justify-between gap-3">
                    <span className="font-tech-display text-sm font-bold text-[#0A2417]">
                      {isHi ? 'अभिभावक पोर्टल · सैंपल' : 'Parent Portal · Sample'}
                    </span>

                    <div className="inline-flex p-0.5 bg-[#DCE5DF] rounded-lg" role="tablist">
                      {(
                        [
                          { id: 'attendance' as const, label: isHi ? 'उपस्थिति' : 'Attendance' },
                          { id: 'fees' as const, label: isHi ? 'शुल्क' : 'Fees' },
                          { id: 'circulars' as const, label: isHi ? 'परिपत्र' : 'Circulars' },
                        ] as const
                      ).map((t) => {
                        const active = portalPreviewTab === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setPortalPreviewTab(t.id)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap min-h-[30px] ${
                              active ? 'bg-white text-[#0A2417] shadow-xs' : 'text-[#3E5649] hover:text-[#0A2417]'
                            }`}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-6 min-h-[240px] flex flex-col justify-between gap-4">
                    <AnimatePresence mode="wait">
                      {portalPreviewTab === 'attendance' && (
                        <motion.div
                          key="att"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: SNAP_EASE }}
                          className="space-y-3.5"
                        >
                          <div className="flex flex-wrap items-end justify-between gap-3">
                            <p className="font-tech-display text-xl font-bold text-[#0A2417]">
                              {isHi ? 'आदित्य वर्मा · IX-A' : 'Aaditya Verma · IX-A'}
                            </p>
                            <p className="font-mono-tabular text-3xl font-bold text-[#0D6A3B] leading-none">
                              94.2%
                            </p>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#E9F0EB] overflow-hidden">
                            <div className="h-full bg-[#0D6A3B] rounded-full" style={{ width: '94.2%' }} />
                          </div>
                          <div className="grid grid-cols-7 gap-1.5">
                            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                              <div key={`${d}-${i}`} className="text-center text-[10px] font-medium text-[#5C7367]">
                                {d}
                              </div>
                            ))}
                            {[
                              'P', 'P', 'P', 'P', 'P', 'H', 'O',
                              'P', 'P', 'A', 'P', 'P', 'P', 'O',
                              'P', 'P', 'P', 'P', 'P', 'P', 'O',
                            ].map((status, idx) => (
                              <div
                                key={idx}
                                className={`h-8 rounded-md flex items-center justify-center font-mono-tabular text-xs font-semibold ${
                                  status === 'P'
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                                    : status === 'A'
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                                      : status === 'H'
                                        ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                                        : 'bg-[#F3F7F4] text-[#5C7367]'
                                }`}
                              >
                                {status === 'O' ? '—' : status}
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {portalPreviewTab === 'fees' && (
                        <motion.div
                          key="fee"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: SNAP_EASE }}
                          className="space-y-3.5"
                        >
                          <div className="flex items-center gap-3 pb-3 border-b border-[#E9F0EB]">
                            <Receipt className="w-5 h-5 text-[#0D6A3B]" />
                            <p className="font-mono-tabular text-sm font-bold text-[#0A2417]">
                              #SXPS-2026-0142
                            </p>
                          </div>
                          <div className="space-y-2.5 text-sm">
                            <div className="flex justify-between">
                              <span className="text-[#3E5649]">{isHi ? 'मासिक शिक्षण' : 'Monthly Tuition'}</span>
                              <span className="font-mono-tabular font-semibold text-[#0A2417]">
                                {formatINR(Math.round((activeFee?.tuitionAnnual ?? 24000) / 12))}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#3E5649]">{isHi ? 'परीक्षा शुल्क' : 'Exam Fee'}</span>
                              <span className="font-mono-tabular font-semibold text-[#0A2417]">
                                {formatINR(activeFee?.examFee ?? 1200)}
                              </span>
                            </div>
                            <div className="flex justify-between pt-3 border-t border-[#D8E2DC] font-bold">
                              <span className="text-[#0D6A3B]">{isHi ? 'भुगतान पूर्ण' : 'Paid'}</span>
                              <span className="font-mono-tabular text-xl text-[#0D6A3B]">
                                {formatINR(
                                  Math.round((activeFee?.tuitionAnnual ?? 24000) / 12) +
                                    (activeFee?.examFee ?? 1200)
                                )}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {portalPreviewTab === 'circulars' && (
                        <motion.div
                          key="circ"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: SNAP_EASE }}
                          className="space-y-2.5"
                        >
                          {state.notices.slice(0, 3).map((notice) => (
                            <div
                              key={notice.id}
                              className="p-3.5 rounded-xl bg-[#F8FAF8] border border-[#E2EAE4] flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <Bell className="w-4 h-4 text-[#0D6A3B] shrink-0" />
                                <p className="font-dm text-sm font-semibold text-[#0A2417] truncate">
                                  {isHi ? notice.titleHi : notice.titleEn}
                                </p>
                              </div>
                              <span className="font-mono-tabular text-[11px] text-[#5C7367] shrink-0">
                                {notice.publishedAt.slice(0, 10)}
                              </span>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="pt-3 border-t border-[#E9F0EB] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C7367]">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#5C7367]" />
                        <span>{isHi ? 'सैंपल UI' : 'Sample preview'}</span>
                      </span>
                      <span className="font-mono-tabular">P = Present · A = Absent · H = Holiday</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Leadership Monograms (#about) & Date-Badge Calendar (#events) */}
              <div
                id="about"
                className="scroll-mt-[84px] pt-10 border-t border-[#E2EAE4] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
              >
                <div className="lg:col-span-6 space-y-5">
                  <div>
                    <p className="font-mono-tabular text-xs font-semibold text-[#0D6A3B] uppercase">
                      {isHi ? 'नेतृत्व' : 'Governance'}
                    </p>
                    <h3 className="font-tech-display text-[26px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.08] text-[#0A2417] mt-1">
                      {pickVariantText(spec.aboutSection.titleEn, spec.aboutSection.titleHi, language)}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {leaders.map((leader) => (
                      <div
                        key={leader.name}
                        className="p-4 rounded-xl bg-[#F8FAF8] border border-[#E2EAE4] flex items-center gap-3.5"
                      >
                        <div className="w-11 h-11 rounded-lg bg-[#062B19] text-[#E4BE54] font-tech-display text-sm font-bold flex items-center justify-center shrink-0">
                          {getInitials(leader.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-tech-display text-[15px] font-bold text-[#0A2417] truncate">
                            {leader.name}
                          </p>
                          <p className="font-mono-tabular text-[11px] text-[#0D6A3B] truncate">
                            {isHi ? leader.roleHi : leader.roleEn}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-5 rounded-xl bg-[#062B19] text-white flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono-tabular text-[10.5px] text-[#E4BE54]">
                        {isHi ? 'संस्थापिका स्मृति' : 'In Remembrance · Founder'}
                      </p>
                      <p className="font-tech-display text-xl font-bold text-white mt-0.5">Smt. Babli Jha</p>
                    </div>
                    <span className="font-mono-tabular text-xs text-emerald-100/75">
                      1997 · {campusFacts.foundedYear}–2030
                    </span>
                  </div>
                </div>

                <div id="events" className="lg:col-span-6 scroll-mt-[84px] space-y-5">
                  <div>
                    <p className="font-mono-tabular text-xs font-semibold text-[#0D6A3B] uppercase">
                      {isHi ? 'कैलेंडर व परिपत्र' : 'Calendar & Notices'}
                    </p>
                    <h3 className="font-tech-display text-[26px] sm:text-[32px] font-bold text-[#0A2417] mt-1 tracking-[-0.025em] leading-[1.08]">
                      {isHi ? 'आगामी कार्यक्रम' : 'Upcoming Events'}
                    </h3>
                  </div>

                  <ul className="space-y-2.5">
                    {upcomingEvents.map((ev) => {
                      const badge = splitDateBadge(isHi ? ev.dateHi : ev.dateEn);
                      return (
                        <li
                          key={ev.titleEn}
                          className="p-3.5 rounded-xl bg-[#F8FAF8] border border-[#E2EAE4] flex items-center gap-4"
                        >
                          <div className="w-13 h-13 rounded-lg bg-white border border-[#D8E2DC] flex flex-col items-center justify-center shrink-0">
                            <span className="font-mono-tabular text-base font-bold text-[#0A2417] leading-none">
                              {badge.day}
                            </span>
                            <span className="font-mono-tabular text-[10px] font-semibold text-[#0D6A3B] uppercase mt-0.5">
                              {badge.month}
                            </span>
                          </div>
                          <p className="font-tech-display text-[15px] font-bold text-[#0A2417] leading-snug">
                            {isHi ? ev.titleHi : ev.titleEn}
                          </p>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="pt-1 space-y-2">
                    {state.notices.slice(0, 2).map((notice) => (
                      <div
                        key={notice.id}
                        className="px-4 py-3 rounded-xl bg-white border border-[#D8E2DC] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-dm text-sm font-semibold text-[#0A2417] truncate">
                            {isHi ? notice.titleHi : notice.titleEn}
                          </p>
                          <p className="font-mono-tabular text-[11px] text-[#5C7367]">
                            {notice.publishedAt.slice(0, 10)} · {formatCircularAudience(notice.audience, language)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onPrint({ type: 'notice', notice })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8E2DC] text-xs font-semibold text-[#0D6A3B] hover:bg-[#E6F4EC] transition-colors whitespace-nowrap shrink-0 min-h-[34px]"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>{isHi ? 'प्रिंट' : 'Print'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </section>
        </main>

        {/* Quiet 4-Column Deep Forest Footer */}
        <footer id="contact" className="bg-[#062B19] text-emerald-100/85 border-t border-[#145334]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-9 pb-10 border-b border-white/10">
              <div className="md:col-span-4 space-y-4">
                <div className="flex items-center gap-3">
                  <XavierShieldCrest className="w-9 h-10 shrink-0" />
                  <div>
                    <p className="font-tech-display text-lg font-bold text-white leading-tight">
                      {isHi ? 'सेंट जेवियर्स पब्लिक स्कूल' : "St. Xavier's Public School"}
                    </p>
                    <p className="font-mono-tabular text-[10.5px] text-[#E4BE54] tracking-wider uppercase">
                      I.T.I. Rampur, Korba
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs sm:text-[13px] text-emerald-100/85">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#E4BE54] shrink-0 mt-0.5" />
                    <span>{isHi ? state.config.locationHi : state.config.location}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <UserCheck className="w-4 h-4 text-[#E4BE54] shrink-0" />
                    <span>{isHi ? `प्राचार्या: ${cleanPrincipalName}` : `Principal: ${cleanPrincipalName}`}</span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular">
                    <Phone className="w-4 h-4 text-[#E4BE54] shrink-0" />
                    <a href={telHref} className="hover:text-white underline underline-offset-4">
                      {cleanPhoneDisplay.trim().startsWith('+') ? cleanPhoneDisplay : `+91 ${cleanPhoneDisplay}`}
                    </a>
                    <span className="text-emerald-200/40">·</span>
                    <a href="tel:+919039069415" className="hover:text-white underline underline-offset-4">
                      +91 90390 69415
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#E4BE54] shrink-0" />
                    <a href={mailHref} className="hover:text-white underline underline-offset-4">
                      {state.config.email || 'info@stxavierskorba.com'}
                    </a>
                  </p>
                </div>
              </div>

              <div className="md:col-span-2 space-y-3">
                <p className="font-mono-tabular text-[11px] font-medium text-[#E4BE54] uppercase">
                  {isHi ? 'त्वरित लिंक' : 'Quick Links'}
                </p>
                <ul className="space-y-2 text-sm">
                  {footerNavLinks.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={(e) => handleNavClick(e, link.href)}
                        className="text-emerald-100/80 hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-2 space-y-3">
                <p className="font-mono-tabular text-[11px] font-medium text-[#E4BE54] uppercase">
                  {isHi ? 'संसाधन' : 'Resources'}
                </p>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a
                      href="https://www.stxavierskorba.com/aesthetika/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-100/80 hover:text-white transition-colors"
                    >
                      {isHi ? 'AESTHETIKA पत्रिका' : 'AESTHETIKA E-Magazine'}
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openLightbox(0)}
                      className="text-emerald-100/80 hover:text-white transition-colors"
                    >
                      {isHi ? 'गैलरी' : 'Gallery'}
                    </button>
                  </li>
                  <li>
                    <a
                      href="#admissions-form"
                      onClick={(e) => handleNavClick(e, '#admissions-form')}
                      className="text-emerald-100/80 hover:text-white transition-colors"
                    >
                      {isHi ? 'संपर्क' : 'Contact Desk'}
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace('parent_portal')}
                      className="text-[#E4BE54] hover:text-amber-200 font-semibold transition-colors"
                    >
                      {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4 space-y-3">
                <p className="font-mono-tabular text-[11px] font-medium text-[#E4BE54] uppercase">
                  {isHi ? 'अपडेट' : 'Campus Dispatch'}
                </p>
                <p className="font-dm text-xs text-emerald-100/75">
                  {isHi
                    ? 'प्रवेश तिथियाँ, परिपत्र एवं विद्यालय समाचार प्राप्त करें।'
                    : 'Receive admission dates, circulars & campus highlights.'}
                </p>

                {newsletterSubscribed ? (
                  <div className="flex items-center gap-2.5 p-3.5 rounded-lg bg-white/5 border border-white/15 text-xs text-emerald-100">
                    <CheckCircle2 className="w-4 h-4 text-[#E4BE54] shrink-0" />
                    <span>
                      {isHi ? `${newsletterSubscribed} जुड़ गया।` : `Subscribed: ${newsletterSubscribed}`}
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <label htmlFor="newsletter-email-motion" className="sr-only">
                        {isHi ? 'ईमेल पता' : 'Email address'}
                      </label>
                      <input
                        id="newsletter-email-motion"
                        type="email"
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder={isHi ? 'ईमेल पता' : 'Email address'}
                        className="flex-1 px-3.5 py-2.5 text-sm rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-emerald-100/50 focus:outline-none focus:border-[#E4BE54] min-h-[44px]"
                      />
                      <button
                        type="submit"
                        disabled={newsletterSaving}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg text-white bg-[#0D6A3B] hover:bg-[#108249] border border-[#18A058]/60 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isHi ? 'जुड़ें' : 'Subscribe'}</span>
                      </button>
                    </div>
                    {newsletterError && <p className="text-xs text-rose-300">{newsletterError}</p>}
                  </form>
                )}
              </div>
            </div>

            <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11.5px] text-emerald-100/65">
              <p>
                {isHi
                  ? 'डिज़ाइन डेमो · मैट्रिक्स कॉर्पोरेशन · सैंपल आँकड़े विद्यालय पुष्टि अधीन'
                  : "© 2026 St. Xavier's Public School, Korba · Design demo by Matrics Corporation (sample figures)."}
              </p>
              <p className="whitespace-nowrap shrink-0 font-mono-tabular">
                CBSE {campusFacts.cbseAffiliationNo} · {campusFacts.schoolCode}
              </p>
            </div>
          </div>
        </footer>

        {/* Interactive Campus Video Tour Modal (MP4 loads strictly on user click) */}
        <AnimatePresence>
          {tourOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label={isHi ? 'परिसर वीडियो टूर' : 'Campus Video Tour'}
              className="fixed inset-0 z-50 bg-[#041E11]/90 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setTourOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.22, ease: SNAP_EASE }}
                className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#062B19] border border-[#145334] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-3.5 flex items-center justify-between gap-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <XavierShieldCrest className="w-6 h-7 shrink-0" />
                    <span className="font-tech-display text-sm sm:text-base font-bold text-white truncate">
                      {isHi ? 'परिसर वीडियो टूर · #LifeatXaviers' : 'Campus Video Tour · #LifeatXaviers'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTourOpen(false)}
                    aria-label={isHi ? 'वीडियो बंद करें' : 'Close video tour'}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="relative aspect-video bg-black">
                  <ActivitySegmentVideo
                    startTime={tourSegments[tourScene].start}
                    endTime={tourSegments[tourScene].end}
                    posterSrc={tourSegments[tourScene].posterSrc}
                    paused={tourPaused}
                    loadVideo={tourOpen}
                    ariaLabel={
                      isHi ? tourSegments[tourScene].labelHi : tourSegments[tourScene].labelEn
                    }
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setTourPaused((p) => !p)}
                    aria-label={tourPaused ? 'Play video' : 'Pause video'}
                    className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#041E11]/85 hover:bg-[#0D6A3B] border border-white/25 text-xs font-semibold text-white transition-colors"
                  >
                    {tourPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{tourPaused ? (isHi ? 'चलाएँ' : 'Play') : isHi ? 'रोकें' : 'Pause'}</span>
                  </button>
                </div>

                <div className="px-5 py-3.5 bg-[#041E11] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(['basketball', 'chemistry', 'football'] as const).map((key) => {
                      const active = tourScene === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setTourScene(key);
                            setTourPaused(false);
                          }}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap min-h-[34px] ${
                            active
                              ? 'bg-[#0D6A3B] text-white border-[#18A058]'
                              : 'bg-transparent text-emerald-100/80 border-white/15 hover:border-white/40'
                          }`}
                        >
                          {isHi ? tourSegments[key].labelHi : tourSegments[key].labelEn}
                        </button>
                      );
                    })}
                  </div>
                  <a
                    href="#admissions"
                    onClick={(e) => {
                      setTourOpen(false);
                      handleNavClick(e, '#admissions');
                    }}
                    className="text-xs font-semibold text-[#E4BE54] hover:underline whitespace-nowrap"
                  >
                    {isHi ? `प्रवेश ${session} →` : `Apply for ${session} →`}
                  </a>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
