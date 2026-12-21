import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_GRIEVANCE_OFFICER } from '../../core/disclosureEngine';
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
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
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
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import basketballPosterImg from '../../assets/images/campus_motion_basketball.jpg';
import chemistryPosterImg from '../../assets/images/campus_motion_chemistry.jpg';
import footballPosterImg from '../../assets/images/campus_motion_football.jpg';
import cimBasketImg from '../../assets/images/cim_motion/basket.webp';
import cimBuildingImg from '../../assets/images/cim_motion/building.webp';
import cimCelebrateImg from '../../assets/images/cim_motion/celebrate.webp';
import cimFootballImg from '../../assets/images/cim_motion/football.webp';
import cimHeroImg from '../../assets/images/cim_motion/hero.webp';
import cimKathakImg from '../../assets/images/cim_motion/kathak.webp';
import cimLabImg from '../../assets/images/cim_motion/lab.webp';
import cimLawnImg from '../../assets/images/cim_motion/lawn.webp';
import cimLib1Img from '../../assets/images/cim_motion/lib1.webp';
import cimLib2Img from '../../assets/images/cim_motion/lib2.webp';
import cimLib3Img from '../../assets/images/cim_motion/lib3.webp';
import cimMatchImg from '../../assets/images/cim_motion/match.webp';
import cimMusicImg from '../../assets/images/cim_motion/music.webp';
import cimPaintingImg from '../../assets/images/cim_motion/painting.webp';
import cimRoboticsImg from '../../assets/images/cim_motion/robotics.webp';
import cimTrackImg from '../../assets/images/cim_motion/track.webp';
import cimTrioImg from '../../assets/images/cim_motion/trio.webp';
import cimWalkImg from '../../assets/images/cim_motion/walk.webp';
import { formatShortDate } from '../../core/dateUtils';
import { formatCircularAudience } from '../../core/landingHelpers';
import { formatVariantCopy, pickVariantText, type LandingVariantSpec } from '../../core/landingVariants';
import { formatINR } from '../../core/schoolEngine';
import type { LandingController } from '../../hooks/useLandingController';
import type { SchoolStore } from '../../state/useSchoolStore';
import type { NavSection } from '../DashboardView';
import { LandingAdmissionsAndPortals } from '../LandingAdmissionsAndPortals';
import type { PrintablePayload } from '../PrintableDocumentModal';

const CAMPUS_MOTION_VIDEO_SRC = '/assets/aistudio/Campus_in_Motion_-_student_activities_demo_8df9123e.mp4';
const SNAP_EASE = [0.16, 1, 0.3, 1] as const;

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.08 },
  transition: { duration: 0.42, ease: SNAP_EASE },
} as const;

interface Props {
  controller: LandingController;
  spec: LandingVariantSpec;
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection) => void;
  onPrint: (doc: PrintablePayload) => void;
  onOpenDisclosure?: () => void;
}

function XavierShieldCrest({ className = 'w-10 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 116" className={className} aria-hidden="true">
      <path
        d="M50 4 L92 15 V52 C92 79 73 95 50 106 C27 95 8 79 8 52 V15 Z"
        fill="#12432d"
        stroke="#d4a72c"
        strokeWidth="5"
      />
      <path
        d="M50 14 L83 23 V52 C83 73 68 86 50 95 C32 86 17 73 17 52 V23 Z"
        fill="none"
        stroke="#d4a72c"
        strokeWidth="1.5"
        opacity="0.82"
      />
      <text
        x="50"
        y="67"
        textAnchor="middle"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontWeight="700"
        fontSize="36"
        fill="#f0c75a"
      >
        SX
      </text>
    </svg>
  );
}

function SparkStar({ className = 'w-7 h-7 text-[#e9e3cf]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"
        fill="currentColor"
      />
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
type AcadToolTab = 'none' | 'curriculum' | 'fees' | 'titration';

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

export function CampusInMotionLanding({ controller, spec, store, onEnterWorkspace, onPrint, onOpenDisclosure }: Props) {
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

  // Header search box state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => setNavScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!portalsMenuOpen && !searchOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (portalsDropdownRef.current && !portalsDropdownRef.current.contains(e.target as Node)) {
        setPortalsMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPortalsMenuOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [portalsMenuOpen, searchOpen]);

  // Interactive Video Tour Modal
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

  // Academics Interactive Drawer (keeps primary visual canvas clean & faithful to reference)
  const [acadToolTab, setAcadToolTab] = useState<AcadToolTab>('none');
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

  // Academic Stream Visual Matrix
  const [activeStream, setActiveStream] = useState<StreamTabId>('science');
  const streamData: Record<
    StreamTabId,
    {
      labelEn: string;
      labelHi: string;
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

  // Fee Estimator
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
  const [campusExtrasOpen, setCampusExtrasOpen] = useState(false);

  const primaryNavLinks = [
    { href: '#about', label: isHi ? 'परिचय' : 'About' },
    { href: '#academics', label: isHi ? 'शिक्षा' : 'Academics' },
    { href: '#campus-life', label: isHi ? 'परिसर' : 'Campus Life' },
    { href: '#sports', label: isHi ? 'खेल' : 'Sports' },
    { href: '#arts', label: isHi ? 'कथक व कला' : 'Kathak & Arts' },
    { href: '#admissions', label: isHi ? 'प्रवेश' : 'Admissions' },
  ];

  const searchableItems = useMemo(
    () => [
      { label: isHi ? 'शिक्षा एवं प्रयोगशालाएँ' : 'Academics & Labs', meta: 'STEM · CBSE', href: '#academics' },
      { label: isHi ? 'खेल एवं ट्रैक' : 'Sports & Track', meta: 'Athletics · Football · Basketball', href: '#sports' },
      { label: isHi ? 'कथक, कला एवं AESTHETIKA' : 'Kathak, Arts & AESTHETIKA', meta: 'e-Magazine · Vol. 10', href: '#arts' },
      { label: isHi ? 'प्रवेश 2026-27' : `Admissions ${session}`, meta: 'Nursery – IX & XI', href: '#admissions' },
      { label: isHi ? 'शुल्क अनुमानक' : 'Fee Estimator', meta: 'Annual tuition & exam fees', href: '#academics', action: () => setAcadToolTab('fees') },
      { label: isHi ? '6 नए विषय' : 'Six New CBSE Electives', meta: 'Kathak · Legal Studies · Painting', href: '#academics', action: () => { setActiveStream('electives'); setAcadToolTab('curriculum'); } },
      { label: isHi ? 'परिसर जीवन व गैलरी' : 'Campus Life & Gallery', meta: 'I.T.I. Rampur, Korba', href: '#campus-life' },
      { label: isHi ? 'अभिभावक पोर्टल' : 'Parent Portal', meta: 'School OS Preview', href: '#portal-preview', action: () => setCampusExtrasOpen(true) },
      { label: isHi ? 'नेतृत्व व आगामी कार्यक्रम' : 'Leadership & Events', meta: 'Governance & Calendar', href: '#about', action: () => setCampusExtrasOpen(true) },
    ],
    [isHi, session]
  );

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchableItems.slice(0, 5);
    return searchableItems.filter(
      (item) => item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q)
    );
  }, [searchQuery, searchableItems]);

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

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setPortalsMenuOpen(false);
    closeMobileNav();
    if (href === '#about' || href === '#portal-preview' || href === '#events') {
      setCampusExtrasOpen(true);
      requestAnimationFrame(() => scrollToAnchor(href));
      return;
    }
    scrollToAnchor(href);
  };

  const handleDownloadProspectus = () => {
    const firstNotice = state.notices[0];
    if (firstNotice) {
      onPrint({ type: 'notice', notice: firstNotice });
      return;
    }
    setAcadToolTab('fees');
    scrollToAnchor('#academics');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="mh-root min-h-screen bg-[#ffffff] text-[#0f2a1d] overflow-x-clip">
        {/* Quiet Demo Notice Strip */}
        <div className="bg-[#f3f6f4] text-[#41574b] border-b border-[#dde5df]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-center text-center">
            <p className="font-dm text-[11px] sm:text-xs font-medium text-[#41574b]">
              {isHi
                ? 'मैट्रिक्स कॉर्पोरेशन द्वारा सेंट जेवियर्स पब्लिक स्कूल, कोरबा हेतु डिज़ाइन डेमो · आँकड़े सैंपल हैं; आधिकारिक वेबसाइट नहीं।'
                : "Design demo by Matrics Corporation for St. Xavier's Public School, Korba. Figures are samples; not the school's official website."}
            </p>
          </div>
        </div>

        {/* Sticky Reference Header */}
        <header
          className={`sticky top-0 z-40 transition-all duration-200 ${
            navScrolled
              ? 'bg-white/95 backdrop-blur-md border-b border-[#d5dfd8] shadow-[0_2px_14px_-6px_rgba(11,46,32,0.14)]'
              : 'bg-white border-b border-[#e5ece7]'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4 xl:gap-7">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
              aria-label={isHi ? 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा होम' : "St. Xavier's Public School, Korba, home"}
            >
              <XavierShieldCrest className="w-9 h-10 shrink-0" />
              <div className="leading-none">
                <span className="block font-tech-display text-[13px] sm:text-[14.5px] font-extrabold tracking-[0.01em] text-[#0c3a25] uppercase">
                  {isHi ? 'सेंट जेवियर्स पब्लिक' : "St. Xavier's Public"}
                </span>
                <span className="block font-tech-display text-[13px] sm:text-[14.5px] font-extrabold tracking-[0.01em] text-[#0c3a25] uppercase mt-0.5">
                  {isHi ? 'स्कूल, कोरबा' : 'School, Korba'}
                </span>
                <span className="hidden sm:block font-dm text-[8.5px] font-semibold tracking-[0.09em] text-[#4e6457] uppercase mt-1">
                  {isHi ? 'सशक्त मन, उज्ज्वल भविष्य · 2001 से' : `Empowering minds, shaping futures · Since ${campusFacts.foundedYear}`}
                </span>
              </div>
            </a>

            <nav
              aria-label={isHi ? 'मुख्य नेविगेशन' : 'Main'}
              className="hidden lg:flex items-center gap-4 xl:gap-6"
            >
              {primaryNavLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="font-dm text-[13.5px] font-semibold text-[#183024] hover:text-[#18794a] transition-colors whitespace-nowrap shrink-0 py-1"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              {/* Working Search Input (matches reference header) */}
              <div className="relative hidden xl:block" ref={searchContainerRef}>
                <div className="flex items-center gap-2 h-[38px] w-[158px] px-3 rounded-full border border-[#cfdad2] bg-white focus-within:border-[#18794a] transition-colors">
                  <Search className="w-3.5 h-3.5 text-[#5b7164] shrink-0" />
                  <input
                    type="search"
                    value={searchQuery}
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    placeholder={isHi ? 'खोजें' : 'Search'}
                    aria-label={isHi ? 'खोजें' : 'Search'}
                    className="w-full bg-transparent text-[13px] text-[#0f2a1d] placeholder:text-[#6a7f73] focus:outline-none"
                  />
                </div>
                <AnimatePresence>
                  {searchOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 mt-2 w-72 bg-white border border-[#d5dfd8] rounded-xl shadow-[0_18px_45px_-16px_rgba(11,46,32,0.22)] overflow-hidden z-50"
                    >
                      {filteredSearch.length === 0 ? (
                        <p className="px-4 py-3 text-xs text-[#5d7266]">
                          {isHi ? 'कोई परिणाम नहीं मिला' : 'No matching sections'}
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#ebf0ed]">
                          {filteredSearch.map((item) => (
                            <li key={item.label}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchOpen(false);
                                  setSearchQuery('');
                                  item.action?.();
                                  requestAnimationFrame(() => scrollToAnchor(item.href));
                                }}
                                className="w-full text-left px-4 py-2.5 hover:bg-[#f3f7f4] transition-colors flex items-center justify-between gap-2"
                              >
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-semibold text-[#0f2a1d] truncate">
                                    {item.label}
                                  </span>
                                  <span className="block text-[11px] text-[#5d7266] truncate">
                                    {item.meta}
                                  </span>
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#18794a] shrink-0" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative hidden sm:block" ref={portalsDropdownRef}>
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={portalsMenuOpen}
                  onClick={() => setPortalsMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 h-[38px] text-[13px] font-semibold text-[#0f2a1d] bg-white hover:bg-[#f3f7f4] border border-[#cfdad2] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{isHi ? 'पोर्टल' : 'Portals'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#41574b] transition-transform duration-150 ${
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
                      className="absolute right-0 mt-2.5 w-64 bg-white border border-[#d5dfd8] rounded-xl shadow-[0_18px_45px_-16px_rgba(11,46,32,0.22)] overflow-hidden z-50"
                    >
                      <div className="divide-y divide-[#ebf0ed]">
                        {portalDropdownItems.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setPortalsMenuOpen(false);
                              onEnterWorkspace(item.section);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-[#f3f7f4] transition-colors flex items-center justify-between gap-2"
                          >
                            <span>
                              <span className="block text-[13px] font-semibold text-[#0f2a1d]">
                                {item.label}
                              </span>
                              <span className="block text-[11px] text-[#5d7266]">{item.desc}</span>
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#18794a] shrink-0" />
                          </button>
                        ))}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPortalsMenuOpen(false);
                            onOpenDisclosure?.();
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-[#f3f7f4] transition-colors flex items-center justify-between gap-2"
                        >
                          <span>
                            <span className="block text-[13px] font-semibold text-[#0f2a1d]">
                              {isHi ? 'अनिवार्य सार्वजनिक प्रकटीकरण' : 'Mandatory Public Disclosure'}
                            </span>
                            <span className="block text-[11px] text-[#5d7266]">
                              {isHi ? 'शुल्क, कैलेंडर, SMC/PTA व बोर्ड परिणाम' : 'Fees, calendar, SMC/PTA & results'}
                            </span>
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#18794a] shrink-0" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <a
                href="#admissions"
                onClick={(e) => handleNavClick(e, '#admissions')}
                className="inline-flex items-center px-4 h-[38px] text-[13px] font-bold text-white bg-[#18794a] hover:bg-[#11603a] rounded-lg shadow-[0_6px_16px_-6px_rgba(24,121,74,0.45)] transition-colors whitespace-nowrap shrink-0"
              >
                {isHi ? 'परिसर भ्रमण' : 'Visit Campus'}
              </a>

              <button
                type="button"
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
                onClick={() => (mobileNavOpen ? closeMobileNav() : openMobileNav())}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#d5dfd8] text-[#0f2a1d] hover:bg-[#f3f7f4] transition-colors"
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
                className="lg:hidden border-t border-[#d5dfd8] bg-white text-[#0f2a1d] shadow-lg"
              >
                <div className="max-w-[1440px] mx-auto px-4 py-4 flex flex-col gap-1">
                  {primaryNavLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className="flex items-center justify-between px-2 py-3 text-[15px] font-semibold text-[#0f2a1d] border-b border-[#ebf0ed] hover:text-[#18794a] min-h-[44px]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 text-[#5d7266]" />
                    </a>
                  ))}
                  <div className="pt-4 grid grid-cols-1 gap-2.5">
                    {onOpenDisclosure && (
                      <button
                        type="button"
                        onClick={() => {
                          closeMobileNav();
                          onOpenDisclosure();
                        }}
                        className="w-full py-3 px-4 text-sm font-semibold rounded-lg border border-[#d5dfd8] text-[#0f2a1d] hover:bg-[#f3f7f4] min-h-[44px]"
                      >
                        {isHi ? 'अनिवार्य सार्वजनिक प्रकटीकरण' : 'Mandatory Public Disclosure'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        closeMobileNav();
                        onEnterWorkspace('parent_portal');
                      }}
                      className="w-full py-3 px-4 text-sm font-semibold rounded-lg border border-[#d5dfd8] text-[#0f2a1d] hover:bg-[#f3f7f4] min-h-[44px]"
                    >
                      {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
                    </button>
                    <a
                      href="#admissions"
                      onClick={(e) => handleNavClick(e, '#admissions')}
                      className="w-full py-3 px-4 text-center text-sm font-bold rounded-lg text-white bg-[#18794a] hover:bg-[#11603a] min-h-[44px]"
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
              HERO — Full-bleed authentic St. Xavier's Campus in Motion
              artwork + centered display headline + stat bar + beat ticker
              ===================================================== */}
          <section className="relative bg-[#0b2e20] text-white overflow-hidden">
            <div className="relative h-[470px] sm:h-[520px] lg:h-auto lg:aspect-[2400/955] max-h-[610px] w-full overflow-hidden">
              <img
                src={cimHeroImg}
                alt={
                  isHi
                    ? 'विद्यालय के प्रांगण में चलते विद्यार्थी तथा खेल, रोबोटिक्स, संगीत और चित्रकला पैनल'
                    : 'Students walking across the school lawn, with sports, robotics, music and painting in the side panels'
                }
                loading="eager"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[28%_center] lg:object-center"
              />
              {/* Measured deep emerald bottom scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b2e20]/15 via-[#0b2e20]/45 via-[48%] to-[#0b2e20] sm:from-[#0b2e20]/10 sm:via-[#0b2e20]/25 sm:via-[52%]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] sm:h-[44%] bg-[radial-gradient(ellipse_at_50%_75%,rgba(11,46,32,0.82)_0%,rgba(11,46,32,0.44)_56%,transparent_100%)]"
              />

              {/* Centered Lower Headline, Subcopy & Dual CTAs */}
              <div className="absolute inset-x-0 bottom-0 z-10 px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 lg:pb-9 flex flex-col items-center text-center">
                <h1
                  className={`font-tech-display font-extrabold text-white tracking-[-0.015em] drop-shadow-[0_6px_26px_rgba(4,24,14,0.82)] [text-wrap:balance] ${
                    isHi ? 'leading-[1.14]' : 'uppercase leading-[0.98]'
                  }`}
                  style={{ fontSize: 'clamp(2.4rem, 5.4vw, 4.75rem)' }}
                >
                  {isHi ? 'गतिमान परिसर' : 'Campus in Motion'}
                </h1>

                <p className="font-dm text-[14.5px] sm:text-[17px] text-white/95 max-w-[48ch] leading-snug mt-2.5 drop-shadow-[0_2px_10px_rgba(4,24,14,0.9)]">
                  {isHi
                    ? `${yearsSinceFounding} वर्षों से आगे बढ़ते ज़ेवियरियंस। आई.टी.आई. रामपुर, कोरबा में हर दिन प्रेरक शिक्षा।`
                    : `${yearsSinceFounding} years of Xaverians on the move. Learning that inspires every student, every day, at I.T.I. Rampur, Korba.`}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mt-5 w-full sm:w-auto max-w-sm sm:max-w-none">
                  <a
                    href="#admissions"
                    onClick={(e) => handleNavClick(e, '#admissions')}
                    className="inline-flex items-center justify-center gap-2 px-6 h-[46px] text-[14.5px] font-bold text-white bg-[#18794a] hover:bg-[#11603a] rounded-lg shadow-[0_10px_24px_-8px_rgba(4,24,14,0.75)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isHi ? `प्रवेश ${session}` : `Apply for ${session}`}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => openVideoTour('basketball')}
                    className="inline-flex items-center justify-center gap-2.5 px-5 h-[46px] text-[14.5px] font-semibold text-white bg-[#0b2e20]/55 hover:bg-[#0b2e20]/80 border border-white/55 backdrop-blur-xs rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span className="w-5 h-5 rounded-full bg-white text-[#0b2e20] flex items-center justify-center shrink-0">
                      <Play className="w-2.5 h-2.5 ml-0.5 fill-current" />
                    </span>
                    <span>{isHi ? 'वीडियो टूर देखें' : 'Take the Video Tour'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Deep Forest Stat Strip + Watch #LifeatXaviers */}
            <div className="bg-[#0b2e20]">
              <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-6 grid grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] gap-3 items-stretch">
                <div className="flex items-center gap-3 px-4 py-3 rounded-[10px] bg-white/[0.06] border border-white/18 text-left">
                  <span className="w-9 h-9 rounded-lg bg-white/10 text-[#e3f0e7] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <strong className="block font-tech-display text-[20px] sm:text-[22px] font-extrabold text-white leading-none tabular-nums">
                      {campusFacts.studentStrengthLabel}
                    </strong>
                    <span className="block font-dm text-[12px] text-[#c8dccf] mt-1 truncate">
                      {isHi ? 'ज़ेवियरियंस' : 'Xaverians'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 rounded-[10px] bg-white/[0.06] border border-white/18 text-left">
                  <span className="w-9 h-9 rounded-lg bg-white/10 text-[#e3f0e7] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <strong className="block font-tech-display text-[20px] sm:text-[22px] font-extrabold text-white leading-none tabular-nums">
                      {campusFacts.facultyCount}
                    </strong>
                    <span className="block font-dm text-[12px] text-[#c8dccf] mt-1 truncate">
                      {isHi ? 'शिक्षक' : 'Teachers'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 rounded-[10px] bg-white/[0.06] border border-white/18 text-left">
                  <span className="w-9 h-9 rounded-lg bg-white/10 text-[#e3f0e7] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <strong className="block font-tech-display text-[20px] sm:text-[22px] font-extrabold text-white leading-none tabular-nums">
                      {isHi ? `${yearsSinceFounding} वर्ष` : `${yearsSinceFounding} Years`}
                    </strong>
                    <span className="block font-dm text-[12px] text-[#c8dccf] mt-1 truncate">
                      {isHi ? `स्था. ${campusFacts.foundedYear}` : `Since ${campusFacts.foundedYear}`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToAnchor('#arts')}
                  className="flex items-center gap-3 px-4 py-3 rounded-[10px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/18 text-left transition-colors"
                >
                  <span className="w-9 h-9 rounded-lg bg-white/10 text-[#e3f0e7] flex items-center justify-center shrink-0">
                    <Palette className="w-5 h-5" />
                  </span>
                  <strong className="font-tech-display text-[14px] sm:text-[15.5px] font-bold text-white leading-tight">
                    {isHi ? 'कथक, कला एवं लैब' : 'Kathak, Arts & Labs in Action'}
                  </strong>
                </button>

                <button
                  type="button"
                  onClick={() => openVideoTour('football')}
                  className="col-span-2 lg:col-span-1 flex items-center justify-center lg:justify-start gap-3 px-5 py-3 rounded-[10px] bg-white/[0.06] hover:bg-white/[0.14] border border-white/18 text-left transition-colors whitespace-nowrap"
                >
                  <span className="w-9 h-9 rounded-full bg-[#18794a] text-white flex items-center justify-center shrink-0">
                    <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                  </span>
                  <span className="font-tech-display text-[14.5px] font-bold text-white leading-tight">
                    {isHi ? 'देखें' : 'Watch'}
                    <span className="block">#LifeatXaviers</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Xavier's Campus Beat Announcement Strip */}
            <div
              role="region"
              aria-label={isHi ? 'विद्यालय समाचार' : 'School news'}
              className="bg-[#123d2a] border-t border-[#2b5a43]"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[12.5px] sm:text-[13px] text-[#eef6f0]">
                <span className="font-tech-display font-bold text-[#f2d27a] tracking-[0.03em] uppercase">
                  {isHi ? 'ज़ेवियर्स परिसर अपडेट:' : "XAVIER'S CAMPUS BEAT:"}
                </span>
                <a
                  href="#admissions"
                  onClick={(e) => handleNavClick(e, '#admissions')}
                  className="hover:text-[#f2d27a] transition-colors"
                >
                  {isHi
                    ? `नर्सरी से IX एवं XI प्रवेश खुला, ${session}`
                    : `Admissions open for Nursery to IX and XI, ${session}`}
                </a>
                <span aria-hidden="true" className="hidden sm:inline text-[#86a894]">
                  •
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStream('electives');
                    setAcadToolTab('curriculum');
                    scrollToAnchor('#academics');
                  }}
                  className="hover:text-[#f2d27a] transition-colors"
                >
                  {isHi
                    ? 'कथक व चित्रकला सहित 6 नए विषय'
                    : 'Six new subjects, including Kathak and Painting'}
                </button>
                <span aria-hidden="true" className="hidden md:inline text-[#86a894]">
                  •
                </span>
                <a
                  href="https://www.stxavierskorba.com/aesthetika/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#f2d27a] transition-colors"
                >
                  {isHi ? 'AESTHETIKA ई-पत्रिका, अंक 10 जारी' : 'AESTHETIKA e-magazine, Vol. 10 is out'}
                </a>
              </div>
            </div>
          </section>

          {/* =====================================================
              1. ACADEMICS & LABS — Airy off-white, slanted dark emerald
              backing, two overlapping gold-bordered skewed photos
              ===================================================== */}
          <section
            id="academics"
            className="scroll-mt-[72px] relative bg-gradient-to-b from-[#f7faf8] to-white overflow-hidden py-16 sm:py-20 lg:py-24"
          >
            {/* Decorative dot grid & skewed emerald/gold shapes */}
            <div aria-hidden="true" className="cim-dots hidden md:block absolute left-7 top-9 w-[120px] h-[80px] opacity-90 pointer-events-none" />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute left-0 top-[140px] w-[36%] h-[330px] bg-[#12432d] cim-acad-band pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute right-0 bottom-0 w-[30%] h-[82px] bg-[#12432d] cim-acad-band2 pointer-events-none"
            />
            <SparkStar className="hidden lg:block absolute right-14 bottom-6 w-7 h-7 text-[#e9e3cf]/85 pointer-events-none" />

            <motion.div
              {...REVEAL_PROPS}
              className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left 6 Cols: Overlapping Skewed Gold-Bordered Photos */}
                <div className="lg:col-span-6 relative">
                  <div className="hidden sm:flex items-center gap-2.5 mb-3 pl-4">
                    <span className="cim-dash-gold w-14" aria-hidden="true" />
                    <span className="cim-dash-gold w-28" aria-hidden="true" />
                  </div>

                  <div className="relative flex flex-col sm:block sm:min-h-[385px]">
                    <div className="cim-tile w-full sm:w-[68%] h-[230px] sm:h-[295px] z-10">
                      <img
                        src={cimLabImg}
                        alt={
                          isHi
                            ? 'लैब कोट में माइक्रोस्कोप पर कार्य करते विद्यार्थी'
                            : 'Students in lab coats working with a microscope'
                        }
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="object-[center_28%]"
                      />
                    </div>
                    <div className="cim-tile w-[86%] sm:w-[54%] h-[200px] sm:h-[245px] -mt-8 sm:mt-0 ml-auto sm:ml-0 sm:absolute sm:right-2 sm:bottom-0 z-20">
                      <img
                        src={cimRoboticsImg}
                        alt={
                          isHi
                            ? 'STEM प्रयोगशाला में रोबोट बनाते विद्यार्थी'
                            : 'Students building a robot in the STEM lab'
                        }
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2.5 mt-4 pl-20">
                    <span className="cim-dash-gold w-24" aria-hidden="true" />
                    <span className="cim-dash-green w-10" aria-hidden="true" />
                  </div>
                </div>

                {/* Right 6 Cols: Clean Reference Copy */}
                <div className="lg:col-span-6 lg:pl-6 space-y-6">
                  <h2 className="font-tech-display text-[32px] sm:text-[42px] font-extrabold tracking-[0.005em] leading-[1.06] text-[#12432d] uppercase">
                    {isHi ? 'शिक्षा एवं प्रयोगशालाएँ' : 'Academics & Labs'}
                  </h2>

                  <div className="space-y-3 max-w-[54ch]">
                    <h3 className="font-tech-display text-[21px] sm:text-[25px] font-bold text-[#12432d] leading-snug">
                      {isHi
                        ? 'मजबूत बुनियाद गढ़ने वाला पाठ्यक्रम'
                        : 'A curriculum that builds strong foundations'}
                    </h3>
                    <p className="font-dm text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#33483d]">
                      {isHi
                        ? 'नर्सरी से कक्षा XII तक, हर पाठ प्रश्न पूछने से लेकर उत्तर परखने तक आगे बढ़ता है। शिक्षक वर्ष भर हर ज़ेवियरियन की प्रगति का विषयवार ध्यान रखते हैं।'
                        : "From Nursery to Class XII, lessons move from asking questions to testing answers. Teachers follow each Xaverian's progress through the year, subject by subject."}
                    </p>
                  </div>

                  <span className="cim-rule" aria-hidden="true" />

                  <div className="space-y-3 max-w-[54ch]">
                    <h3 className="font-tech-display text-[21px] sm:text-[25px] font-bold text-[#12432d] leading-snug">
                      {isHi ? 'प्रयोगात्मक लैब एवं STEM परियोजनाएँ' : 'Hands-on labs and STEM projects'}
                    </h3>
                    <p className="font-dm text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#33483d]">
                      {isHi
                        ? 'विज्ञान एवं कंप्यूटर प्रयोगशालाएँ विद्यार्थियों को पहले प्रयोग से लेकर दोस्तों के साथ कार्यशील मॉडल बनाने तक का पूरा अवसर देती हैं।'
                        : 'Science and computer labs give students time to try ideas with their own hands, from a first experiment to a working model built with friends.'}
                    </p>
                  </div>

                  {/* Subtle interactive tool strip preserving full School OS features */}
                  <div className="pt-2 flex flex-wrap items-center gap-2.5">
                    {(
                      [
                        { id: 'curriculum' as const, label: isHi ? 'संकाय एवं 6 नए विषय' : 'Explore Streams & Electives' },
                        { id: 'titration' as const, label: isHi ? 'रसायन डेमो' : 'Try Titration Demo' },
                        { id: 'fees' as const, label: isHi ? `${session} शुल्क गणक` : `${session} Fee Estimator` },
                      ] as const
                    ).map((btn) => {
                      const active = acadToolTab === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          aria-expanded={active}
                          onClick={() => setAcadToolTab((cur) => (cur === btn.id ? 'none' : btn.id))}
                          className={`px-3.5 py-2 text-[13px] font-semibold rounded-lg border transition-colors whitespace-nowrap min-h-[38px] ${
                            active
                              ? 'bg-[#12432d] text-white border-[#12432d]'
                              : 'bg-white text-[#12432d] border-[#cfdad2] hover:border-[#18794a] hover:text-[#18794a]'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Expandable Interactive Academics Panel (Curriculum / Titration / Fee Estimator) */}
              <AnimatePresence initial={false}>
                {acadToolTab !== 'none' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: SNAP_EASE }}
                    className="mt-10 bg-white border border-[#d5dfd8] rounded-2xl p-6 sm:p-7 shadow-[0_18px_42px_-24px_rgba(11,46,32,0.18)]"
                  >
                    <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#e8efea]">
                      <p className="font-tech-display text-lg font-bold text-[#12432d]">
                        {acadToolTab === 'curriculum'
                          ? isHi
                            ? 'सीबीएसई वरिष्ठ माध्यमिक संकाय एवं 6 नए विषय'
                            : 'CBSE Senior Secondary Streams & 6 New Electives'
                          : acadToolTab === 'titration'
                            ? isHi
                              ? 'इंटरैक्टिव रसायन टाइट्रेशन डेमो'
                              : 'Interactive Chemistry Titration Demo'
                            : isHi
                              ? `सत्र ${session} शुल्क अनुमानक (सैंपल आँकड़े)`
                              : `${session} Fee Estimator (Sample figures)`}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAcadToolTab('none')}
                        aria-label={isHi ? 'पैनल बंद करें' : 'Close panel'}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#4e6457] hover:bg-[#f3f7f4]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {acadToolTab === 'curriculum' && (
                      <div className="space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div
                            role="tablist"
                            aria-label={isHi ? 'संकाय चुनें' : 'Select stream'}
                            className="inline-flex flex-wrap gap-1.5 p-1 bg-[#f3f7f4] border border-[#d5dfd8] rounded-xl"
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
                                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[34px] ${
                                    active
                                      ? 'bg-[#12432d] text-white shadow-xs'
                                      : 'text-[#33483d] hover:text-[#12432d]'
                                  }`}
                                >
                                  {isHi ? streamData[tabKey].labelHi : streamData[tabKey].labelEn}
                                </button>
                              );
                            })}
                          </div>
                          <span className="font-mono-tabular text-xs font-semibold text-[#18794a]">
                            CBSE {campusFacts.cbseAffiliationNo} · {campusFacts.labsCount} Labs
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                          {currentStream.subjects.map((subj) => {
                            const Icon = subj.icon;
                            return (
                              <div
                                key={subj.en}
                                className="p-3 rounded-xl bg-[#f7faf8] border border-[#e0e9e3] flex items-center gap-2.5"
                              >
                                <span className="w-8 h-8 rounded-lg bg-[#e6f4ec] text-[#18794a] flex items-center justify-center shrink-0">
                                  <Icon className="w-4 h-4" />
                                </span>
                                <span className="font-dm text-[12.5px] font-semibold text-[#0f2a1d] leading-tight">
                                  {isHi ? subj.hi : subj.en}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <p className="text-xs text-[#4a6556] flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#12432d]">
                            {isHi ? currentStream.facilityHi : currentStream.facilityEn}
                          </span>
                          <span>{isHi ? currentStream.pathwayHi : currentStream.pathwayEn}</span>
                        </p>
                      </div>
                    )}

                    {acadToolTab === 'titration' && (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        <div className="md:col-span-6 aspect-video rounded-xl overflow-hidden bg-[#0b2e20] border border-[#d5dfd8]">
                          <ActivitySegmentVideo
                            startTime={4.6}
                            endTime={10.2}
                            posterSrc={chemistryPosterImg}
                            controlledTime={labMode === 'manual' ? labScrubTime : null}
                            paused={labMode !== 'play'}
                            loadVideo={labVideoActivated}
                            ariaLabel="Chemistry titration interactive demo"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="md:col-span-6 space-y-4">
                          <p className="font-mono-tabular text-xs font-semibold text-[#18794a]">
                            {reactionStageLabel}
                          </p>
                          <p className="font-dm text-sm text-[#33483d] leading-relaxed">
                            {isHi
                              ? 'स्लाइडर खींचकर या वीडियो चलाकर अनुमापन (टाइट्रेशन) के चरण देखें।'
                              : 'Drag the slider or play the lab clip to step through the titration reaction from preparation to equilibrium.'}
                          </p>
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
                            className="mh-slider w-full h-2 bg-[#d5dfd8] rounded-full appearance-none cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setLabVideoActivated(true);
                              setLabMode((m) => (m === 'play' ? 'manual' : 'play'));
                            }}
                            className="inline-flex items-center gap-2 px-5 h-[42px] rounded-lg text-sm font-bold text-white bg-[#18794a] hover:bg-[#11603a] transition-colors"
                          >
                            {labMode === 'play' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            <span>{labMode === 'play' ? (isHi ? 'रोकें' : 'Pause Clip') : isHi ? 'चलाएँ' : 'Play Clip'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {acadToolTab === 'fees' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          {sortedFeeStructures.length > 0 && (
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                              {sortedFeeStructures.map((row) => {
                                const selected = activeFee?.className === row.className;
                                return (
                                  <button
                                    key={row.className}
                                    type="button"
                                    onClick={() => setSelectedFeeClass(row.className)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors min-h-[34px] ${
                                      selected
                                        ? 'bg-[#12432d] text-white border-[#12432d]'
                                        : 'bg-[#f7faf8] text-[#183024] border-[#d5dfd8] hover:border-[#18794a]'
                                    }`}
                                  >
                                    {row.className}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setShowFeeTable((v) => !v)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-[#d5dfd8] text-[#12432d] hover:bg-[#f3f7f4] whitespace-nowrap"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#18794a]" />
                            <span>{showFeeTable ? (isHi ? 'तालिका छिपाएँ' : 'Hide Table') : isHi ? 'सभी कक्षाएँ' : 'Compare All'}</span>
                          </button>
                        </div>

                        {activeFee && (
                          <>
                            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                              <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e0e9e3]">
                                <dt className="text-xs text-[#5d7266]">{isHi ? 'वार्षिक शिक्षण' : 'Annual Tuition'}</dt>
                                <dd className="font-mono-tabular text-xl font-bold text-[#0f2a1d] mt-1">
                                  {formatINR(activeFee.tuitionAnnual)}
                                </dd>
                              </div>
                              <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e0e9e3]">
                                <dt className="text-xs text-[#5d7266]">{isHi ? 'प्रवेश (एक बार)' : 'Admission Fee'}</dt>
                                <dd className="font-mono-tabular text-xl font-bold text-[#0f2a1d] mt-1">
                                  {formatINR(activeFee.admissionFee)}
                                </dd>
                              </div>
                              <div className="p-4 rounded-xl bg-[#f7faf8] border border-[#e0e9e3]">
                                <dt className="text-xs text-[#5d7266]">{isHi ? 'परीक्षा शुल्क' : 'Exam Fee'}</dt>
                                <dd className="font-mono-tabular text-xl font-bold text-[#0f2a1d] mt-1">
                                  {formatINR(activeFee.examFee)}
                                </dd>
                              </div>
                              <div className="p-4 rounded-xl bg-[#e6f4ec] border border-[#bbddc8]">
                                <dt className="text-xs font-semibold text-[#18794a]">
                                  {isHi ? 'शिक्षण + परीक्षा' : 'Tuition + Exam'}
                                </dt>
                                <dd className="font-mono-tabular text-xl font-bold text-[#12432d] mt-1">
                                  {formatINR(activeFee.tuitionAnnual + activeFee.examFee)}
                                </dd>
                              </div>
                            </dl>

                            <div className="space-y-1.5">
                              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#e9f0eb]">
                                <div className="h-full bg-[#12432d]" style={{ width: `${tuitionPct}%` }} />
                                <div className="h-full bg-[#18794a]" style={{ width: `${examPct}%` }} />
                                <div className="h-full bg-[#d4b06a]" style={{ width: `${transportPct}%` }} />
                              </div>
                              <p className="text-[11.5px] font-mono-tabular text-[#4a6556] flex flex-wrap gap-x-4">
                                <span>Tuition {tuitionPct}%</span>
                                <span className="text-[#18794a]">Exam {examPct}%</span>
                                <span className="text-[#8e6c18]">
                                  Transport (opt.) {transportPct}% ({formatINR(activeFee.transportAnnual)})
                                </span>
                              </p>
                            </div>
                          </>
                        )}

                        {showFeeTable && (
                          <div className="overflow-x-auto border border-[#d5dfd8] rounded-xl">
                            <table className="w-full text-left border-collapse text-sm">
                              <thead>
                                <tr className="bg-[#f3f7f4] border-b border-[#d5dfd8] text-xs font-semibold text-[#33483d]">
                                  <th className="py-2.5 px-4">{isHi ? 'कक्षा' : 'Class'}</th>
                                  <th className="py-2.5 px-4 text-right">{isHi ? 'शिक्षण' : 'Tuition'}</th>
                                  <th className="py-2.5 px-4 text-right">{isHi ? 'प्रवेश' : 'Admission'}</th>
                                  <th className="py-2.5 px-4 text-right">{isHi ? 'परीक्षा' : 'Exam'}</th>
                                  <th className="py-2.5 px-4 text-right">{isHi ? 'परिवहन' : 'Transport'}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#ebf0ed]">
                                {sortedFeeStructures.map((row) => (
                                  <tr key={row.className} className="hover:bg-[#f7faf8]">
                                    <td className="py-2 px-4 font-semibold text-[#0f2a1d]">{row.className}</td>
                                    <td className="py-2 px-4 text-right font-mono-tabular">{formatINR(row.tuitionAnnual)}</td>
                                    <td className="py-2 px-4 text-right font-mono-tabular">{formatINR(row.admissionFee)}</td>
                                    <td className="py-2 px-4 text-right font-mono-tabular">{formatINR(row.examFee)}</td>
                                    <td className="py-2 px-4 text-right font-mono-tabular font-semibold text-[#18794a]">
                                      {formatINR(row.transportAnnual)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </section>

          {/* =====================================================
              2. SPORTS & TRACK — White-to-deep-emerald diagonal split
              with concentric arcs & 4 skewed bordered sports photos
              ===================================================== */}
          <section id="sports" className="scroll-mt-[72px] relative bg-white overflow-hidden py-16 sm:py-22 lg:py-24">
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute left-0 top-0 w-[30%] h-10 bg-[#12432d] cim-sport-topband"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute right-0 top-14 bottom-0 w-[46%] bg-gradient-to-br from-[#14553a] to-[#0d3b27] cim-sports-diag"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute right-0 top-14 bottom-0 w-[46%] cim-arcs cim-sports-diag"
            />
            <div aria-hidden="true" className="cim-dots hidden md:block absolute left-7 top-20 w-[120px] h-[80px] opacity-85 pointer-events-none" />
            <SparkStar className="hidden lg:block absolute right-24 bottom-20 w-8 h-8 text-[#e9e3cf]/85 pointer-events-none" />
            <SparkStar className="hidden lg:block absolute right-12 bottom-10 w-5 h-5 text-[#e9e3cf]/75 pointer-events-none" />

            <motion.div
              {...REVEAL_PROPS}
              className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center"
            >
              {/* Left 5 Cols */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h2 className="font-tech-display text-[34px] sm:text-[46px] font-extrabold tracking-[0.005em] leading-[1.0] text-[#12432d] uppercase">
                    {isHi ? 'खेल एवं ट्रैक:' : 'Sports & Track:'}
                  </h2>
                  <p className="font-cim-serif text-[36px] sm:text-[46px] font-semibold leading-[1.05] text-[#12432d] mt-1">
                    {isHi ? 'विजेताओं का निर्माण' : 'Building Champions'}
                  </p>
                </div>

                <span className="cim-rule" aria-hidden="true" />

                <p className="font-dm text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#33483d] max-w-[42ch]">
                  {isHi
                    ? 'एथलेटिक्स ट्रैक, फुटबॉल और बास्केटबॉल ज़ेवियरियंस को सदैव सक्रिय रखते हैं। हर विद्यार्थी को अपना पसंदीदा खेल मिलता है और प्रतिभाशाली खिलाड़ी विद्यालय का प्रतिनिधित्व करते हैं।'
                    : 'Track events, football and basketball keep Xaverians moving. Every student finds a game to play, and the strongest go on to represent the school.'}
                </p>

                {/* Inline Stats with Hairline Vertical Divider (matching reference) */}
                <div className="flex items-start pt-1">
                  <div className="pr-7">
                    <b className="block font-tech-display text-[26px] sm:text-[30px] font-extrabold text-[#12432d] leading-tight tabular-nums">
                      20+
                    </b>
                    <span className="block font-dm text-[13.5px] text-[#4a6556] leading-snug mt-1">
                      {isHi ? 'खेल आयोजन' : 'Sports events'}
                      <br />
                      {isHi ? 'प्रति वर्ष*' : 'a year*'}
                    </span>
                  </div>
                  <div className="pl-7 border-l border-[#d6e0d9]">
                    <b className="block font-tech-display text-[26px] sm:text-[30px] font-extrabold text-[#12432d] leading-tight">
                      {isHi ? 'हर कक्षा' : 'Every class'}
                    </b>
                    <span className="block font-dm text-[13.5px] text-[#4a6556] leading-snug mt-1">
                      {isHi ? 'खेल कालांश' : 'Games period'}
                      <br />
                      {isHi ? 'प्रति सप्ताह*' : 'each week*'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 space-y-3">
                  <button
                    type="button"
                    onClick={() => openVideoTour('football')}
                    className="inline-flex items-center gap-2.5 px-6 h-[48px] text-[15px] font-bold rounded-lg text-white bg-[#18794a] hover:bg-[#11603a] shadow-[0_10px_22px_rgba(24,121,74,0.28)] transition-colors"
                  >
                    <span>{isHi ? 'खेल कार्यक्रम देखें' : 'Explore Sports Programmes'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="font-dm text-[12.5px] text-[#5d7266]">
                    {isHi
                      ? '*डेमो हेतु सैंपल आँकड़े। विद्यालय द्वारा पुष्टिकरण अधीन।'
                      : '*Sample figures for this demo. The school will confirm them.'}
                  </p>
                </div>
              </div>

              {/* Right 7 Cols: 4 Skewed Gold/Green-Bordered Sports Photos */}
              <div className="lg:col-span-7 relative">
                <div className="hidden lg:flex items-center justify-end gap-2.5 pr-12 mb-3">
                  <span className="cim-dash-gold w-12" aria-hidden="true" />
                  <span className="cim-dash-gold w-24" aria-hidden="true" />
                  <span className="cim-dash-green w-14" aria-hidden="true" />
                </div>

                <div className="grid grid-cols-2 gap-4 sm:gap-5 items-end">
                  <div className="space-y-4 sm:space-y-5">
                    <button
                      type="button"
                      onClick={() => openVideoTour('basketball')}
                      className="cim-tile w-full aspect-[44/32] block text-left"
                      aria-label={isHi ? 'एथलेटिक्स ट्रैक देखें' : 'Girls racing on the athletics track'}
                    >
                      <img
                        src={cimTrackImg}
                        alt={isHi ? 'एथलेटिक्स ट्रैक पर दौड़ती छात्राएँ' : 'Girls racing on the athletics track'}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="object-[center_55%]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => openVideoTour('football')}
                      className="cim-tile w-[88%] ml-auto aspect-[30/18] block text-left"
                      aria-label={isHi ? 'फुटबॉल मैच देखें' : 'Students playing a football match'}
                    >
                      <img
                        src={cimMatchImg}
                        alt={isHi ? 'फुटबॉल मैच खेलते विद्यार्थी' : 'Students playing a football match'}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  </div>

                  <div className="space-y-4 sm:space-y-5 sm:pb-6">
                    <button
                      type="button"
                      onClick={() => openVideoTour('football')}
                      className="cim-tile cim-tile-green w-full aspect-[32/22] block text-left"
                      aria-label={isHi ? 'फुटबॉल अभ्यास वीडियो देखें' : 'Footballer in a green kit dribbling the ball'}
                    >
                      <img
                        src={cimFootballImg}
                        alt={isHi ? 'हरी जर्सी में फुटबॉल खेलता छात्र' : 'Footballer in a green kit dribbling the ball'}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => openVideoTour('basketball')}
                      className="cim-tile w-full aspect-[30/21] block text-left"
                      aria-label={isHi ? 'बास्केटबॉल कोर्ट देखें' : 'Students playing basketball on the school court'}
                    >
                      <img
                        src={cimBasketImg}
                        alt={isHi ? 'विद्यालय कोर्ट पर बास्केटबॉल खेलते विद्यार्थी' : 'Students playing basketball on the school court'}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="object-[center_40%]"
                      />
                    </button>
                  </div>
                </div>

                <div className="hidden lg:flex items-center justify-end gap-2.5 pr-16 mt-5">
                  <span className="cim-dash-gold w-16" aria-hidden="true" />
                  <span className="cim-dash-green w-10" aria-hidden="true" />
                </div>
              </div>
            </motion.div>
          </section>

          {/* =====================================================
              3. KATHAK, ARTS & AESTHETIKA E-MAGAZINE — Off-white
              with organic dark-green brush strokes & tablet preview
              ===================================================== */}
          <section id="arts" className="scroll-mt-[72px] relative bg-[#f8faf8] overflow-hidden py-16 sm:py-22 lg:py-24">
            {/* Organic forest-green SVG brush strokes & gold squiggles */}
            <svg
              aria-hidden="true"
              viewBox="0 0 680 470"
              className="hidden lg:block pointer-events-none absolute left-0 top-20 w-[620px] h-[440px] text-[#12432d]"
            >
              <filter id="cim-brush-1" x="-10%" y="-20%" width="120%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="3" seed="7" />
                <feDisplacementMap in="SourceGraphic" scale="44" />
              </filter>
              <path
                d="M-20 90 C120 40 330 60 520 30 C580 22 640 50 660 46 L650 170 C630 210 640 300 600 330 C520 410 300 400 120 440 C60 450 10 430 -20 420 Z"
                fill="currentColor"
                filter="url(#cim-brush-1)"
              />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 510 270"
              className="hidden lg:block pointer-events-none absolute right-0 top-36 w-[480px] h-[250px] text-[#12432d]"
            >
              <filter id="cim-brush-2" x="-10%" y="-20%" width="120%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="3" seed="11" />
                <feDisplacementMap in="SourceGraphic" scale="40" />
              </filter>
              <path
                d="M40 110 C140 50 300 80 520 30 L520 230 C380 250 200 220 60 240 C20 210 10 160 40 110 Z"
                fill="currentColor"
                filter="url(#cim-brush-2)"
              />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 260 150"
              className="hidden md:block pointer-events-none absolute right-0 top-8 w-[240px] h-[135px] fill-none stroke-[#cfa55a] stroke-[3]"
            >
              <path d="M4 20 C60 10 70 70 120 60 S180 0 200 50 S170 130 256 140" strokeLinecap="round" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 300 130"
              className="hidden md:block pointer-events-none absolute left-0 bottom-4 w-[260px] h-[110px] fill-none stroke-[#cfa55a] stroke-[3]"
            >
              <path d="M0 60 C50 20 90 110 150 80 S230 10 296 120" strokeLinecap="round" />
            </svg>
            <div aria-hidden="true" className="cim-dots hidden md:block absolute left-6 top-24 w-[110px] h-[75px] opacity-80 pointer-events-none" />
            <SparkStar className="hidden lg:block absolute right-14 bottom-16 w-7 h-7 text-[#e9e3cf]/85 pointer-events-none" />

            <motion.div
              {...REVEAL_PROPS}
              className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                {/* Left 5 Cols: Kathak & Cello gold-bordered frames */}
                <div className="lg:col-span-5 relative flex items-end justify-center lg:justify-start pb-2">
                  <div className="w-[72%] aspect-square border-[3px] border-[#d4b06a] bg-[#111] shadow-[0_22px_44px_rgba(8,40,26,0.28)] overflow-hidden">
                    <img
                      src={cimKathakImg}
                      alt={isHi ? 'मंच पर कथक प्रस्तुति देती छात्रा' : 'Student performing Kathak on stage'}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="w-[40%] aspect-[20/28] -ml-[12%] mb-4 border-[3px] border-[#d4b06a] bg-[#111] shadow-[0_22px_44px_rgba(8,40,26,0.28)] overflow-hidden relative z-10">
                    <img
                      src={cimMusicImg}
                      alt={isHi ? 'चेलो और वायलिन बजाते विद्यार्थी' : 'Students playing the cello and violin'}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[62%_center]"
                    />
                  </div>
                </div>

                {/* Center 3 Cols: Editorial Serif Copy & CTA */}
                <div className="lg:col-span-3 space-y-4 text-center lg:text-left">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 60 26"
                    className="w-14 h-6 fill-none stroke-[#cfa55a] stroke-[2] mx-auto lg:mx-0"
                  >
                    <path d="M2 16 C14 4, 24 22, 34 10 C42 2, 50 18, 58 14" strokeLinecap="round" />
                  </svg>

                  <p className="font-cim-serif italic text-[36px] sm:text-[44px] font-semibold leading-[1.02] text-[#12432d]">
                    {isHi ? 'कथक, कला एवं संस्कृति' : 'Kathak, Arts & Culture'}
                  </p>

                  <div className="pt-1">
                    <p className="font-cim-serif text-[34px] sm:text-[40px] font-bold tracking-[0.04em] leading-none text-[#12432d]">
                      AESTHETIKA
                    </p>
                    <p className="font-dm text-[20px] sm:text-[23px] leading-[1.25] text-[#1c3327] mt-1.5">
                      {isHi ? (
                        <>
                          ई-पत्रिका,
                          <br />
                          अंक 10 जारी
                        </>
                      ) : (
                        <>
                          e-Magazine,
                          <br />
                          Vol. 10 out now
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-2">
                    <a
                      href="https://www.stxavierskorba.com/aesthetika/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 px-5 h-[48px] rounded-lg text-[15px] font-bold text-white bg-[#18794a] hover:bg-[#11603a] shadow-[0_10px_22px_rgba(24,121,74,0.28)] transition-colors whitespace-nowrap"
                    >
                      <span>{isHi ? 'AESTHETIKA पढ़ें' : 'Read AESTHETIKA'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="https://www.stxavierskorba.com/aesthetika-vol-9/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-dm text-xs font-semibold text-[#12432d] underline underline-offset-4 hover:text-[#18794a] px-2"
                    >
                      {isHi ? 'अंक 9 देखें' : 'Vol. 9 archive'}
                    </a>
                  </div>
                </div>

                {/* Right 4 Cols: Tablet Cover + Fanned Spread on Deep Emerald Pedestal */}
                <div className="lg:col-span-4 flex flex-col items-center">
                  <div className="relative w-full max-w-[340px] h-[358px] mx-auto">
                    {/* Fanned Inside Vol. 10 spread peeking behind */}
                    <div
                      aria-hidden="true"
                      className="absolute right-0 top-9 w-[176px] h-[256px] bg-white rounded-[4px] shadow-[0_16px_34px_rgba(0,0,0,0.18)] pl-14 pr-3.5 py-3.5 rotate-[3.5deg]"
                    >
                      <p className="font-cim-serif text-[11px] font-bold tracking-[0.04em] text-[#12432d] uppercase leading-tight mb-2">
                        Inside
                        <br />
                        Vol. 10
                      </p>
                      <div className="h-[72px] mb-2 overflow-hidden rounded-[2px]">
                        <img src={cimMusicImg} alt="" loading="lazy" className="w-full h-full object-cover object-top" />
                      </div>
                      <div className="h-1.5 rounded-full bg-[#e4e8e5] mb-1.5" />
                      <div className="h-1.5 rounded-full bg-[#e4e8e5] w-[65%] mb-2.5" />
                      <div className="h-[72px] overflow-hidden rounded-[2px]">
                        <img src={cimKathakImg} alt="" loading="lazy" className="w-full h-full object-cover object-top" />
                      </div>
                    </div>

                    {/* Foreground Tablet Frame */}
                    <div className="relative z-10 w-[218px] h-[320px] rounded-[22px] bg-[#1b1d1f] p-2.5 shadow-[0_26px_50px_rgba(0,0,0,0.34),inset_0_0_0_2px_#3a3d40]">
                      <div className="relative w-full h-full rounded-[13px] overflow-hidden bg-[#24384a]">
                        <img
                          src={cimPaintingImg}
                          alt="AESTHETIKA e-Magazine painting cover"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-[#0c161e]/60 via-transparent via-[45%] to-[#0c161e]/65" />
                        <div className="relative z-10 p-3 flex flex-col justify-between h-full">
                          <div>
                            <p className="font-tech-display text-[26px] font-extrabold text-[#f6c94a] tracking-[0.01em] leading-none drop-shadow">
                              AESTHETIKA
                            </p>
                            <p className="font-dm text-[11px] font-semibold text-white tracking-[0.08em] uppercase mt-1">
                              E-MAGAZINE
                            </p>
                          </div>
                          <p className="font-tech-display text-[13px] font-bold text-white tracking-[0.06em]">
                            VOL. 10
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Deep emerald pedestal with gold hairline */}
                    <div
                      aria-hidden="true"
                      className="w-[290px] max-w-full h-14 ml-0 -mt-5 relative z-0 bg-gradient-to-b from-[#14553a] to-[#0b2e20] rounded-xs shadow-[0_18px_36px_-14px_rgba(8,40,26,0.45)] flex items-center"
                    >
                      <span className="block w-full h-[3px] bg-[#d4b06a]" />
                    </div>
                  </div>
                </div>
              </div>

              <h2 className="font-cim-serif text-[32px] sm:text-[44px] font-bold tracking-[0.03em] leading-[1.04] text-[#12432d] uppercase lg:pl-24">
                {isHi ? (
                  'कथक, कला एवं AESTHETIKA ई-पत्रिका'
                ) : (
                  <>
                    Kathak, Arts &amp;
                    <br />
                    AESTHETIKA e-Magazine
                  </>
                )}
              </h2>
            </motion.div>
          </section>

          {/* =====================================================
              4. ADMISSIONS OPEN — Deep Forest Green Canvas,
              double-offset gold frame + 4 numbered steps + CTAs
              ===================================================== */}
          <section
            id="admissions"
            className="scroll-mt-[72px] relative bg-[#12432d] cim-dots-gold text-white overflow-hidden py-16 sm:py-22 lg:py-24"
          >
            <SparkStar className="hidden md:block absolute left-10 top-14 w-6 h-6 text-[#d9b25a] pointer-events-none" />
            <SparkStar className="hidden lg:block absolute left-[44%] top-16 w-4 h-4 text-[#d9b25a]/85 pointer-events-none" />
            <SparkStar className="hidden md:block absolute right-14 bottom-12 w-7 h-7 text-[#d9b25a] pointer-events-none" />

            <motion.div
              {...REVEAL_PROPS}
              className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center"
            >
              {/* Left 6 Cols: Double-offset tilted gold-bordered frame */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="relative w-full max-w-[490px] py-6 px-4">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 border border-[#d4b06a]/80 -rotate-[1.5deg] pointer-events-none"
                  />
                  <div className="relative border border-[#d4b06a] bg-[#12432d]/90 px-6 py-12 sm:py-16 rotate-[1deg] text-center space-y-5">
                    <h2 className="font-cim-serif text-[40px] sm:text-[54px] font-bold tracking-[0.04em] leading-[0.98] text-[#e2be6d] uppercase -rotate-[1deg]">
                      {isHi ? (
                        'प्रवेश प्रारंभ'
                      ) : (
                        <>
                          Admissions
                          <br />
                          Open
                        </>
                      )}
                    </h2>
                    <p className="font-dm text-[17px] sm:text-[20px] font-medium text-white -rotate-[1deg]">
                      {isHi ? `शैक्षणिक सत्र ${session}` : `Academic Year ${session}`}
                    </p>
                    <div className="pt-1 -rotate-[1deg]">
                      <span className="inline-block px-7 py-2.5 rounded-full bg-gradient-to-b from-[#eed084] to-[#c99e44] text-[#0b2e20] font-tech-display text-[15px] sm:text-[17px] font-extrabold shadow-[0_10px_24px_rgba(0,0,0,0.28)]">
                        {isHi ? 'नर्सरी से IX एवं XI' : 'Nursery to IX & XI'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 6 Cols: 4 Numbered Gold-Ringed Steps */}
              <div className="lg:col-span-6 lg:pl-8 space-y-7">
                <p className="font-cim-serif italic text-[32px] sm:text-[40px] font-semibold text-[#f1d58c] leading-tight">
                  {isHi ? 'ज़ेवियरियन परिवार से जुड़ने के चार चरण' : 'Four steps to join the Xaverian family'}
                </p>

                <ol className="relative space-y-5">
                  {(
                    [
                      { num: '1', label: isHi ? 'ऑनलाइन पूछताछ' : 'Online Inquiry' },
                      { num: '2', label: isHi ? 'परिसर भ्रमण' : 'Campus Visit' },
                      { num: '3', label: isHi ? 'संवाद एवं भेंट' : 'Interaction' },
                      { num: '4', label: isHi ? 'अंतिम प्रवेश' : 'Final Enrolment' },
                    ] as const
                  ).map((step, idx) => (
                    <li key={step.num} className="relative flex items-center gap-4">
                      <div className="relative shrink-0">
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-tech-display text-[15px] font-extrabold ${
                            idx === 1
                              ? 'bg-gradient-to-b from-[#f0d182] to-[#c99e44] text-[#0b2e20]'
                              : 'border-[1.5px] border-[#d4b06a] text-[#f1d58c] bg-[#12432d]'
                          }`}
                        >
                          {step.num}
                        </span>
                        {idx < 3 && (
                          <span
                            aria-hidden="true"
                            className="absolute left-1/2 top-full w-px h-5 bg-[#d4b06a]/55 -translate-x-1/2"
                          />
                        )}
                      </div>
                      <span className="font-dm text-[17px] sm:text-[18.5px] font-medium text-white">
                        {step.label}
                      </span>
                    </li>
                  ))}
                </ol>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadProspectus}
                    className="px-6 h-[46px] rounded-lg border border-white/60 text-white hover:bg-white/10 font-dm text-[14.5px] font-bold transition-colors whitespace-nowrap"
                  >
                    {isHi ? 'प्रॉस्पेक्टस डाउनलोड करें' : 'Download Prospectus'}
                  </button>
                  <a
                    href="#admissions-form"
                    onClick={(e) => handleNavClick(e, '#admissions-form')}
                    className="inline-flex items-center px-6 h-[46px] rounded-lg bg-gradient-to-b from-[#eed084] to-[#c99e44] hover:brightness-105 text-[#0b2e20] font-dm text-[14.5px] font-bold transition-all whitespace-nowrap"
                  >
                    {isHi ? 'आज ही प्रवेश लें' : 'Enrol Today'}
                  </a>
                </div>

                <p className="font-dm text-[12.5px] text-[#b9cfc1]">
                  {isHi
                    ? 'चरण सैंपल के रूप में दर्शाए गए हैं। विद्यालय अंतिम प्रवेश प्रक्रिया की पुष्टि करेगा।'
                    : 'Steps shown as a sample. The school will confirm its admission process.'}
                </p>
              </div>
            </motion.div>
          </section>

          {/* =====================================================
              5. CAMPUS LIFE — Diagonal dark-emerald split wrapping
              8 skewed gold-bordered campus photos
              ===================================================== */}
          <section id="campus-life" className="scroll-mt-[72px] relative bg-white overflow-hidden">
            {/* Dark emerald top band & diagonal right fill */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-x-0 top-0 h-[34%] bg-[#12432d]"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute right-0 top-0 bottom-0 w-[59%] bg-[#12432d] cim-arcs cim-sports-diag"
            />
            <SparkStar className="hidden lg:block absolute right-7 bottom-7 w-7 h-7 text-[#e9e3cf]/85 pointer-events-none" />
            <SparkStar className="hidden lg:block absolute left-[36%] top-[36%] w-5 h-5 text-[#d9b25a] pointer-events-none" />

            <motion.div
              {...REVEAL_PROPS}
              className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-14 sm:py-16 lg:py-16"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
                {/* Left 4 Cols: Heading on dark green (desktop), prose on white */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-[#12432d] lg:bg-transparent text-white p-6 sm:p-8 lg:p-0 lg:pt-2 rounded-2xl lg:rounded-none space-y-4">
                    <span className="block w-12 h-[3px] bg-[#d4b06a]" aria-hidden="true" />
                    <h2 className="font-tech-display text-[30px] sm:text-[38px] font-extrabold leading-[1.12] tracking-[-0.015em] text-white">
                      {isHi ? (
                        <>
                          परिसर जीवन:
                          <br />
                          आई.टी.आई. रामपुर, कोरबा
                        </>
                      ) : (
                        <>
                          Campus Life:
                          <br />
                          At I.T.I. Rampur, Korba
                        </>
                      )}
                    </h2>
                  </div>

                  <div className="lg:pt-24 space-y-5 max-w-[38ch]">
                    <p className="font-dm text-[15.5px] leading-[1.68] text-[#33483d]">
                      {isHi
                        ? `एक हरा-भरा परिसर, जीवंत पुस्तकालय और उत्सव जो हर कक्षा को जोड़ते हैं। यहाँ ${campusFacts.studentStrengthLabel} ज़ेवियरियंस प्रतिदिन सीखते, पढ़ते, खेलते और आगे बढ़ते हैं।`
                        : `A green campus, busy libraries and celebrations that bring every class together. This is where ${campusFacts.studentStrengthLabel} Xaverians learn, read, play and grow, every day.`}
                    </p>
                    <p className="font-dm text-[15.5px] leading-[1.68] text-[#33483d]">
                      {isHi
                        ? 'लॉन में टहलें, पठन सत्र का अनुभव लें या विद्यालय के अगले समारोह में शामिल हों। कार्यालय से भेंट निर्धारित की जा सकती है।'
                        : 'Walk the lawns, sit in on a reading hour, or join us for the next school function. Visits can be booked with the school office.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => openLightbox(0)}
                      className="inline-flex items-center gap-2 font-dm text-[15px] font-bold text-[#18794a] hover:text-[#11603a] transition-colors"
                    >
                      <span>{isHi ? 'गैलरी देखें' : 'See the gallery'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Right 8 Cols: 8-Tile Skewed Gold-Bordered Campus Mosaic */}
                <div className="lg:col-span-8 space-y-4 sm:space-y-5">
                  {/* Top Row: 3 tiles */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 lg:pl-12">
                    <button
                      type="button"
                      onClick={() => openLightbox(0)}
                      className="cim-tile sm:col-span-5 h-[168px] sm:h-[164px] block"
                      aria-label={isHi ? 'सेंट जेवियर्स विद्यालय भवन' : "The proposed St. Xavier's school building"}
                    >
                      <img
                        src={cimBuildingImg}
                        alt={isHi ? 'सेंट जेवियर्स विद्यालय भवन' : "The proposed St. Xavier's school building"}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="object-[center_40%]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => openLightbox(1)}
                      className="cim-tile sm:col-span-4 h-[168px] sm:h-[164px] block"
                      aria-label={isHi ? 'लॉन में टहलते विद्यार्थी' : 'Students walking across the lawn'}
                    >
                      <img
                        src={cimLawnImg}
                        alt={isHi ? 'लॉन में टहलते विद्यार्थी' : 'Students walking across the lawn'}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => openLightbox(2)}
                      className="cim-tile sm:col-span-3 h-[168px] sm:h-[164px] block"
                      aria-label={isHi ? 'कक्षा की ओर जाते विद्यार्थी' : 'Three students in green uniforms walking to class'}
                    >
                      <img
                        src={cimWalkImg}
                        alt={isHi ? 'कक्षा की ओर जाते विद्यार्थी' : 'Three students in green uniforms walking to class'}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="object-[center_18%]"
                      />
                    </button>
                  </div>

                  {/* Bottom Grid: 1 Tall Tile + 2x2 Library & Celebrations */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                    <button
                      type="button"
                      onClick={() => openLightbox(3)}
                      className="cim-tile cim-tile-tall sm:col-span-4 h-[290px] sm:h-auto sm:min-h-[378px] block"
                      aria-label={isHi ? 'लॉन में संवाद करते विद्यार्थी' : 'Three students talking on the lawn'}
                    >
                      <img
                        src={cimTrioImg}
                        alt={isHi ? 'लॉन में संवाद करते विद्यार्थी' : 'Three students talking on the lawn'}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </button>

                    <div className="sm:col-span-8 grid grid-cols-2 gap-4 sm:gap-5">
                      <button
                        type="button"
                        onClick={() => openLightbox(4)}
                        className="cim-tile h-[160px] sm:h-[178px] block"
                        aria-label={isHi ? 'पुस्तकालय में अध्ययन' : 'Students reading together in the library'}
                      >
                        <img
                          src={cimLib1Img}
                          alt={isHi ? 'पुस्तकालय में अध्ययन' : 'Students reading together in the library'}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => openLightbox(5)}
                        className="cim-tile h-[160px] sm:h-[178px] block"
                        aria-label={isHi ? 'पुस्तकालय पठन' : 'Students studying in the library'}
                      >
                        <img
                          src={cimLib2Img}
                          alt={isHi ? 'पुस्तकालय पठन' : 'Students studying in the library'}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => openLightbox(6)}
                        className="cim-tile h-[160px] sm:h-[178px] block"
                        aria-label={isHi ? 'पठन घंटा' : 'Library reading hour'}
                      >
                        <img
                          src={cimLib3Img}
                          alt={isHi ? 'पठन घंटा' : 'Library reading hour'}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => openLightbox(7)}
                        className="cim-tile h-[160px] sm:h-[178px] block"
                        aria-label={isHi ? 'विद्यालय समारोह' : 'Students dancing at a school celebration'}
                      >
                        <img
                          src={cimCelebrateImg}
                          alt={isHi ? 'विद्यालय समारोह' : 'Students dancing at a school celebration'}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* Compact Toggle for Live School OS Tools, Leadership & Events (keeps default landing flow faithful to reference) */}
          <div className="bg-[#f4f7f5] border-t border-[#dde5df] py-4">
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-wrap items-center justify-between gap-3">
              <p className="font-dm text-[13px] font-medium text-[#33483d]">
                {isHi
                  ? 'ऑनलाइन प्रवेश फ़ॉर्म, अभिभावक पोर्टल झलक, नेतृत्व एवं आगामी कार्यक्रम'
                  : 'Online admissions form, Parent Portal preview, governance & upcoming events'}
              </p>
              <button
                type="button"
                aria-expanded={campusExtrasOpen}
                onClick={() => setCampusExtrasOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-4 h-[38px] text-[13px] font-semibold rounded-lg bg-white border border-[#cfdad2] text-[#12432d] hover:border-[#18794a] transition-colors whitespace-nowrap"
              >
                <span>
                  {campusExtrasOpen
                    ? isHi
                      ? 'विवरण छिपाएँ'
                      : 'Hide Admissions & Portal'
                    : isHi
                      ? 'प्रवेश फ़ॉर्म एवं पोर्टल खोलें'
                      : 'Open Admissions Form & Portal'}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#18794a] transition-transform ${campusExtrasOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {campusExtrasOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: SNAP_EASE }}
                className="overflow-hidden"
              >
                {/* Live Inquiry Form (DOB + DPDP Consent) & Portal Cards */}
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

                {/* School OS Preview + Governance + Upcoming Events */}
                <section className="bg-white border-t border-[#dde5df] py-14 sm:py-16">
                  <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
                    <div
                      id="portal-preview"
                      className="scroll-mt-[84px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                    >
                      <div className="lg:col-span-4 space-y-4">
                        <p className="font-mono-tabular text-xs font-semibold text-[#18794a] uppercase">
                          {isHi ? 'डिजिटल स्कूल ओएस' : 'School OS Preview'}
                        </p>
                        <h3 className="font-tech-display text-[26px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.08] text-[#12432d]">
                          {isHi ? 'एक ऐप। सब कुछ लाइव।' : 'One app. Always live.'}
                        </h3>
                        <ul className="space-y-2.5 text-sm font-medium text-[#183024]">
                          <li className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[#e6f4ec] text-[#18794a] flex items-center justify-center shrink-0">
                              <Smartphone className="w-4 h-4" />
                            </span>
                            <span>Google · Phone · Student ID</span>
                          </li>
                          <li className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[#e6f4ec] text-[#18794a] flex items-center justify-center shrink-0">
                              <Globe className="w-4 h-4" />
                            </span>
                            <span>{isHi ? 'अंग्रेज़ी एवं हिन्दी' : 'English & Hindi'}</span>
                          </li>
                          <li className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[#e6f4ec] text-[#18794a] flex items-center justify-center shrink-0">
                              <ShieldCheck className="w-4 h-4" />
                            </span>
                            <span>{isHi ? 'SMS व मुद्रित सुविधा' : 'SMS & Print fallback'}</span>
                          </li>
                        </ul>
                        <button
                          type="button"
                          onClick={() => onEnterWorkspace('parent_portal')}
                          className="inline-flex items-center gap-2 px-5 h-[44px] text-sm font-bold rounded-lg text-white bg-[#12432d] hover:bg-[#18794a] transition-colors"
                        >
                          <span>{isHi ? 'पोर्टल खोलें' : 'Launch Portal'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="lg:col-span-8 bg-white border border-[#d5dfd8] rounded-2xl overflow-hidden shadow-[0_18px_42px_-26px_rgba(11,46,32,0.18)]">
                        <div className="px-5 py-3.5 bg-[#f3f7f4] border-b border-[#d5dfd8] flex flex-wrap items-center justify-between gap-3">
                          <span className="font-tech-display text-sm font-bold text-[#12432d]">
                            {isHi ? 'अभिभावक पोर्टल · सैंपल' : 'Parent Portal · Sample'}
                          </span>
                          <div className="inline-flex p-0.5 bg-[#dce5df] rounded-lg" role="tablist">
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
                                    active ? 'bg-white text-[#12432d] shadow-xs' : 'text-[#33483d] hover:text-[#12432d]'
                                  }`}
                                >
                                  {t.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="p-6 min-h-[220px] flex flex-col justify-between gap-4">
                          {portalPreviewTab === 'attendance' && (
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-end justify-between gap-3">
                                <p className="font-tech-display text-xl font-bold text-[#12432d]">
                                  {isHi ? 'आदित्य वर्मा · IX-A' : 'Aaditya Verma · IX-A'}
                                </p>
                                <p className="font-mono-tabular text-2xl font-bold text-[#18794a] leading-none">
                                  94.2%
                                </p>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#e9f0eb] overflow-hidden">
                                <div className="h-full bg-[#18794a] rounded-full" style={{ width: '94.2%' }} />
                              </div>
                              <div className="grid grid-cols-7 gap-1.5">
                                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                                  <div key={`${d}-${i}`} className="text-center text-[10px] font-medium text-[#5d7266]">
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
                                            : 'bg-[#f3f7f4] text-[#5d7266]'
                                    }`}
                                  >
                                    {status === 'O' ? '—' : status}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {portalPreviewTab === 'fees' && (
                            <div className="space-y-3">
                              <div className="flex items-center gap-3 pb-2.5 border-b border-[#e9f0eb]">
                                <Receipt className="w-5 h-5 text-[#18794a]" />
                                <p className="font-mono-tabular text-sm font-bold text-[#12432d]">#SXPS-2026-0142</p>
                              </div>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-[#33483d]">{isHi ? 'मासिक शिक्षण' : 'Monthly Tuition'}</span>
                                  <span className="font-mono-tabular font-semibold">
                                    {formatINR(Math.round((activeFee?.tuitionAnnual ?? 24000) / 12))}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-[#33483d]">{isHi ? 'परीक्षा शुल्क' : 'Exam Fee'}</span>
                                  <span className="font-mono-tabular font-semibold">
                                    {formatINR(activeFee?.examFee ?? 1200)}
                                  </span>
                                </div>
                                <div className="flex justify-between pt-2.5 border-t border-[#d5dfd8] font-bold text-[#18794a]">
                                  <span>{isHi ? 'भुगतान पूर्ण' : 'Paid'}</span>
                                  <span className="font-mono-tabular text-lg">
                                    {formatINR(
                                      Math.round((activeFee?.tuitionAnnual ?? 24000) / 12) +
                                        (activeFee?.examFee ?? 1200)
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          {portalPreviewTab === 'circulars' && (
                            <div className="space-y-2.5">
                              {state.notices.slice(0, 3).map((notice) => (
                                <div
                                  key={notice.id}
                                  className="p-3 rounded-xl bg-[#f7faf8] border border-[#e0e9e3] flex items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <Bell className="w-4 h-4 text-[#18794a] shrink-0" />
                                    <p className="font-dm text-sm font-semibold text-[#12432d] truncate">
                                      {isHi ? notice.titleHi : notice.titleEn}
                                    </p>
                                  </div>
                                  <span className="font-mono-tabular text-[11px] text-[#5d7266] shrink-0">
                                    {formatShortDate(notice.publishedAt)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="pt-2.5 border-t border-[#e9f0eb] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5d7266]">
                            <span className="inline-flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5" />
                              <span>{isHi ? 'सैंपल UI' : 'Sample preview'}</span>
                            </span>
                            <span className="font-mono-tabular">P = Present · A = Absent · H = Holiday</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      id="about"
                      className="scroll-mt-[84px] pt-10 border-t border-[#e0e9e3] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
                    >
                      <div className="lg:col-span-6 space-y-4">
                        <h3 className="font-tech-display text-[24px] sm:text-[28px] font-bold text-[#12432d]">
                          {pickVariantText(spec.aboutSection.titleEn, spec.aboutSection.titleHi, language)}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {leaders.map((leader) => (
                            <div
                              key={leader.name}
                              className="p-3.5 rounded-xl bg-[#f7faf8] border border-[#e0e9e3] flex items-center gap-3"
                            >
                              <div className="w-10 h-10 rounded-lg bg-[#12432d] text-[#f0c75a] font-tech-display text-xs font-bold flex items-center justify-center shrink-0">
                                {getInitials(leader.name)}
                              </div>
                              <div className="min-w-0">
                                <p className="font-tech-display text-[14px] font-bold text-[#12432d] truncate">
                                  {leader.name}
                                </p>
                                <p className="font-mono-tabular text-[11px] text-[#18794a] truncate">
                                  {isHi ? leader.roleHi : leader.roleEn}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-[#4a6556]">
                          {isHi ? 'प्राचार्या:' : 'Principal:'} {cleanPrincipalName} ·{' '}
                          {isHi ? 'संस्थापिका स्मृति: श्रीमती बबली झा' : 'In Remembrance: Smt. Babli Jha'}
                        </p>
                      </div>

                      <div id="events" className="lg:col-span-6 scroll-mt-[84px] space-y-4">
                        <h3 className="font-tech-display text-[24px] sm:text-[28px] font-bold text-[#12432d]">
                          {isHi ? 'आगामी कार्यक्रम एवं परिपत्र' : 'Upcoming Events & Notices'}
                        </h3>
                        <ul className="space-y-2.5">
                          {upcomingEvents.map((ev) => {
                            const badge = splitDateBadge(isHi ? ev.dateHi : ev.dateEn);
                            return (
                              <li
                                key={ev.titleEn}
                                className="p-3 rounded-xl bg-[#f7faf8] border border-[#e0e9e3] flex items-center gap-3.5"
                              >
                                <div className="w-12 h-12 rounded-lg bg-white border border-[#d5dfd8] flex flex-col items-center justify-center shrink-0">
                                  <span className="font-mono-tabular text-sm font-bold text-[#12432d] leading-none">
                                    {badge.day}
                                  </span>
                                  <span className="font-mono-tabular text-[9.5px] font-semibold text-[#18794a] uppercase mt-0.5">
                                    {badge.month}
                                  </span>
                                </div>
                                <p className="font-tech-display text-[14.5px] font-bold text-[#12432d]">
                                  {isHi ? ev.titleHi : ev.titleEn}
                                </p>
                              </li>
                            );
                          })}
                        </ul>
                        {state.notices.slice(0, 2).map((notice) => (
                          <div
                            key={notice.id}
                            className="px-3.5 py-2.5 rounded-xl bg-white border border-[#d5dfd8] flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-dm text-sm font-semibold text-[#12432d] truncate">
                                {isHi ? notice.titleHi : notice.titleEn}
                              </p>
                              <p className="font-mono-tabular text-[11px] text-[#5d7266]">
                                {formatShortDate(notice.publishedAt)} · {formatCircularAudience(notice.audience, language)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onPrint({ type: 'notice', notice })}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d5dfd8] text-xs font-semibold text-[#18794a] hover:bg-[#e6f4ec] whitespace-nowrap shrink-0"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>{isHi ? 'प्रिंट' : 'Print'}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Deep Forest Reference Footer */}
        <footer
          id="contact"
          className="relative bg-[#12432d] cim-arcs-footer text-[#e8f0eb] border-t border-[#21573d]"
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 pb-10 border-b border-white/15">
              <div className="lg:col-span-4 space-y-4">
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-3"
                >
                  <XavierShieldCrest className="w-11 h-12 shrink-0" />
                  <div className="leading-tight">
                    <span className="block font-tech-display text-[17px] font-extrabold text-white uppercase tracking-[0.01em]">
                      {isHi ? 'सेंट जेवियर्स' : "St. Xavier's"}
                    </span>
                    <span className="block font-tech-display text-[17px] font-extrabold text-white uppercase tracking-[0.01em]">
                      {isHi ? 'पब्लिक स्कूल' : 'Public School'}
                    </span>
                    <span className="block font-dm text-[10px] font-semibold tracking-[0.12em] text-[#e2be6d] uppercase mt-0.5">
                      I.T.I. Rampur, Korba
                    </span>
                  </div>
                </a>

                <p className="font-dm text-[13.5px] text-[#d0dfd5]">
                  {isHi
                    ? `वर्ष ${campusFacts.foundedYear} से सशक्त मन और उज्ज्वल भविष्य।`
                    : `Empowering minds, shaping futures since ${campusFacts.foundedYear}.`}
                </p>

                {/* 5 Gold Circular Social Icons */}
                <div className="flex items-center gap-2.5 pt-1">
                  {[
                    {
                      label: "St. Xavier's on Facebook",
                      icon: (
                        <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" fill="currentColor" />
                      ),
                    },
                    {
                      label: "St. Xavier's on Instagram",
                      icon: (
                        <>
                          <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
                          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                          <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
                        </>
                      ),
                    },
                    {
                      label: "St. Xavier's on YouTube",
                      icon: (
                        <>
                          <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
                          <path d="M10 9l5 3-5 3z" fill="#d4b06a" />
                        </>
                      ),
                    },
                    {
                      label: "St. Xavier's on X",
                      icon: (
                        <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                      ),
                    },
                    {
                      label: "St. Xavier's on LinkedIn",
                      icon: (
                        <path
                          d="M5 9h3v11H5zM6.5 4a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM10 9h3v1.6c.5-.9 1.7-1.8 3.4-1.8 3 0 3.6 2 3.6 4.6V20h-3v-5.8c0-1.3-.1-2.7-1.8-2.7s-2.2 1.3-2.2 2.7V20h-3z"
                          fill="currentColor"
                        />
                      ),
                    },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href="#contact"
                      onClick={(e) => e.preventDefault()}
                      aria-label={s.label}
                      className="w-9 h-9 rounded-full bg-[#d4b06a] hover:bg-[#e5c580] text-[#0f3423] flex items-center justify-center transition-colors shrink-0"
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                        {s.icon}
                      </svg>
                    </a>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 space-y-3">
                <h4 className="font-tech-display text-[14.5px] font-bold text-[#e2be6d]">
                  {isHi ? 'पता एवं संपर्क' : 'Visit us'}
                </h4>
                <ul className="space-y-2.5 text-[13.5px] text-[#dbe8df]">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#e2be6d] shrink-0 mt-0.5" />
                    <span>{isHi ? state.config.locationHi : state.config.location}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#e2be6d] shrink-0" />
                    <a href={telHref} className="hover:text-white font-mono-tabular">
                      {cleanPhoneDisplay.trim().startsWith('+') ? cleanPhoneDisplay : `+91 ${cleanPhoneDisplay}`}
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#e2be6d] shrink-0" />
                    <a href={mailHref} className="hover:text-white break-all">
                      {state.config.email || 'info@stxavierskorba.com'}
                    </a>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <h4 className="font-tech-display text-[14.5px] font-bold text-[#e2be6d]">
                  {isHi ? 'त्वरित लिंक' : 'Quick Links'}
                </h4>
                <ul className="space-y-2 text-[13.5px] text-[#dbe8df]">
                  {[
                    { label: isHi ? 'हमारे बारे में' : 'About Us', href: '#about' },
                    { label: isHi ? 'शिक्षा' : 'Academics', href: '#academics' },
                    { label: isHi ? 'प्रवेश' : 'Admissions', href: '#admissions' },
                    { label: isHi ? 'परिसर जीवन' : 'Campus Life', href: '#campus-life' },
                    { label: isHi ? 'समाचार एवं कार्यक्रम' : 'News & Events', href: '#events' },
                  ].map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => handleNavClick(e, link.href)}
                        className="hover:text-[#e2be6d] transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-3 space-y-3">
                <h4 className="font-tech-display text-[14.5px] font-bold text-[#e2be6d]">
                  {isHi ? 'संसाधन' : 'Resources'}
                </h4>
                <ul className="space-y-2 text-[13.5px] text-[#dbe8df]">
                  <li>
                    <a
                      href="https://www.stxavierskorba.com/aesthetika/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#e2be6d] transition-colors"
                    >
                      {isHi ? 'AESTHETIKA ई-पत्रिका' : 'AESTHETIKA e-Magazine'}
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openLightbox(0)}
                      className="hover:text-[#e2be6d] transition-colors"
                    >
                      {isHi ? 'गैलरी' : 'Gallery'}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace('parent_portal')}
                      className="hover:text-[#e2be6d] transition-colors"
                    >
                      {isHi ? 'पोर्टल लॉगिन' : 'Portal Login'}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenDisclosure?.()}
                      className="hover:text-[#e2be6d] text-[#f3d992] font-semibold transition-colors cursor-pointer"
                    >
                      {isHi ? 'अनिवार्य सार्वजनिक प्रकटीकरण' : 'Mandatory Public Disclosure'}
                    </button>
                  </li>
                </ul>

                <div className="pt-2">
                  {newsletterSubscribed ? (
                    <div className="flex items-center gap-2 text-xs text-[#e2be6d]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{isHi ? `${newsletterSubscribed} जुड़ गया।` : `Subscribed: ${newsletterSubscribed}`}</span>
                    </div>
                  ) : (
                    <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-1.5">
                      <div className="flex gap-1.5">
                        <label htmlFor="newsletter-email-motion" className="sr-only">
                          {isHi ? 'ईमेल पता' : 'Email address'}
                        </label>
                        <input
                          id="newsletter-email-motion"
                          type="email"
                          value={newsletterEmail}
                          onChange={(e) => setNewsletterEmail(e.target.value)}
                          placeholder={isHi ? 'ईमेल से जुड़ें' : 'Email updates'}
                          className="flex-1 min-w-0 px-3 h-[38px] text-xs rounded-lg bg-white/8 border border-white/20 text-white placeholder:text-[#b9cfc1] focus:outline-none focus:border-[#d4b06a]"
                        />
                        <button
                          type="submit"
                          disabled={newsletterSaving}
                          aria-label={isHi ? 'सब्सक्राइब करें' : 'Subscribe'}
                          className="inline-flex items-center justify-center px-3 h-[38px] rounded-lg bg-[#d4b06a] hover:bg-[#e5c580] text-[#0f3423] font-bold text-xs disabled:opacity-60 transition-colors shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {newsletterError && <p className="text-[11px] text-rose-300">{newsletterError}</p>}
                    </form>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] text-[#dbe8df]">
              <div className="space-y-0.5 text-left">
                <p className="font-semibold text-[#e2be6d]">
                  {isHi ? 'शिकायत एवं DPDP निवारण अधिकारी:' : 'Grievance & DPDP Redressal Officer:'}{' '}
                  {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).name}
                </p>
                <p className="text-[12px] text-[#c8dacd]">
                  <a href={`mailto:${(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).email}`} className="underline hover:text-white">
                    {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).email}
                  </a>
                  {' · '}
                  <a href={`tel:${(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).phone}`} className="hover:text-white">
                    {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).phone}
                  </a>
                </p>
              </div>
              <p className="text-[11.5px] text-[#c8dacd] max-w-md text-left sm:text-right">
                {isHi
                  ? 'छात्र फ़ोटो/मीडिया: नमूना चित्र प्रदर्शनात्मक हैं। वास्तविक छात्र फ़ोटो सत्यापित अभिभावक सहमति के बिना प्रकाशित नहीं किए जाते।'
                  : 'Sample imagery is illustrative. Real student photographs are published only with verifiable parental consent on record.'}
              </p>
            </div>

            <div className="pt-5 text-center text-[12.5px] text-[#c8dacd]">
              <p>
                {isHi
                  ? `© 2026 सेंट जेवियर्स पब्लिक स्कूल, कोरबा। वेबसाइट डिज़ाइन डेमो: मैट्रिक्स कॉर्पोरेशन।`
                  : "© 2026 St. Xavier's Public School, Korba. Website design demo by "}
                {!isHi && (
                  <span className="text-[#e2be6d] underline underline-offset-4">Matrics Corporation</span>
                )}
                {!isHi && '.'}
              </p>
            </div>
          </div>
        </footer>

        {/* Interactive Campus Video Tour Modal */}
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
              className="fixed inset-0 z-50 bg-[#0b2e20]/90 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setTourOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.22, ease: SNAP_EASE }}
                className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#12432d] border border-[#2b5a43] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-3.5 flex items-center justify-between gap-3 border-b border-white/15">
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
                    className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0b2e20]/85 hover:bg-[#18794a] border border-white/25 text-xs font-semibold text-white transition-colors"
                  >
                    {tourPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{tourPaused ? (isHi ? 'चलाएँ' : 'Play') : isHi ? 'रोकें' : 'Pause'}</span>
                  </button>
                </div>

                <div className="px-5 py-3.5 bg-[#0b2e20] flex flex-wrap items-center justify-between gap-3">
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
                              ? 'bg-[#18794a] text-white border-[#2fa067]'
                              : 'bg-transparent text-[#d0dfd5] border-white/20 hover:border-white/45'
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
                    className="text-xs font-semibold text-[#e2be6d] hover:underline whitespace-nowrap"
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
