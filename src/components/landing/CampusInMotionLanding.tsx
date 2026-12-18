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
import heritageCampusHeroImg from '../../assets/images/sxps_heritage_campus_hero_1797560432341.jpg';
import libraryMonographImg from '../../assets/images/sxps_library_monograph_1797560423765.jpg';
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
  controlledTime?: number | null;
  paused?: boolean;
  ariaLabel: string;
  className?: string;
}

function ActivitySegmentVideo({
  startTime,
  endTime,
  controlledTime = null,
  paused = false,
  ariaLabel,
  className = '',
}: ActivitySegmentVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);

  // Seek on mount, segment switch, or smooth scroll/slider updates
  useEffect(() => {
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
  }, [startTime, controlledTime]);

  // Play / Pause state & prefers-reduced-motion compliance
  useEffect(() => {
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
        // Graceful fallback when browser defers autoplay; video stays visible at sought frame
      });
    }
  }, [paused, controlledTime, startTime, endTime]);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || controlledTime !== null) return;
    if (vid.currentTime >= endTime || vid.currentTime < startTime - 0.25) {
      vid.currentTime = startTime;
    }
  };

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        className={`bg-gradient-to-br from-[#0E2F26] to-[#1B4B3D] text-[#F5F4EE] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <XavierSunriseCrest className="w-10 h-9 mb-2" />
        <p className="font-athletic text-xl font-bold">{ariaLabel}</p>
        <p className="text-xs text-[#F2B441]">St. Xavier&apos;s Public School · Korba</p>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      src={`${CAMPUS_MOTION_VIDEO_SRC}#t=${startTime}`}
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

function VideoThumbnailFrame({
  timestamp,
  altLabel,
  className = '',
}: {
  timestamp: number;
  altLabel: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const vid = ref.current;
    if (!vid) return;
    const seek = () => {
      try {
        vid.currentTime = timestamp;
      } catch {
        // Ignore seek failure
      }
    };
    if (vid.readyState >= 1) seek();
    else vid.addEventListener('loadedmetadata', seek, { once: true });
  }, [timestamp]);

  if (failed) {
    return (
      <div className={`bg-[#0E2F26] flex items-center justify-center text-[11px] font-bold text-[#F2B441] ${className}`}>
        {altLabel}
      </div>
    );
  }

  return (
    <video
      ref={ref}
      src={`${CAMPUS_MOTION_VIDEO_SRC}#t=${timestamp}`}
      muted
      playsInline
      preload="metadata"
      aria-label={altLabel}
      onError={() => setFailed(true)}
      className={className}
    />
  );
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
  } = controller;

  const session = state.config.activeSession;

  // Hero spotlight state
  const [heroScene, setHeroScene] = useState<'basketball' | 'chemistry' | 'football'>('basketball');
  const [heroPaused, setHeroPaused] = useState(false);

  const heroSegments = {
    basketball: { start: 0.1, end: 4.3, labelEn: 'Basketball Court', labelHi: 'बास्केटबॉल कोर्ट', previewTime: 2.1 },
    chemistry: { start: 4.6, end: 9.8, labelEn: 'Chemistry Lab', labelHi: 'रसायन प्रयोगशाला', previewTime: 6.5 },
    football: { start: 10.6, end: 14.3, labelEn: 'Football Ground', labelHi: 'फुटबॉल मैदान', previewTime: 11.4 },
  };
  const activeHeroSegment = heroSegments[heroScene];

  // Section 2: Practical Science Lab — responds organically to page scroll or direct stage selection
  const labSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: labScrollProgress } = useScroll({
    target: labSectionRef,
    offset: ['start end', 'end start'],
  });
  const [labMode, setLabMode] = useState<'scroll' | 'manual' | 'play'>('scroll');
  const [pourProgress, setPourProgress] = useState(46);

  useMotionValueEvent(labScrollProgress, 'change', (latest) => {
    if (labMode !== 'scroll') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Map core viewport pass (0.18 -> 0.78) cleanly across the full chemical reaction (0% -> 100%)
    const clamped = Math.max(0, Math.min(1, (latest - 0.18) / 0.6));
    setPourProgress(Math.round(clamped * 100));
  });

  const labScrubTime = labMode === 'play' ? null : 4.6 + (pourProgress / 100) * 4.8;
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

  // Section 4: Campus Sports Grounds & Creative Wings (#campus-life)
  const campusWings = [
    {
      id: 'football',
      nameEn: 'Football & Athletics Ground',
      nameHi: 'फुटबॉल एवं एथलेटिक्स मैदान',
      type: 'video' as const,
      start: 10.6,
      end: 14.3,
      noteEn: 'Inter-house football leagues, sprint tracks, and morning physical drills on our open I.T.I. Rampur turf.',
      noteHi: 'आई.टी.आई. रामपुर के खुले मैदान में इंटर-हाउस फुटबॉल, दौड़ और प्रातःकालीन शारीरिक प्रशिक्षण।',
      statEn: 'Nursery – Class XII · Daily Games Periods',
      statHi: 'नर्सरी – कक्षा XII · नियमित खेल कालांश',
    },
    {
      id: 'basketball',
      nameEn: 'Basketball Hardcourt & Fitness',
      nameHi: 'बास्केटबॉल कोर्ट एवं फिटनेस',
      type: 'video' as const,
      start: 0.2,
      end: 4.2,
      noteEn: 'Dedicated basketball hardcourt for footwork drills, posture coaching, and CBSE cluster tournaments.',
      noteHi: 'बास्केटबॉल अभ्यास, टीम तालमेल और सीबीएसई क्लस्टर प्रतियोगिताओं के लिए समर्पित कोर्ट।',
      statEn: 'Senior & Middle Squads · Outdoor Court',
      statHi: 'जूनियर एवं सीनियर टीम · आउटडोर कोर्ट',
    },
    {
      id: 'science',
      nameEn: '7 Science & Computer Labs',
      nameHi: '7 विज्ञान एवं कंप्यूटर प्रयोगशालाएँ',
      type: 'video' as const,
      start: 4.7,
      end: 9.7,
      noteEn: '135 sq.m. dedicated laboratory block covering Physics, Chemistry, Biology, and Computer Science with safety equipment.',
      noteHi: 'भौतिकी, रसायन, जीव विज्ञान और कंप्यूटर साइंस के लिए 135 वर्ग मी. की 7 सुरक्षित प्रयोगशालाएँ।',
      statEn: '7 Laboratories · 135 sq.m. Block',
      statHi: '7 प्रयोगशालाएँ · 135 वर्ग मी. ब्लॉक',
    },
    {
      id: 'arts',
      nameEn: 'Kathak, Fine Arts & Library',
      nameHi: 'कथक, ललित कला एवं पुस्तकालय',
      type: 'image' as const,
      imageSrc: libraryMonographImg,
      noteEn: 'Kathak, Dance, Painting, Legal Studies, and Psychology paired with our 260 sq.m. library and Ritambhara cultural stage.',
      noteHi: 'कथक, नृत्य, चित्रकला, लीगल स्टडीज़ व मनोविज्ञान के साथ 260 वर्ग मी. पुस्तकालय और ऋतंभरा मंच।',
      statEn: '260 sq.m. Library · Aesthetika Studio',
      statHi: '260 वर्ग मी. पुस्तकालय · एस्थेटिका स्टूडियो',
    },
    {
      id: 'campus',
      nameEn: '62 Classrooms & Korba Campus',
      nameHi: '62 कक्षाएँ एवं कोरबा परिसर',
      type: 'image' as const,
      imageSrc: heritageCampusHeroImg,
      noteEn: '12,909 sq.m. (~3.19-acre) campus in Ward 26/32 with 62 ventilated classrooms, campus internet, and clean sanitation blocks.',
      noteHi: 'वार्ड 26/32 में 12,909 वर्ग मी. परिसर, 62 हवादार कक्षाएँ, इंटरनेट सुविधा और स्वच्छ शौचालय परिसर।',
      statEn: '12,909 sq.m. · 62 Classrooms · Est. 2001',
      statHi: '12,909 वर्ग मी. · 62 कक्षाएँ · स्था. 2001',
    },
  ];
  const [selectedWingId, setSelectedWingId] = useState<string>('football');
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
                    onEnterWorkspace('attendance');
                  }}
                  className="py-2.5 px-3 text-xs font-bold text-[#0E2F26] border border-[#C9C5B5] bg-white rounded-md min-h-[44px]"
                >
                  {isHi ? 'शिक्षक डेस्क' : 'Teacher Desk'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMobileNav();
                    onEnterWorkspace('dashboard');
                  }}
                  className="py-2.5 px-3 text-xs font-bold text-[#F5F4EE] bg-[#0E2F26] rounded-md min-h-[44px]"
                >
                  {isHi ? 'एडमिन स्कूल OS' : 'School Admin'}
                </button>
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
                  paused={heroPaused}
                  ariaLabel={`${isHi ? activeHeroSegment.labelHi : activeHeroSegment.labelEn} at St. Xavier's Public School, Korba`}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Measured Daylight Contrast Scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#F5F4EE]/96 via-[#F5F4EE]/82 to-[#F5F4EE]/15 sm:via-[#F5F4EE]/76 lg:to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0E2F26]/80 via-[#0E2F26]/28 to-transparent"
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
                              timestamp={seg.previewTime}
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

                  <button
                    type="button"
                    onClick={() => setHeroPaused((p) => !p)}
                    aria-label={heroPaused ? 'Play campus activity reel' : 'Pause campus activity reel'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#0E2F26]/90 hover:bg-[#0E2F26] border border-white/25 rounded-md whitespace-nowrap min-h-[40px]"
                  >
                    {heroPaused ? <Play className="w-3.5 h-3.5 text-[#F2B441]" /> : <Pause className="w-3.5 h-3.5 text-[#F2B441]" />}
                    <span>{heroPaused ? (isHi ? 'चलाएँ' : 'Play') : isHi ? 'रोकें' : 'Pause'}</span>
                  </button>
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
          <section ref={labSectionRef} id="activities" className="border-b border-[#DCDAD0] bg-[#0E2F26] text-[#F5F4EE]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Left 7 Cols: Scroll-Synchronized Chemistry Practical Frame */}
                <div className="lg:col-span-7 flex flex-col">
                  <div className="relative flex-1 min-h-[280px] sm:min-h-[400px] rounded-xl overflow-hidden border border-[#245245] bg-[#081E18]">
                    <ActivitySegmentVideo
                      startTime={4.6}
                      endTime={9.7}
                      controlledTime={labScrubTime}
                      paused={false}
                      ariaLabel="Students conducting chemistry indicator experiment in the St. Xavier's Korba laboratory"
                      className="w-full h-full lg:h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 bg-[#F5F4EE]/95 text-[#0E2F26] px-3 py-1.5 rounded-md text-xs font-bold shadow-sm flex items-center gap-2">
                      <FlaskConical className="w-3.5 h-3.5 text-[#0E2F26]" />
                      <span>{reactionStageLabel}</span>
                    </div>
                  </div>
                </div>

                {/* Right 5 Cols: Authentic Science Wing & Experiment Stage Selector */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6 py-1">
                  <div className="space-y-4">
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#F2B441]">
                      {isHi ? 'प्रयोगात्मक विज्ञान एवं STEAM विंग · 135 वर्ग मी.' : 'Practical Science & STEAM Wing · 135 sq.m.'}
                    </p>
                    <h2 className="font-athletic text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[0.98]">
                      {isHi ? 'प्रयोग से सिद्धांत तक प्रत्यक्ष विज्ञान' : 'Pour, watch, ask why'}
                    </h2>
                    <p className="text-sm sm:text-base text-[#D3DDD9] leading-relaxed">
                      {isHi
                        ? 'भौतिकी, रसायन, जीव विज्ञान और कंप्यूटर की सात प्रयोगशालाओं में विद्यार्थी स्वयं प्रयोग कर कारण समझते हैं और राष्ट्रीय परीक्षाओं की नींव मजबूत करते हैं।'
                        : 'Inside our seven dedicated Physics, Chemistry, Biology, and Computer labs, learners move beyond textbooks to observe chemical reactions, test hypotheses, and solve real-world problems.'}
                    </p>

                    {/* Clean Experiment Observation Stage Controls */}
                    <div className="pt-2 space-y-3">
                      <label htmlFor="lab-pour-slider" className="block text-xs font-semibold text-[#B5C6C0]">
                        {isHi ? 'रासायनिक अभिक्रिया चरण देखें:' : 'Inspect reaction progression:'}
                      </label>
                      <input
                        id="lab-pour-slider"
                        type="range"
                        min={0}
                        max={100}
                        value={pourProgress}
                        onChange={(e) => {
                          setLabMode('manual');
                          setPourProgress(Number(e.target.value));
                        }}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#F2B441] bg-[#245245]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                        {[
                          { label: isHi ? 'प्रारंभ' : 'Step 1 · Prep', value: 10 },
                          { label: isHi ? 'मिश्रण' : 'Step 2 · Titration', value: 50 },
                          { label: isHi ? 'परिणाम' : 'Step 3 · Change', value: 92 },
                        ].map((stage) => (
                          <button
                            key={stage.value}
                            type="button"
                            onClick={() => {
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
                          onClick={() => setLabMode((m) => (m === 'play' ? 'scroll' : 'play'))}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1A4338] text-[#F2B441] hover:bg-[#245245] font-bold whitespace-nowrap"
                        >
                          {labMode === 'play' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          <span>{labMode === 'play' ? (isHi ? 'स्क्रॉल पर लौटें' : 'Pause clip') : isHi ? 'क्लिप चलाएँ' : 'Play clip'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#245245] space-y-3">
                    <h3 className="font-athletic text-2xl font-bold text-white">
                      {isHi ? '7 आधुनिक प्रयोगशालाएँ एवं प्रतियोगी तैयारी' : '7 Laboratories & National Exam Preparation'}
                    </h3>
                    <p className="text-sm text-[#D3DDD9] leading-relaxed">
                      {isHi
                        ? 'अंतर्विषयक पाठ्यक्रम, कौशल विकास और जेईई / नीट / ओलंपियाड स्तर की सुव्यवस्थित तैयारी।'
                        : 'Interdisciplinary CBSE curriculum linking laboratory observation with foundational readiness for JEE, NEET, CUET, and national Olympiads.'}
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
          <section id="academics" className="border-b border-[#DCDAD0] bg-white py-14 lg:py-16">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <p className="text-xs uppercase tracking-wider font-bold text-[#0E2F26]">
                    {isHi ? 'नर्सरी से कक्षा XII · सीबीएसई पाठ्यक्रम (3330048)' : 'Academic Curriculum · Nursery – Class XII'}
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
                        : `Inspect ${session} Fee Structure`}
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
                        ? '260 वर्ग मी. पुस्तकालय के सहयोग से प्रकाशित छात्रों के लेख, कला व विज्ञान प्रोजेक्ट — अंक 9 और 10 ऑनलाइन पढ़ें।'
                        : 'Student essays, poetry, artworks, and campus chronicles supported by our 260 sq.m. library — read Volumes 9 and 10 online.'}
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
                </div>
              )}
            </div>
          </section>

          {/* 4. INTERACTIVE CAMPUS GROUNDS, SPORTS & INFRASTRUCTURE (#campus-life) */}
          <section id="campus-life" className="border-b border-[#DCDAD0] bg-[#F5F4EE] py-14 lg:py-16">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-wider font-bold text-[#0E2F26]">
                      {isHi ? '12,909 वर्ग मी. परिसर · आई.टी.आई. रामपुर, कोरबा' : 'Sports, Grounds & Creative Studios'}
                    </p>
                    <h2 className="font-athletic text-4xl sm:text-5xl font-bold tracking-tight text-[#0E2F26] leading-[0.98]">
                      {isHi ? 'खेल मैदान, प्रयोगशाला व कला प्रांगण' : 'Life across every ground and studio'}
                    </h2>
                    <p className="text-sm text-[#455F56] leading-relaxed">
                      {isHi
                        ? 'किसी भी परिसर क्षेत्र को चुनकर हमारे खेल मैदान, विज्ञान प्रयोगशालाएँ, कथक व चित्रकला विंग और 62 कक्षाओं की सुविधाएँ देखें।'
                        : 'Select a campus facility to inspect our sports pitches, hardcourts, science laboratories, Kathak and art studios, and classroom blocks.'}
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
                          onClick={() => setSelectedWingId(wing.id)}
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
                    <div className="relative flex-1 min-h-[280px] sm:min-h-[380px] bg-[#0E2F26]">
                      {activeWing.type === 'video' ? (
                        <ActivitySegmentVideo
                          key={activeWing.id}
                          startTime={activeWing.start}
                          endTime={activeWing.end}
                          ariaLabel={isHi ? activeWing.nameHi : activeWing.nameEn}
                          className="w-full h-full lg:h-full object-cover"
                        />
                      ) : (
                        <ResilientImage
                          src={activeWing.imageSrc}
                          alt={isHi ? activeWing.nameHi : activeWing.nameEn}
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
                          <span>{isHi ? 'फ़ोटो गैलरी (4)' : 'Photo Gallery (4)'}</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Mandatory Infrastructure Disclosure Row */}
              <dl className="grid grid-cols-2 lg:grid-cols-4 border border-[#DCDAD0] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#DCDAD0] rounded-lg">
                {[
                  {
                    label: isHi ? 'परिसर क्षेत्रफल (CBSE)' : 'Disclosed Campus Area',
                    val: '12,909 sq.m.',
                    sub: isHi ? 'लगभग 3.19 एकड़ · I.T.I. रामपुर' : 'I.T.I. Rampur, Korba 495677',
                  },
                  {
                    label: isHi ? 'शिक्षण कक्ष एवं पुस्तकालय' : 'Classrooms & Library',
                    val: isHi ? '62 कक्ष · 260 m²' : '62 Rooms · 260 m²',
                    sub: isHi ? 'इंटरनेट युक्त कक्षाएँ व पठन कक्ष' : '260 sq.m. Library & Internet',
                  },
                  {
                    label: isHi ? 'विज्ञान व कंप्यूटर लैब' : 'Practical Wing',
                    val: isHi ? '7 प्रयोगशालाएँ' : '7 Labs (135 sq.m.)',
                    sub: isHi ? 'भौतिकी, रसायन, बायो व CS' : 'Physics, Chem, Bio & Computers',
                  },
                  {
                    label: isHi ? 'स्वच्छता व CWSN सुविधा' : 'Campus Sanitation',
                    val: '10 + 10 + 1',
                    sub: isHi ? '10 बालिका, 10 बालक, 1 CWSN शौचालय' : "10 Girls' · 10 Boys' · 1 CWSN",
                  },
                ].map((item) => (
                  <div key={item.label} className="px-5 py-4 space-y-1">
                    <dt className="text-[11px] uppercase tracking-wider text-[#526961] font-semibold">{item.label}</dt>
                    <dd className="font-mono-tabular text-base font-bold text-[#0E2F26]">{item.val}</dd>
                    <dd className="text-xs text-[#455F56]">{item.sub}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* 5. GOVERNANCE, LEADERSHIP, FOUNDER REMEMBRANCE & UPCOMING CIRCULARS (#about / #events) */}
          <section id="about" className="border-b border-[#DCDAD0] bg-white py-14 lg:py-16">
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
                      {isHi ? 'स्व. श्रीमती बबली झा' : 'Smt. Babli Jha'}
                    </p>
                    <p className="text-xs text-[#D3DDD9] leading-relaxed">
                      {isHi
                        ? 'प्रथम स्थापना वर्ष 1997 / सीबीएसई अभिलेख 2001 से रजत जयंती 25वें वर्ष तक, यह संस्थान कोरबा के परिवारों को मूल्य-आधारित शिक्षा समर्पित करता है।'
                        : 'Honouring her foundational vision across our 25th anniversary year (CBSE foundation record 2001; first opening 1997; affiliation valid till 31 March 2030).'}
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
                            {notice.publishedAt} · {notice.audience}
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
                    ? 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी · सीबीएसई 3330048 · विद्यालय कोड 15245 · स्था. 2001।'
                    : 'Managed by Korba Development Educational Society · CBSE Affiliation No. 3330048 · School Code 15245 · Est. 2001.'}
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
              <span>© {new Date().getFullYear()} {state.config.schoolName} · {state.config.location}</span>
              <span>{state.config.foundationName}</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
