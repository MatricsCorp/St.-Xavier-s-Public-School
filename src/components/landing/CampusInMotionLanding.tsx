import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Globe,
  Images,
  Mail,
  MapPin,
  Menu,
  Pause,
  Phone,
  Play,
  Printer,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { MotionConfig, motion, useMotionValueEvent, useScroll } from 'motion/react';
import basketballPosterImg from '../../assets/images/campus_motion_basketball.jpg';
import chemistryPosterImg from '../../assets/images/campus_motion_chemistry.jpg';
import footballPosterImg from '../../assets/images/campus_motion_football.jpg';
import heritageCampusHeroImg from '../../assets/images/sxps_heritage_campus_hero_1797560432341.jpg';
import libraryMonographImg from '../../assets/images/sxps_library_monograph_1797560423765.jpg';
import steamRoboticsLabImg from '../../assets/images/sxps_steam_robotics_lab_1797560425993.jpg';
import { formatCircularAudience } from '../../core/landingHelpers';
import { formatVariantCopy, pickVariantText, type LandingVariantSpec } from '../../core/landingVariants';
import { formatINR } from '../../core/schoolEngine';
import type { LandingController } from '../../hooks/useLandingController';
import type { SchoolStore } from '../../state/useSchoolStore';
import type { NavSection } from '../DashboardView';
import { LandingAdmissionsAndPortals } from '../LandingAdmissionsAndPortals';
import { ResilientImage } from '../LandingModals';
import type { PrintablePayload } from '../PrintableDocumentModal';
import { XavierSunriseCrest } from '../SchoolCrestLogo';

const CAMPUS_MOTION_VIDEO_SRC = '/assets/aistudio/Campus_in_Motion_-_student_activities_demo_8df9123e.mp4';

interface Props {
  controller: LandingController;
  spec: LandingVariantSpec;
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection) => void;
  onPrint: (doc: PrintablePayload) => void;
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

  // Seek on mount, segment switch, or smooth scroll/slider updates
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

  // Play / Pause state & prefers-reduced-motion compliance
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
        // Graceful fallback when browser defers autoplay; poster/frame remains visible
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
        className={`scale-[1.03] origin-center ${className}`}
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
      className={`scale-[1.06] origin-center ${className}`}
    />
  );
}

function VideoThumbnailFrame({
  posterSrc,
  altLabel,
  className = '',
}: {
  posterSrc: string;
  altLabel: string;
  className?: string;
}) {
  return <img src={posterSrc} alt={altLabel} loading="lazy" className={className} />;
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

  // Hero spotlight state: shows crisp still picture first on load; clicking Play or choosing an activity streams the 2.5 MB clip
  const [heroScene, setHeroScene] = useState<'basketball' | 'chemistry' | 'football'>('basketball');
  const [heroPaused, setHeroPaused] = useState(true);
  const [heroVideoActivated, setHeroVideoActivated] = useState(false);

  const heroSegments = {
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
      labelEn: 'Football Ground',
      labelHi: 'फुटबॉल मैदान',
      posterSrc: footballPosterImg,
    },
  };
  const activeHeroSegment = heroSegments[heroScene];

  // Section 2: Practical Science Lab — still poster first, responds to slider or play toggle
  const labSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: labScrollProgress } = useScroll({
    target: labSectionRef,
    offset: ['start end', 'end start'],
  });
  const [labMode, setLabMode] = useState<'scroll' | 'manual' | 'play'>('manual');
  const [labVideoActivated, setLabVideoActivated] = useState(false);
  const [pourProgress, setPourProgress] = useState(46);

  useMotionValueEvent(labScrollProgress, 'change', (latest) => {
    if (labMode !== 'scroll') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const clamped = Math.max(0, Math.min(1, (latest - 0.18) / 0.6));
    setPourProgress(Math.round(clamped * 100));
  });

  const labScrubTime = labMode === 'play' ? null : 4.6 + (pourProgress / 100) * 5.2;
  const reactionStageLabel =
    pourProgress < 30
      ? isHi
        ? 'चरण 01 · विलयन तैयारी'
        : 'Step 01 · Reagent Preparation'
      : pourProgress < 72
        ? isHi
          ? 'चरण 02 · रासायनिक अभिक्रिया'
          : 'Step 02 · Active Reaction'
        : isHi
          ? 'चरण 03 · संकेतक परिणाम'
          : 'Step 03 · Indicator Equilibrium';

  // Section 4: Campus Wings, Grounds & Creative Studios (#campus-life)
  const [wingVideoPlaying, setWingVideoPlaying] = useState(false);
  const campusWings = [
    {
      id: 'computing',
      nameEn: 'Science, Computing & Practical Labs',
      nameHi: 'विज्ञान, कंप्यूटर एवं प्रयोगात्मक लैब',
      type: 'image' as const,
      imageSrc: steamRoboticsLabImg,
      noteEn: `Illustrative preview for our Physics, Chemistry, Biology, and Computer facilities (${campusFacts.labAreaSqm} sq.m. wing).`,
      noteHi: `भौतिकी, रसायन, बायो व कंप्यूटर लैब का प्रदर्शनात्मक दृश्य (${campusFacts.labAreaSqm} वर्ग मी. विंग)।`,
      statEn: `${campusFacts.labsCount} Laboratories · ${campusFacts.labAreaSqm} sq.m.`,
      statHi: `${campusFacts.labsCount} प्रयोगशालाएँ · ${campusFacts.labAreaSqm} वर्ग मी.`,
    },
    {
      id: 'football',
      nameEn: 'Football Turf & Track Athletics',
      nameHi: 'फुटबॉल मैदान एवं एथलेटिक्स',
      type: 'video' as const,
      posterSrc: footballPosterImg,
      start: 10.5,
      end: 12.6,
      noteEn: 'Inter-house football leagues, sprint conditioning, and morning fitness drills (illustrative video clip).',
      noteHi: 'इंटर-हाउस फुटबॉल, दौड़ और प्रातःकालीन शारीरिक प्रशिक्षण (प्रदर्शनात्मक वीडियो)।',
      statEn: 'Inter-House Leagues · Track & Field',
      statHi: 'इंटर-हाउस लीग · एथलेटिक्स प्रशिक्षण',
    },
    {
      id: 'basketball',
      nameEn: 'Basketball Hardcourt & Fitness',
      nameHi: 'बास्केटबॉल कोर्ट एवं फिटनेस',
      type: 'video' as const,
      posterSrc: basketballPosterImg,
      start: 0.2,
      end: 4.2,
      noteEn: 'Outdoor basketball hardcourt for agility training, team strategy, and CBSE cluster athletics (illustrative video clip).',
      noteHi: 'बास्केटबॉल अभ्यास, टीम तालमेल व प्रतियोगिताओं के लिए आउटडोर कोर्ट (प्रदर्शनात्मक वीडियो)।',
      statEn: 'Junior & Senior Squads · Hardcourt',
      statHi: 'जूनियर एवं सीनियर टीम · आउटडोर कोर्ट',
    },
    {
      id: 'arts',
      nameEn: 'School Library & Kathak Studio',
      nameHi: 'पुस्तकालय एवं कथक स्टूडियो',
      type: 'image' as const,
      imageSrc: libraryMonographImg,
      noteEn: 'Illustrative reading hall preview paired with Aesthetika student editorial desk, Kathak, Dance, Painting, Legal Studies, and Psychology.',
      noteHi: 'कथक, नृत्य, चित्रकला, लीगल स्टडीज़ व मनोविज्ञान के साथ पुस्तकालय की प्रदर्शनात्मक झलक।',
      statEn: 'Library & Aesthetika Press',
      statHi: 'पुस्तकालय व एस्थेटिका प्रकाशन',
    },
    {
      id: 'campus',
      nameEn: 'Classrooms & Connected Campus',
      nameHi: 'कक्षाएँ एवं कनेक्टेड परिसर',
      type: 'image' as const,
      imageSrc: heritageCampusHeroImg,
      noteEn: `Illustrative campus view for I.T.I. Rampur, Korba featuring ${campusFacts.classroomsCount} classrooms and digital family communication.`,
      noteHi: `आई.टी.आई. रामपुर परिसर व ${campusFacts.classroomsCount} कक्षाओं की प्रदर्शनात्मक झलक।`,
      statEn: `${campusFacts.classroomsCount} Classrooms · Est. ${campusFacts.foundedYear}`,
      statHi: `${campusFacts.classroomsCount} कक्षाएँ · स्था. ${campusFacts.foundedYear}`,
    },
  ];
  const [selectedWingId, setSelectedWingId] = useState<string>('computing');
  const activeWing = campusWings.find((w) => w.id === selectedWingId) ?? campusWings[0];

  const primaryNavLinks = [
    { href: '#activities', label: isHi ? 'प्रयोगशालाएँ' : 'Labs' },
    { href: '#academics', label: isHi ? 'शिक्षा' : 'Academics' },
    { href: '#campus-life', label: isHi ? 'परिसर' : 'Campus' },
    { href: '#about', label: isHi ? 'विरासत व सूचना' : 'Heritage' },
    { href: '#admissions', label: isHi ? 'प्रवेश' : 'Admissions' },
  ];

  const newElectives = isHi
    ? [
        { name: 'लीगल स्टडीज़ (Legal Studies)', track: 'मानविकी व विधि आधार' },
        { name: 'एंटरप्रेन्योरशिप (Entrepreneurship)', track: 'वाणिज्य एवं व्यवसाय कौशल' },
        { name: 'मनोविज्ञान (Psychology)', track: 'मानविकी एवं परामर्श' },
        { name: 'कथक (Kathak)', track: 'शास्त्रीय नृत्य विधा' },
        { name: 'नृत्य (Dance)', track: 'मंच एवं प्रदर्शन कला' },
        { name: 'चित्रकला (Painting)', track: 'ललित कला एवं डिज़ाइन' },
      ]
    : [
        { name: 'Legal Studies', track: 'Law & Civic Foundations' },
        { name: 'Entrepreneurship', track: 'Commerce & Enterprise' },
        { name: 'Psychology', track: 'Behavioural Science' },
        { name: 'Kathak', track: 'Classical Performing Art' },
        { name: 'Dance', track: 'Choreography & Movement' },
        { name: 'Painting', track: 'Visual & Fine Arts' },
      ];

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#F5F4EE] text-[#0E2F26] overflow-x-clip">
        {/* DESIGN DEMO STRIP */}
        <aside
          aria-label={isHi ? 'डिज़ाइन डेमो सूचना' : 'Design demo notice'}
          className="min-h-8 py-1.5 bg-[#0E2F26] text-[#D3DDD9] px-4 flex items-center justify-center text-center text-[11px] sm:text-xs leading-snug border-b border-white/10"
        >
          <p>
            {isHi
              ? 'मैट्रिक्स कॉर्पोरेशन द्वारा सैंपल डेटा के साथ डिज़ाइन डेमो। यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
              : 'Design demo by Matrics Corporation, with sample data. Not the school’s official website.'}
          </p>
        </aside>

        {/* STRICT 3-ZONE TOP BAR CONTRACT */}
        <header className="sticky top-0 z-30 h-[72px] bg-[#F5F4EE]/95 backdrop-blur-sm border-b border-[#DCDAD0]">
          <div className="max-w-[1200px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-8">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToAnchor('#top');
              }}
              className="flex items-center gap-2 whitespace-nowrap shrink-0 min-w-0"
            >
              <XavierSunriseCrest className="w-7 h-6 sm:w-8 sm:h-7 shrink-0" />
              <span className="font-athletic text-lg sm:text-2xl font-bold tracking-tight text-[#0E2F26]">
                {isHi ? 'सेंट जेवियर्स पब्लिक स्कूल' : "St. Xavier's Public School"}
              </span>
            </a>

            <nav aria-label="Primary School Navigation" className="hidden lg:flex items-center gap-6">
              {primaryNavLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToAnchor(link.href);
                  }}
                  className="text-[13px] font-semibold text-[#334E46] hover:text-[#0E2F26] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onEnterWorkspace('parent_portal')}
                className="inline-flex items-center justify-center px-3 sm:px-4 py-2 text-xs font-bold text-[#F5F4EE] bg-[#0E2F26] hover:bg-[#174639] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
              </button>
              <button
                type="button"
                onClick={() => (mobileNavOpen ? closeMobileNav() : openMobileNav())}
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
                className="lg:hidden p-2 text-[#0E2F26] hover:bg-[#E7E4D8] rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <nav
              aria-label="Mobile School Navigation"
              className="lg:hidden bg-[#F5F4EE] border-b border-[#DCDAD0] px-5 py-4 space-y-1 shadow-lg"
            >
              {primaryNavLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    closeMobileNav();
                    scrollToAnchor(link.href);
                  }}
                  className="block px-3 py-2.5 text-sm font-semibold text-[#0E2F26] hover:bg-[#E7E4D8] rounded-md"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 mt-2 border-t border-[#DCDAD0] grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileNav();
                    onEnterWorkspace('parent_portal');
                  }}
                  className="py-2.5 px-3 text-xs font-bold text-[#0E2F26] border border-[#C9C5B5] bg-white rounded-md min-h-[44px]"
                >
                  {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
                </button>
                <a
                  href="#admissions"
                  onClick={(e) => {
                    e.preventDefault();
                    closeMobileNav();
                    scrollToAnchor('#admissions');
                  }}
                  className="py-2.5 px-3 text-xs font-bold text-[#F5F4EE] bg-[#0E2F26] rounded-md min-h-[44px] flex items-center justify-center"
                >
                  {isHi ? 'प्रवेश 2026-27' : `Admissions ${session}`}
                </a>
              </div>
            </nav>
          )}
        </header>

        <main>
          {/* 1. HERO: ACTIVE KORBA CAMPUS + MANDATORY CBSE DISCLOSURE STRIP */}
          <section className="relative border-b border-[#DCDAD0] bg-[#F5F4EE]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
              <div className="relative rounded-xl overflow-hidden border border-[#DCDAD0] bg-[#0E2F26] min-h-[500px] sm:min-h-[540px] flex flex-col justify-between">
                <ActivitySegmentVideo
                  startTime={activeHeroSegment.start}
                  endTime={activeHeroSegment.end}
                  posterSrc={activeHeroSegment.posterSrc}
                  paused={heroPaused}
                  loadVideo={heroVideoActivated}
                  ariaLabel={`${isHi ? activeHeroSegment.labelHi : activeHeroSegment.labelEn} illustrative preview for St. Xavier's Public School, Korba`}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Measured Daylight Contrast Scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#F5F4EE]/96 via-[#F5F4EE]/82 to-[#F5F4EE]/15 sm:via-[#F5F4EE]/76 lg:to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0E2F26]/85 via-[#0E2F26]/35 to-transparent"
                />

                <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-xl space-y-5">
                  <p className="text-xs font-semibold tracking-wider text-[#0E2F26]/85">
                    {formatVariantCopy(pickVariantText(spec.hero.kickerEn, spec.hero.kickerHi, language), session)}
                  </p>

                  <h1
                    className="font-athletic font-bold tracking-tight text-[#0E2F26] leading-[0.96]"
                    style={{ fontSize: 'clamp(2.75rem, 5.2vw, 4.5rem)' }}
                  >
                    <span className="block">{pickVariantText(spec.hero.headlineLine1En, spec.hero.headlineLine1Hi, language)}</span>
                    <span className="block">{pickVariantText(spec.hero.headlineAccentEn, spec.hero.headlineAccentHi, language)}</span>
                  </h1>

                  <p className="text-sm sm:text-base font-medium text-[#1E3B32] leading-relaxed max-w-[44ch]">
                    {pickVariantText(spec.hero.subtitleEn, spec.hero.subtitleHi, language)}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href="#admissions"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToAnchor('#admissions');
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#0E2F26] bg-[#F2B441] hover:bg-[#E2A12A] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <span>{formatVariantCopy(pickVariantText(spec.hero.primaryCtaEn, spec.hero.primaryCtaHi, language), session)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => scrollToAnchor('#activities')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#0E2F26] hover:bg-[#174639] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <span>{pickVariantText(spec.hero.secondaryCtaEn, spec.hero.secondaryCtaHi, language)}</span>
                    </button>
                  </div>
                </div>

                {/* Live Activity Spotlight Selector */}
                <div className="relative z-10 p-4 sm:px-10 sm:pb-6 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Campus spotlight activity selector">
                    {(['chemistry', 'football', 'basketball'] as const).map((key) => {
                      const seg = heroSegments[key];
                      const selected = heroScene === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setHeroScene(key);
                            setHeroVideoActivated(true);
                            setHeroPaused(false);
                          }}
                          className={`group text-left rounded-md overflow-hidden border transition-all bg-[#0E2F26] w-[116px] sm:w-[138px] ${
                            selected
                              ? 'border-[#F2B441] ring-2 ring-[#F2B441]'
                              : 'border-white/40 hover:border-white opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="h-14 sm:h-16 overflow-hidden bg-[#163D32]">
                            <VideoThumbnailFrame
                              posterSrc={seg.posterSrc}
                              altLabel={isHi ? seg.labelHi : seg.labelEn}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div
                            className={`px-2.5 py-1.5 text-[11px] font-bold truncate ${
                              selected ? 'bg-[#F2B441] text-[#0E2F26]' : 'bg-[#0E2F26] text-white'
                            }`}
                          >
                            {isHi ? seg.labelHi : seg.labelEn}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[11px] text-[#E6ECE9] hidden sm:inline">
                      {isHi ? 'प्रदर्शनात्मक दृश्य (सैंपल)' : 'Illustrative scenes · Computer-generated students'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!heroVideoActivated) {
                          setHeroVideoActivated(true);
                          setHeroPaused(false);
                        } else {
                          setHeroPaused((p) => !p);
                        }
                      }}
                      aria-label={
                        heroPaused
                          ? isHi
                            ? 'वीडियो चलाएँ — campus activity reel'
                            : 'Play video — campus activity reel'
                          : isHi
                            ? 'रोकें — campus activity reel'
                            : 'Pause campus activity reel'
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#0E2F26]/90 hover:bg-[#0E2F26] border border-white/25 rounded-md whitespace-nowrap min-h-[40px]"
                    >
                      {heroPaused ? <Play className="w-3.5 h-3.5 text-[#F2B441]" /> : <Pause className="w-3.5 h-3.5 text-[#F2B441]" />}
                      <span>{heroPaused ? (isHi ? 'वीडियो चलाएँ' : 'Play video') : isHi ? 'रोकें' : 'Pause'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4-COL CBSE MANDATORY DISCLOSURE BAR */}
              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#DCDAD0] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#DCDAD0] rounded-lg">
                {spec.disclosureStrip.map((stat) => (
                  <div key={stat.labelEn} className="px-5 py-4 space-y-1">
                    <dt className="text-[11px] uppercase tracking-wider text-[#526961] font-semibold">
                      {pickVariantText(stat.labelEn, stat.labelHi, language)}
                    </dt>
                    <dd className="font-mono-tabular text-base font-bold text-[#0E2F26]">
                      {pickVariantText(stat.valueEn, stat.valueHi, language)}
                    </dd>
                    <dd className="text-xs text-[#455F56]">{pickVariantText(stat.subEn, stat.subHi, language)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* 2. SCROLL-DRIVEN SCIENCE & 7 STEAM LABORATORIES (#activities) */}
          <section ref={labSectionRef} id="activities" className="scroll-mt-[84px] border-b border-[#DCDAD0] bg-[#0E2F26] text-[#F5F4EE]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Left 7 Cols: Chemistry Practical Frame */}
                <div className="lg:col-span-7 flex flex-col">
                  <div className="relative flex-1 min-h-[280px] sm:min-h-[400px] rounded-xl overflow-hidden border border-[#245245] bg-[#081E18]">
                    <ActivitySegmentVideo
                      startTime={4.6}
                      endTime={10.2}
                      posterSrc={chemistryPosterImg}
                      controlledTime={labScrubTime}
                      paused={labMode !== 'play'}
                      loadVideo={labVideoActivated}
                      ariaLabel="Illustrative preview of students conducting a chemistry reaction"
                      className="w-full h-full lg:h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                    />
                    <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#F5F4EE]">
                      <span className="flex items-center gap-2">
                        <FlaskConical className="w-3.5 h-3.5 text-[#F2B441]" />
                        <span>{reactionStageLabel}</span>
                      </span>
                      <span className="text-[11px] font-normal text-[#B5C6C0]">
                        {isHi ? 'प्रदर्शनात्मक विज्ञान दृश्य' : 'Illustrative preview'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right 5 Cols: Authentic Science Wing & Experiment Stage Selector */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6 py-1">
                  <div className="space-y-4">
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#F2B441]">
                      {isHi ? 'प्रयोगात्मक विज्ञान एवं कंप्यूटर विंग (सैंपल)' : 'Practical Science & Computing Wing (Sample)'}
                    </p>
                    <h2 className="font-athletic text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[0.98]">
                      {isHi ? 'प्रयोग से सिद्धांत तक प्रत्यक्ष विज्ञान' : 'Pour, watch, ask why'}
                    </h2>
                    <p className="text-sm sm:text-base text-[#D3DDD9] leading-relaxed">
                      {isHi
                        ? 'भौतिकी, रसायन, जीव विज्ञान और कंप्यूटर प्रयोगशालाओं में विद्यार्थी स्वयं प्रयोग कर वैज्ञानिक कारण समझते हैं (लैब क्षेत्रफल व विवरण विद्यालय पुष्टि अधीन)।'
                        : 'Dedicated Physics, Chemistry, Biology, and Computer facilities move learners beyond textbooks to observe reactions and build practical understanding (lab specs pending school sign-off).'}
                    </p>

                    {/* Science Experiment Stage Controls */}
                    <div className="pt-2 space-y-3">
                      <label htmlFor="lab-pour-slider" className="block text-xs font-semibold text-[#B5C6C0]">
                        {isHi ? 'प्रयोगशाला अभिक्रिया चरण:' : 'Chemistry practical · Acid–base reaction stage:'}
                      </label>
                      <input
                        id="lab-pour-slider"
                        type="range"
                        min={0}
                        max={100}
                        value={pourProgress}
                        onChange={(e) => {
                          setLabVideoActivated(true);
                          setLabMode('manual');
                          setPourProgress(Number(e.target.value));
                        }}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#F2B441] bg-[#245245]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                        {[
                          { label: isHi ? '01. तैयारी' : '01. Prep', value: 10 },
                          { label: isHi ? '02. अनुमापन' : '02. Titration', value: 50 },
                          { label: isHi ? '03. रंग परिवर्तन' : '03. Equilibrium', value: 92 },
                        ].map((stage) => (
                          <button
                            key={stage.value}
                            type="button"
                            onClick={() => {
                              setLabVideoActivated(true);
                              setLabMode('manual');
                              setPourProgress(stage.value);
                            }}
                            className={`px-2 py-1 rounded transition-colors ${
                              labMode !== 'play' && Math.abs(pourProgress - stage.value) < 18
                                ? 'text-[#F2B441] underline underline-offset-4'
                                : 'text-[#D3DDD9] hover:text-white'
                            }`}
                          >
                            {stage.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setLabVideoActivated(true);
                            setLabMode((m) => (m === 'play' ? 'manual' : 'play'));
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1A4338] text-[#F2B441] hover:bg-[#245245] font-bold whitespace-nowrap"
                        >
                          {labMode === 'play' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          <span>{labMode === 'play' ? (isHi ? 'क्लिप रोकें' : 'Pause clip') : isHi ? 'क्लिप चलाएँ' : 'Play clip'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#245245] space-y-3">
                    <h3 className="font-athletic text-2xl font-bold text-white">
                      {isHi ? `${campusFacts.labsCount} प्रयोगशालाएँ एवं बोर्ड पाठ्यक्रम तैयारी` : `${campusFacts.labsCount} Laboratories & CBSE Curriculum Track`}
                    </h3>
                    <p className="text-sm text-[#D3DDD9] leading-relaxed">
                      {isHi
                        ? 'प्रयोगशाला अध्ययन एवं विज्ञान, वाणिज्य व मानविकी संकायों का संतुलित संयोजन (विवरण विद्यालय पुष्टि अधीन)।'
                        : 'Hands-on laboratory learning supporting core CBSE Science, Commerce & Humanities tracks (programme details managed in School Settings).'}
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToAnchor('#academics')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#0E2F26] bg-[#F2B441] hover:bg-[#E2A12A] rounded-md transition-colors whitespace-nowrap min-h-[42px]"
                    >
                      <span>{isHi ? 'सभी संकाय व विषय देखें' : 'Explore Streams & Subjects'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. ACADEMIC DIRECTORY: STREAMS, 6 NEW CBSE SUBJECTS, AESTHETIKA & EXPANDABLE FEES (#academics) */}
          <section id="academics" className="scroll-mt-[84px] border-b border-[#DCDAD0] bg-white py-14 lg:py-16">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <p className="text-xs uppercase tracking-wider font-bold text-[#0E2F26]">
                    {isHi ? `नर्सरी से कक्षा XII · सीबीएसई पाठ्यक्रम (${campusFacts.cbseAffiliationNo})` : `Academic Curriculum · Nursery – Class XII · CBSE ${campusFacts.cbseAffiliationNo}`}
                  </p>
                  <h2 className="font-athletic text-3xl sm:text-4xl font-bold text-[#0E2F26]">
                    {pickVariantText(spec.academicsSection.titleEn, spec.academicsSection.titleHi, language)}
                  </h2>
                  <p className="text-sm text-[#455F56]">
                    {pickVariantText(spec.academicsSection.subtitleEn, spec.academicsSection.subtitleHi, language)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFeeTable((v) => !v)}
                  aria-expanded={showFeeTable}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#F5F4EE] bg-[#0E2F26] hover:bg-[#174639] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
                >
                  <BookOpen className="w-4 h-4 text-[#F2B441]" />
                  <span>
                    {showFeeTable
                      ? isHi
                        ? 'शुल्क तालिका बंद करें'
                        : 'Hide Fee Schedule'
                      : isHi
                        ? `सत्र ${session} शुल्क तालिका देखें`
                        : `View ${session} Fee Structure`}
                  </span>
                </button>
              </div>

              {/* Asymmetric 12-Col Directory: Streams (5) + Newly Added Subjects (4) + Aesthetika Publication (3) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-5 p-6 rounded-xl bg-[#F5F4EE] border border-[#DCDAD0] flex flex-col justify-between space-y-5">
                  <div className="space-y-2.5">
                    <p className="text-xs font-mono-tabular font-bold text-[#0E2F26]">01. NURSERY – CLASS XII</p>
                    <h3 className="font-athletic text-2xl sm:text-3xl font-bold text-[#0E2F26]">
                      {isHi ? 'संकाय एवं राष्ट्रीय परीक्षा तैयारी' : 'Senior Secondary Streams & Exam Track'}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#455F56] leading-relaxed">
                      {isHi
                        ? 'नर्सरी से उच्चतर माध्यमिक तक अंतर्विषयक शिक्षण, समस्या-समाधान प्रोजेक्ट और राष्ट्रीय स्तर की प्रतियोगी परीक्षाओं के लिए मार्गदर्शन।'
                        : 'Cohesive progression from Nursery through Class XII offering Mathematics, Biology, Commerce, Humanities, and Computer Science backed by interdisciplinary STEAM projects.'}
                    </p>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 pt-4 border-t border-[#DCDAD0] text-xs">
                    <div>
                      <dt className="text-[#526961] font-semibold">{isHi ? 'विज्ञान वर्ग' : 'Science Streams'}</dt>
                      <dd className="font-bold text-[#0E2F26] mt-0.5">{isHi ? 'गणित (PCM) व बायो (PCB)' : 'Mathematics & Biology'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#526961] font-semibold">{isHi ? 'वाणिज्य एवं कला' : 'Commerce & Humanities'}</dt>
                      <dd className="font-bold text-[#0E2F26] mt-0.5">{isHi ? 'लेखा, अर्थशास्त्र व कंप्यूटर' : 'Accounts, Econ & CS'}</dd>
                    </div>
                  </dl>
                </div>

                <div className="lg:col-span-4 p-6 rounded-xl bg-[#F5F4EE] border border-[#DCDAD0] space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-mono-tabular font-bold text-[#0E2F26]">02. CBSE EXPANSION</p>
                    <h3 className="font-athletic text-2xl sm:text-3xl font-bold text-[#0E2F26]">
                      {isHi ? 'छह नए वैकल्पिक विषय' : 'Six Newly Added Electives'}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-1">
                    {newElectives.map((item) => (
                      <div key={item.name} className="pb-2 border-b border-[#E3E0D4]">
                        <p className="text-xs font-bold text-[#0E2F26]">{item.name}</p>
                        <p className="text-[11px] text-[#526961]">{item.track}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-3 p-6 rounded-xl bg-[#0E2F26] text-[#F5F4EE] flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-mono-tabular font-bold text-[#F2B441]">03. AESTHETIKA</p>
                    <h3 className="font-athletic text-2xl sm:text-3xl font-bold text-white">
                      {isHi ? 'एस्थेटिका ई-पत्रिका' : 'Student E-Magazine'}
                    </h3>
                    <p className="text-xs text-[#D3DDD9] leading-relaxed">
                      {isHi
                        ? `${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय के सहयोग से प्रकाशित छात्रों के लेख, कला व विज्ञान प्रोजेक्ट — अंक 9 और 10 ऑनलाइन पढ़ें।`
                        : `Student essays, poetry, artworks, and campus chronicles supported by our ${campusFacts.libraryAreaSqm} sq.m. library — read Volumes 9 and 10 online.`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href="https://fliphtml5.com/hflykm/vqkm/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#0E2F26] bg-[#F2B441] hover:bg-[#E2A12A] rounded transition-colors"
                    >
                      <span>{isHi ? 'अंक 10 पढ़ें' : 'Read Vol. 10'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href="https://fliphtml5.com/espyq/blbw/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#1A4338] hover:bg-[#245245] rounded transition-colors"
                    >
                      <span>{isHi ? 'अंक 9 पढ़ें' : 'Vol. 9'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              {showFeeTable && (
                <div className="rounded-xl border border-[#DCDAD0] bg-[#F5F4EE] p-5 sm:p-6 overflow-x-auto">
                  <p className="text-sm font-bold text-[#0E2F26] mb-3">
                    {isHi
                      ? `वार्षिक शुल्क तालिका (${session}) — नर्सरी से कक्षा 12`
                      : `Annual Tuition & Fee Schedule (${session}) — Nursery through Class XII`}
                  </p>
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#DCDAD0] text-[#455F56]">
                        <th className="py-2 pr-4 font-bold">{isHi ? 'कक्षा' : 'Class'}</th>
                        <th className="py-2 px-3 font-bold text-right">{isHi ? 'प्रवेश' : 'Admission'}</th>
                        <th className="py-2 px-3 font-bold text-right">{isHi ? 'वार्षिक ट्यूशन' : 'Annual Tuition'}</th>
                        <th className="py-2 px-3 font-bold text-right">{isHi ? 'परीक्षा' : 'Exam Fee'}</th>
                        <th className="py-2 pl-3 font-bold text-right">{isHi ? 'किस्त' : 'Plan'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E1D6]">
                      {sortedFeeStructures.map((fs) => (
                        <tr key={fs.id}>
                          <td className="py-2 pr-4 font-bold text-[#0E2F26]">{fs.className}</td>
                          <td className="py-2 px-3 text-right font-mono-tabular text-[#455F56]">{formatINR(fs.admissionFee)}</td>
                          <td className="py-2 px-3 text-right font-mono-tabular font-bold text-[#0E2F26]">{formatINR(fs.tuitionAnnual)}</td>
                          <td className="py-2 px-3 text-right font-mono-tabular text-[#455F56]">{formatINR(fs.examFee)}</td>
                          <td className="py-2 pl-3 text-right capitalize text-[#455F56]">{fs.installmentPlan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {campusFacts.showFeeDisclaimerNote && (
                    <p className="mt-3 pt-2.5 border-t border-[#DCDAD0] text-[11px] text-[#455F56]">
                      {isHi
                        ? 'प्रस्तावनात्मक शुल्क तालिका — अंतिम सत्र शुल्क एवं किस्त सूचना विद्यालय कार्यालय द्वारा जारी परिपत्र के अनुसार मान्य होगी।'
                        : 'Indicative annual schedule for management preview — final session fee circulars and installment timelines are issued directly by the school office.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 4. FUTURE-READY CAMPUS WINGS, SPORTS GROUNDS & REGIONAL TECH ADVANTAGE (#campus-life) */}
          <section id="campus-life" className="scroll-mt-[84px] border-b border-[#DCDAD0] bg-[#F5F4EE] py-14 lg:py-16">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-wider font-bold text-[#0E2F26]">
                      {isHi ? 'प्रस्तावित परिसर झलक · आई.टी.आई. रामपुर, कोरबा' : 'Campus Preview · Labs, Sports & Arts'}
                    </p>
                    <h2 className="font-athletic text-4xl sm:text-5xl font-bold tracking-tight text-[#0E2F26] leading-[0.98]">
                      {isHi ? 'शिक्षण, खेल व कला का एकीकृत प्रांगण' : 'Science, sports & arts on one campus'}
                    </h2>
                    <p className="text-sm text-[#455F56] leading-relaxed">
                      {isHi
                        ? `${campusFacts.classroomsCount} कक्षाएँ, ${campusFacts.labsCount} प्रयोगशालाएँ, पुस्तकालय, कथक-कला स्टूडियो और खेल मैदान।`
                        : `Exploring ${campusFacts.classroomsCount} classrooms, ${campusFacts.labsCount} science & computer labs, reading library, classical arts studios, and outdoor grounds.`}
                    </p>
                  </div>

                  <div className="border-t border-[#DCDAD0]" role="tablist" aria-label="Campus facilities and athletic grounds">
                    {campusWings.map((wing) => {
                      const selected = wing.id === activeWing.id;
                      return (
                        <button
                          key={wing.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => {
                            setSelectedWingId(wing.id);
                            setWingVideoPlaying(false);
                          }}
                          className={`w-full text-left px-4 py-3.5 text-sm font-bold border-b border-[#DCDAD0] transition-colors flex items-center justify-between gap-2 ${
                            selected ? 'bg-[#F2B441] text-[#0E2F26]' : 'bg-transparent text-[#24443B] hover:bg-[#ECEAE0]'
                          }`}
                        >
                          <span>{isHi ? wing.nameHi : wing.nameEn}</span>
                          <span className="text-xs font-mono-tabular opacity-75">→</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col">
                  <motion.div
                    key={activeWing.id}
                    initial={{ opacity: 0.72, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 rounded-xl overflow-hidden border border-[#DCDAD0] bg-white flex flex-col"
                  >
                    <div className="relative flex-1 min-h-[280px] sm:min-h-[380px] bg-[#0E2F26] overflow-hidden">
                      {activeWing.type === 'video' ? (
                        <>
                          <ActivitySegmentVideo
                            key={activeWing.id}
                            startTime={activeWing.start}
                            endTime={activeWing.end}
                            posterSrc={activeWing.posterSrc}
                            paused={!wingVideoPlaying}
                            loadVideo={wingVideoPlaying}
                            ariaLabel={isHi ? activeWing.nameHi : activeWing.nameEn}
                            className="w-full h-full lg:h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setWingVideoPlaying((v) => !v)}
                            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#0E2F26]/90 border border-white/30 rounded-md"
                          >
                            {wingVideoPlaying ? <Pause className="w-3.5 h-3.5 text-[#F2B441]" /> : <Play className="w-3.5 h-3.5 text-[#F2B441]" />}
                            <span>{wingVideoPlaying ? (isHi ? 'रोकें' : 'Pause') : isHi ? 'वीडियो चलाएँ' : 'Play clip'}</span>
                          </button>
                        </>
                      ) : (
                        <ResilientImage
                          src={activeWing.imageSrc}
                          alt={
                            isHi
                              ? `${activeWing.nameHi} का प्रदर्शनात्मक परिसर दृश्य`
                              : `Illustrative campus photograph depicting ${activeWing.nameEn}`
                          }
                          fallbackTitle={activeWing.nameEn}
                          className="w-full h-full lg:h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="p-5 flex flex-wrap items-center justify-between gap-4 bg-white border-t border-[#DCDAD0]">
                      <div className="space-y-0.5 max-w-md">
                        <p className="font-athletic text-xl font-bold text-[#0E2F26]">
                          {isHi ? activeWing.nameHi : activeWing.nameEn}
                        </p>
                        <p className="text-xs text-[#455F56]">{isHi ? activeWing.noteHi : activeWing.noteEn}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-xs font-mono-tabular font-semibold text-[#0E2F26]">
                          {isHi ? activeWing.statHi : activeWing.statEn}
                        </p>
                        <button
                          type="button"
                          onClick={() => openLightbox(0)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0E2F26] bg-[#F5F4EE] hover:bg-[#E7E4D8] border border-[#C9C5B5] rounded transition-colors whitespace-nowrap"
                        >
                          <Images className="w-3.5 h-3.5" />
                          <span>{isHi ? 'प्रदर्शनात्मक गैलरी (4)' : 'Illustrative Gallery (4)'}</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Infrastructure Metrics Row (Pending School Confirmation) */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#DCDAD0] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#DCDAD0] rounded-lg">
                {[
                  {
                    label: isHi ? 'परिसर एवं कक्षाएँ' : 'Campus Area & Rooms',
                    val: `${campusFacts.campusAreaSqm} sq.m.`,
                    sub: isHi ? `${campusFacts.classroomsCount} कक्षाएँ · ${campusFacts.facultyCount} शिक्षक` : `${campusFacts.classroomsCount} Classrooms · ${campusFacts.facultyCount} Faculty`,
                  },
                  {
                    label: isHi ? 'विज्ञान एवं कंप्यूटर विंग' : 'Science & Computing Labs',
                    val: isHi ? `${campusFacts.labsCount} प्रयोगशालाएँ (${campusFacts.labAreaSqm} m²)` : `${campusFacts.labsCount} Labs (${campusFacts.labAreaSqm} sq.m.)`,
                    sub: isHi ? 'भौतिकी, रसायन, बायो व कंप्यूटर लैब' : 'Physics, Chem, Bio & Computer Labs',
                  },
                  {
                    label: isHi ? 'पुस्तकालय व प्रकाशन' : 'Library & Publication',
                    val: isHi ? `${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय` : `${campusFacts.libraryAreaSqm} sq.m. Library`,
                    sub: isHi ? 'एस्थेटिका ई-पत्रिका (अंक 9 एवं 10)' : 'Reading Room & Aesthetika Press',
                  },
                  {
                    label: isHi ? 'अभिभावक संवाद सुविधा' : 'Bilingual Parent Connect',
                    val: isHi ? 'हिन्दी एवं अंग्रेज़ी' : 'Hindi & English Updates',
                    sub: isHi ? 'पोर्टल, मोबाइल/ID व मुद्रित सेवा' : 'Portal, Phone/Student-ID & Circulars',
                  },
                ].map((item) => (
                  <div key={item.label} className="px-5 py-4 space-y-1">
                    <dt className="text-[11px] uppercase tracking-wider text-[#526961] font-semibold">{item.label}</dt>
                    <dd className="font-mono-tabular text-base font-bold text-[#0E2F26]">{item.val}</dd>
                    <dd className="text-xs text-[#455F56]">{item.sub}</dd>
                  </div>
                ))}
              </dl>

              {/* Proposed Digital & Academic Highlights */}
              <div className="rounded-xl border border-[#245245] bg-[#0E2F26] text-[#F5F4EE] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#245245] pb-5">
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="text-xs uppercase tracking-wider font-bold text-[#F2B441]">
                      {isHi ? 'प्रस्तावित डिजिटल पोर्टल एवं शैक्षणिक झलक' : 'Proposed School Highlights · Draft Preview'}
                    </p>
                    <h3 className="font-athletic text-2xl sm:text-3xl font-bold text-white">
                      {isHi
                        ? 'डिजिटल स्कूल पोर्टल, प्रयोगशालाएँ और संकाय एक ही प्रणाली में'
                        : 'Connected Learning, Science Labs & Academic Structure'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('parent_portal')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#0E2F26] bg-[#F2B441] hover:bg-[#E2A12A] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    <span>{isHi ? 'अभिभावक पोर्टल देखें' : 'Experience Parent Portal'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      idx: '01.',
                      titleEn: 'Computing & Practical Science Labs',
                      titleHi: 'कंप्यूटर व प्रयोगात्मक विज्ञान प्रयोगशालाएँ',
                      bodyEn:
                        'Computer workstations alongside Physics, Chemistry, and Biology labs support hands-on practical sessions (equipment details to be confirmed).',
                      bodyHi:
                        'भौतिकी, रसायन व जीव विज्ञान के साथ कंप्यूटर प्रयोगशालाएँ विद्यार्थियों को प्रयोगात्मक अभ्यास से जोड़ती हैं।',
                    },
                    {
                      idx: '02.',
                      titleEn: 'Bilingual Parent Portal & Circulars',
                      titleHi: 'द्विभाषी अभिभावक पोर्टल व परिपत्र',
                      bodyEn:
                        'Homework updates, academic calendars, cultural notices, and Hindi/English SMS support included in the proposed School OS.',
                      bodyHi:
                        'गृहकार्य, परीक्षा कैलेंडर, सांस्कृतिक सूचनाएँ और हिन्दी-अंग्रेज़ी SMS सुविधा प्रस्तावित प्रणाली का हिस्सा हैं।',
                    },
                    {
                      idx: '03.',
                      titleEn: 'Senior Secondary Streams & 6 Electives',
                      titleHi: 'उच्चतर माध्यमिक संकाय व 6 नए विषय',
                      bodyEn:
                        'PCM, PCB, Commerce & Humanities tracks alongside Legal Studies, Entrepreneurship, Psychology, Kathak, Dance & Painting (subject to school sign-off).',
                      bodyHi:
                        'गणित, बायो, वाणिज्य व कला संकाय के साथ लीगल स्टडीज़, उद्यमिता, मनोविज्ञान, कथक, नृत्य व चित्रकला (विद्यालय पुष्टि अधीन)।',
                    },
                  ].map((edge) => (
                    <div key={edge.idx} className="space-y-2">
                      <p className="font-mono-tabular text-xs font-bold text-[#F2B441]">{edge.idx}</p>
                      <h4 className="font-athletic text-xl font-bold text-white">{isHi ? edge.titleHi : edge.titleEn}</h4>
                      <p className="text-xs sm:text-sm text-[#D3DDD9] leading-relaxed">{isHi ? edge.bodyHi : edge.bodyEn}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 5. GOVERNANCE, LEADERSHIP, FOUNDER REMEMBRANCE & UPCOMING CIRCULARS (#about / #events) */}
          <section id="about" className="scroll-mt-[84px] border-b border-[#DCDAD0] bg-white py-14 lg:py-16">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-4">
                  <p className="text-xs uppercase tracking-wider font-bold text-[#0E2F26]">
                    {pickVariantText(spec.aboutSection.eyebrowEn, spec.aboutSection.eyebrowHi, language)}
                  </p>
                  <h2 className="font-athletic text-3xl sm:text-4xl font-bold text-[#0E2F26]">
                    {pickVariantText(spec.aboutSection.titleEn, spec.aboutSection.titleHi, language)}
                  </h2>
                  <p className="text-sm text-[#455F56] leading-relaxed">
                    {pickVariantText(spec.aboutSection.leadEn, spec.aboutSection.leadHi, language)}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {leaders.map((leader) => (
                      <div key={leader.name} className="p-4 rounded-lg bg-[#F5F4EE] border border-[#DCDAD0]">
                        <p className="text-[11px] uppercase tracking-wider text-[#526961] font-semibold">
                          {isHi ? leader.roleHi : leader.roleEn}
                        </p>
                        <p className="font-athletic text-xl font-bold text-[#0E2F26] mt-0.5">{leader.name}</p>
                        <p className="text-xs text-[#455F56]">{isHi ? leader.noteHi : leader.noteEn}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-lg bg-[#0E2F26] text-[#F5F4EE] space-y-1">
                    <p className="text-[11px] uppercase tracking-wider font-bold text-[#F2B441]">
                      {isHi ? 'सादर स्मरण · संस्थापिका' : 'In Loving Remembrance · Founder'}
                    </p>
                    <p className="font-athletic text-xl font-bold text-white">
                      {isHi ? campusFacts.founderMemorialNameHi : campusFacts.founderMemorialName}
                    </p>
                    <p className="text-xs text-[#D3DDD9] leading-relaxed">
                      {isHi
                        ? `प्रथम स्थापना वर्ष ${campusFacts.cbseRecordYear} / सीबीएसई अभिलेख ${campusFacts.foundedYear} से रजत जयंती 25वें वर्ष तक (संबद्धता ${campusFacts.affiliationValidUntilHi} तक मान्य)।`
                        : `Honouring founder vision across our 25th anniversary year (CBSE record ${campusFacts.foundedYear}; first opening ${campusFacts.cbseRecordYear}; affiliation valid till ${campusFacts.affiliationValidUntil}).`}
                    </p>
                  </div>
                </div>

                <div id="events" className="lg:col-span-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-athletic text-2xl sm:text-3xl font-bold text-[#0E2F26]">
                      {isHi ? 'आगामी कार्यक्रम एवं परिपत्र' : 'School Calendar & Official Circulars'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace('parent_portal')}
                      className="text-xs font-bold text-[#0E2F26] underline underline-offset-4 whitespace-nowrap"
                    >
                      {isHi ? 'पोर्टल खोलें' : 'Parent Portal'}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {upcomingEvents.slice(0, 3).map((evt) => (
                      <article key={evt.id} className="p-4 rounded-lg bg-[#F5F4EE] border border-[#DCDAD0] space-y-1">
                        <p className="text-xs font-mono-tabular font-bold text-[#0E2F26]">{isHi ? evt.dateHi : evt.dateEn}</p>
                        <h4 className="font-athletic text-xl font-bold text-[#0E2F26]">{isHi ? evt.titleHi : evt.titleEn}</h4>
                        <p className="text-xs text-[#455F56]">{isHi ? evt.descHi : evt.descEn}</p>
                      </article>
                    ))}

                    {state.notices.map((notice) => (
                      <article key={notice.id} className="p-4 rounded-lg bg-[#F5F4EE] border border-[#DCDAD0] space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#526961]">
                          <span className="font-mono-tabular">
                            {notice.publishedAt} · {formatCircularAudience(notice.audience, language)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onPrint({ type: 'notice', notice })}
                            className="inline-flex items-center gap-1 font-bold text-[#0E2F26] hover:underline whitespace-nowrap"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>{isHi ? 'प्रिंट करें' : 'Print Circular'}</span>
                          </button>
                        </div>
                        <h4 className="font-athletic text-xl font-bold text-[#0E2F26]">
                          {isHi && notice.titleHi ? notice.titleHi : notice.titleEn}
                        </h4>
                        <p className="text-xs text-[#455F56] leading-relaxed">
                          {isHi && notice.bodyHi ? notice.bodyHi : notice.bodyEn}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <LandingAdmissionsAndPortals
            store={store}
            isHi={isHi}
            onEnterWorkspace={onEnterWorkspace}
            variantTone={spec.themeTone}
            kickerOverride={formatVariantCopy(pickVariantText(spec.admissionsSection.kickerEn, spec.admissionsSection.kickerHi, language), session)}
            titleOverride={pickVariantText(spec.admissionsSection.titleEn, spec.admissionsSection.titleHi, language)}
            subtitleOverride={pickVariantText(spec.admissionsSection.subtitleEn, spec.admissionsSection.subtitleHi, language)}
          />
        </main>

        {/* DEEP FOREST FOOTER */}
        <footer id="contact" className="bg-[#0E2F26] text-[#E6ECE9]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              <div className="md:col-span-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <XavierSunriseCrest className="w-8 h-7 shrink-0" />
                  <p className="font-athletic text-2xl font-bold text-white">
                    {isHi ? 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा' : "St. Xavier's Public School, Korba"}
                  </p>
                </div>
                <p className="text-xs text-[#B5C6C0] leading-relaxed max-w-sm">
                  {isHi
                    ? `${state.config.foundationName} · सीबीएसई ${campusFacts.cbseAffiliationNo} · विद्यालय कोड ${campusFacts.schoolCode} · स्था. ${campusFacts.foundedYear}।`
                    : `Managed by ${state.config.foundationName} · CBSE Affiliation No. ${campusFacts.cbseAffiliationNo} · School Code ${campusFacts.schoolCode} · Est. ${campusFacts.foundedYear}.`}
                </p>
                <div className="pt-2 space-y-1.5 text-xs text-[#D3DDD9]">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#F2B441] shrink-0 mt-0.5" />
                    <span>{isHi ? state.config.locationHi : state.config.location}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-[#F2B441] shrink-0" />
                    <span>
                      {isHi ? 'प्राचार्या: ' : 'Principal: '}
                      {cleanPrincipalName}
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular">
                    <Phone className="w-3.5 h-3.5 text-[#F2B441] shrink-0" />
                    <a href={telHref} className="hover:text-white underline underline-offset-2">{cleanPhoneDisplay}</a>
                    {state.config.secondaryPhone && (
                      <a href={`tel:+${state.config.secondaryPhone.replace(/\D/g, '')}`} className="hover:text-white underline underline-offset-2">
                        · {state.config.secondaryPhone}
                      </a>
                    )}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Mail className="w-3.5 h-3.5 text-[#F2B441] shrink-0" />
                    <a href={mailHref} className="hover:text-white underline underline-offset-2">{state.config.email}</a>
                  </p>
                  {state.config.website && (
                    <p className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-[#F2B441] shrink-0" />
                      <a href={state.config.website} target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
                        stxavierskorba.com
                      </a>
                    </p>
                  )}
                </div>
              </div>

              <div className="md:col-span-3 space-y-2.5 text-xs">
                <p className="uppercase tracking-wider text-[#B5C6C0] font-bold">
                  {isHi ? 'त्वरित अनुभाग' : 'Sections & Portals'}
                </p>
                <ul className="space-y-2">
                  {primaryNavLinks.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToAnchor(link.href);
                        }}
                        className="text-[#D3DDD9] hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <button type="button" onClick={() => onEnterWorkspace('parent_portal')} className="text-[#F2B441] font-bold hover:text-white">
                      {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4 space-y-3">
                <p className="uppercase tracking-wider text-xs text-[#B5C6C0] font-bold">
                  {isHi ? 'परिसर समाचार बुलेटिन' : 'Campus Dispatch'}
                </p>
                <p className="text-xs text-[#D3DDD9]">
                  {isHi
                    ? 'प्रवेश तिथियाँ, खेल कार्यक्रम व परिपत्र अपने ईमेल पर प्राप्त करें।'
                    : 'Get admissions dates, athletics schedules, and official circulars.'}
                </p>
                {newsletterSubscribed ? (
                  <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#163D32] border border-[#245245] text-xs text-[#F2B441]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{newsletterSubscribed}</span>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-2">
                    <div className="flex items-center gap-2">
                      <label htmlFor="newsletter-email-motion" className="sr-only">
                        {isHi ? 'ईमेल पता' : 'Email address'}
                      </label>
                      <input
                        id="newsletter-email-motion"
                        type="email"
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder={isHi ? 'ईमेल पता...' : 'Email address...'}
                        className="flex-1 min-w-0 px-3 py-2 text-xs text-[#0E2F26] bg-[#F5F4EE] border border-[#DCDAD0] rounded-md focus:outline-none"
                        required
                      />
                      <button
                        type="submit"
                        disabled={newsletterSaving}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#0E2F26] bg-[#F2B441] hover:bg-[#E2A12A] rounded-md whitespace-nowrap shrink-0 min-h-[36px]"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{newsletterSaving ? '...' : isHi ? 'जुड़ें' : 'Subscribe'}</span>
                      </button>
                    </div>
                    {newsletterError && <p role="alert" className="text-xs text-amber-300">{newsletterError}</p>}
                  </form>
                )}
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#1D483C] flex flex-wrap items-center justify-between gap-3 text-xs text-[#B5C6C0]">
              <span>
                {isHi
                  ? 'मैट्रिक्स कॉर्पोरेशन द्वारा डिज़ाइन डेमो। सभी कक्षा, शुल्क, कार्यक्रम तिथियाँ, फ़ोन नंबर व क्षेत्रफल आँकड़े सैंपल/पुष्टिकरण अधीन हैं। यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
                  : 'Design demo by Matrics Corporation, with sample data. Infrastructure figures, leadership names, event dates, and phone numbers are pending confirmation by school management. Not the school’s official website.'}
              </span>
              <span>{state.config.foundationName}</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
