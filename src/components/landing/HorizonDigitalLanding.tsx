import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  GraduationCap,
  Images,
  LayoutDashboard,
  Mail,
  Menu,
  MessageSquare,
  Pause,
  Phone,
  Play,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Truck,
  Users,
  X,
} from 'lucide-react';
import aerialCampusCleanImg from '../../assets/images/sxps_aerial_campus_clean.jpg';
import heritageCampusHeroImg from '../../assets/images/sxps_heritage_campus_hero_1797560432341.jpg';
import libraryMonographImg from '../../assets/images/sxps_library_monograph_1797560423765.jpg';
import litCampusCleanImg from '../../assets/images/sxps_lit_campus_clean.jpg';
import steamLabImg from '../../assets/images/sxps_steam_robotics_lab_1797560425993.jpg';
import { formatCircularAudience } from '../../core/landingHelpers';
import { formatVariantCopy, pickVariantText, type LandingVariantSpec } from '../../core/landingVariants';
import { formatINR } from '../../core/schoolEngine';
import {
  CAMPUS_BUILDING_ROOMS,
  CAMPUS_GROUND_LABELS,
  computeLitWindowsAtSeconds,
  DEFAULT_ABSENT_ROLLS_7B,
  filterCampusRoomsByQuery,
  SCHOOL_DAY_TIMELINE,
  SCHOOL_OS_FEE_GROUPS,
  SCHOOL_OS_PARENTS_TO_CALL,
  SCHOOL_OS_REPORT_CARDS,
  SCHOOL_OS_SIDE_MENU,
  type SchoolOsNavItem,
  type SchoolRoomCell,
} from '../../core/schoolOsPreview';
import type { LandingController } from '../../hooks/useLandingController';
import type { SchoolStore } from '../../state/useSchoolStore';
import type { NavSection } from '../DashboardView';
import { LandingAdmissionsAndPortals } from '../LandingAdmissionsAndPortals';
import { ResilientImage } from '../LandingModals';
import type { PrintablePayload } from '../PrintableDocumentModal';

interface Props {
  controller: LandingController;
  spec: LandingVariantSpec;
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection) => void;
  onPrint: (doc: PrintablePayload) => void;
}

function CrestPlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border border-dashed border-white/60 text-white/85 font-mona shrink-0 ${
        compact ? 'w-7 h-7 text-[9px]' : 'w-9 h-9 text-[10px]'
      }`}
    >
      crest
    </span>
  );
}

function formatRoomTileParts(label: string): { top: string; bottom?: string } {
  if (label === '11 Commerce') return { top: '11', bottom: 'Commerce' };
  if (label === '11 Humanities') return { top: '11', bottom: 'Humanities' };
  if (label === '11 Computer') return { top: '11', bottom: 'Computer' };
  if (label === '12 Commerce') return { top: '12', bottom: 'Commerce' };
  if (label === '12 Humanities') return { top: '12', bottom: 'Humanities' };
  if (label === '12 Computer') return { top: '12', bottom: 'Computer' };
  if (label.startsWith('11 ') || label.startsWith('12 ') || label.startsWith('Nursery ')) {
    const [first, ...rest] = label.split(' ');
    return { top: first, bottom: rest.join(' ') };
  }
  return { top: label };
}

function SidebarIcon({ id }: { id: SchoolOsNavItem['id'] }) {
  switch (id) {
    case 'today':
      return <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />;
    case 'students':
      return <Users className="w-3.5 h-3.5 shrink-0" />;
    case 'attendance':
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
    case 'fees':
      return <CreditCard className="w-3.5 h-3.5 shrink-0" />;
    case 'exams':
      return <FileText className="w-3.5 h-3.5 shrink-0" />;
    case 'messages':
      return <MessageSquare className="w-3.5 h-3.5 shrink-0" />;
    case 'timetable':
      return <Calendar className="w-3.5 h-3.5 shrink-0" />;
    case 'transport':
      return <Truck className="w-3.5 h-3.5 shrink-0" />;
  }
}

export function HorizonDigitalLanding({ controller, spec, store, onEnterWorkspace, onPrint }: Props) {
  const {
    state,
    language,
    setLanguage,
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
  const onToggleLanguage = () => setLanguage(isHi ? 'en' : 'hi');

  // Section 1: 6-second morning dawn sequence timer (respects reduced motion)
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroElapsedSec, setHeroElapsedSec] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 6.0;
    }
    return 0;
  });

  useEffect(() => {
    if (heroPaused || heroElapsedSec >= 6.0) return;
    const interval = window.setInterval(() => {
      setHeroElapsedSec((prev) => Math.min(6.0, +(prev + 0.14).toFixed(2)));
    }, 140);
    return () => window.clearInterval(interval);
  }, [heroPaused, heroElapsedSec]);

  const heroLitSet = useMemo(() => computeLitWindowsAtSeconds(heroElapsedSec), [heroElapsedSec]);
  const heroLitCount = heroLitSet.size;
  const heroZoomScale = heroElapsedSec >= 6.0 ? 1.02 : 1.09 - (heroElapsedSec / 6.0) * 0.07;
  const heroDawnBrightness = 0.86 + Math.min(1, heroElapsedSec / 6.0) * 0.16;

  // Section 2: One school day (5 stops + interactive 40-student Class 7 B attendance & other 4 stop panels)
  const [activeStopId, setActiveStopId] = useState<(typeof SCHOOL_DAY_TIMELINE)[number]['id']>('morning-bell');
  const [absentRolls7B, setAbsentRolls7B] = useState<number[]>([...DEFAULT_ABSENT_ROLLS_7B]);
  const [attendanceSavedToast, setAttendanceSavedToast] = useState(false);
  const [homeworkSentToast, setHomeworkSentToast] = useState(false);
  const [certificateIssuedToast, setCertificateIssuedToast] = useState(false);
  const [marksApprovedToast, setMarksApprovedToast] = useState(false);

  const toggleAbsentRoll = (roll: number) => {
    setAttendanceSavedToast(false);
    setAbsentRolls7B((prev) => (prev.includes(roll) ? prev.filter((r) => r !== roll) : [...prev, roll].sort((a, b) => a - b)));
  };

  const activeDayStop = SCHOOL_DAY_TIMELINE.find((s) => s.id === activeStopId) ?? SCHOOL_DAY_TIMELINE[0];

  // Section 3: Principal School OS interactive dashboard preview
  const [activeOsTab, setActiveOsTab] = useState<SchoolOsNavItem['id']>('today');
  const [osSearchQuery, setOsSearchQuery] = useState('');
  const [selectedOsRoomId, setSelectedOsRoomId] = useState<string>('12-cs');
  const [remindedRoomIds, setRemindedRoomIds] = useState<string[]>([]);
  const [arrangedSub9B, setArrangedSub9B] = useState(false);
  const [calledParentIds, setCalledParentIds] = useState<string[]>([]);
  const [reportActionIds, setReportActionIds] = useState<string[]>([]);

  const matchingOsRoomIds = useMemo(() => {
    const matches = filterCampusRoomsByQuery(CAMPUS_BUILDING_ROOMS, osSearchQuery);
    return new Set(matches.map((r) => r.id));
  }, [osSearchQuery]);

  const selectedOsRoom: SchoolRoomCell = useMemo(
    () => CAMPUS_BUILDING_ROOMS.find((r) => r.id === selectedOsRoomId) ?? CAMPUS_BUILDING_ROOMS[9],
    [selectedOsRoomId]
  );

  // Section 4: Phone 3 parent tab selector
  const [parentPhoneTab, setParentPhoneTab] = useState<'today' | 'homework' | 'fees' | 'messages'>('today');

  // Section 5 & 7: Mandatory Disclosure drawer
  const [showDisclosurePanel, setShowDisclosurePanel] = useState(false);

  const navItems = [
    { href: '#academics', label: isHi ? 'परिचय' : 'About' },
    { href: '#academics', label: isHi ? 'पाठ्यक्रम' : 'Academics' },
    { href: '#school-day', label: isHi ? 'स्कूल दिवस' : 'School day' },
    { href: '#admissions', label: isHi ? 'प्रवेश' : 'Admissions' },
    { href: '#contact', label: isHi ? 'संपर्क' : 'Contact' },
  ];

  const academicDirectoryRows = isHi
    ? [
        { stage: 'पूर्व-प्राथमिक (Pre-primary)', detail: 'नर्सरी, LKG एवं UKG' },
        { stage: 'प्राथमिक (Primary)', detail: 'कक्षा 1 से कक्षा 5' },
        { stage: 'माध्यमिक (Middle)', detail: 'कक्षा 6 से कक्षा 8' },
        { stage: 'हाई स्कूल (Secondary)', detail: 'कक्षा 9 और 10, सीबीएसई' },
        { stage: 'उच्चतर माध्यमिक (Senior secondary)', detail: 'गणित, जीव विज्ञान, वाणिज्य, मानविकी, कंप्यूटर साइंस' },
        { stage: 'नए विषय (New subjects)', detail: 'लीगल स्टडीज़, उद्यमिता, मनोविज्ञान, कथक, नृत्य, चित्रकला' },
      ]
    : [
        { stage: 'Pre-primary', detail: 'Nursery, LKG and UKG' },
        { stage: 'Primary', detail: 'Class 1 to 5' },
        { stage: 'Middle', detail: 'Class 6 to 8' },
        { stage: 'Secondary', detail: 'Class 9 and 10, CBSE' },
        { stage: 'Senior secondary', detail: 'Mathematics, Biology, Commerce, Humanities, Computer Science' },
        { stage: 'New subjects', detail: 'Legal Studies, Entrepreneurship, Psychology, Kathak, Dance, Painting' },
      ];

  const presentCount7B = 40 - absentRolls7B.length;
  const absentLabelList = absentRolls7B.length > 0 ? absentRolls7B.join(isHi ? ' और ' : ' and ') : null;

  return (
    <div id="top" className="min-h-screen bg-[#fbfdfa] text-[#10261c] font-mona overflow-x-clip">
      {/* SECTION 0: DEMO STRIP (32px, near-black green strip) */}
      <div
        role="note"
        className="h-8 bg-[#061c13] text-[#d3dfd5] px-4 flex items-center justify-center text-center text-[11px] sm:text-xs border-b border-white/10"
      >
        <p className="truncate">
          {isHi
            ? 'मैट्रिक्स कॉर्पोरेशन द्वारा सैंपल डेटा के साथ डिज़ाइन डेमो। यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
            : 'Design demo by Matrics Corporation, with sample data. Not the school’s official website.'}
        </p>
      </div>

      {/* SECTION 1: HERO — THE CAMPUS AT DAWN */}
      <section className="relative min-h-[620px] lg:min-h-[calc(100vh-100px)] bg-[#0b2e20] text-white overflow-hidden flex flex-col justify-between">
        {/* Background Clean 3D Lit-Window Dusk Facade with Dawn Ease-Out Camera */}
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden"
          style={{
            transform: `scale(${heroZoomScale})`,
            filter: `brightness(${heroDawnBrightness})`,
            transition: 'transform 220ms ease-out, filter 220ms ease-out',
          }}
        >
          <img
            src={litCampusCleanImg}
            alt="St. Xavier’s Public School building in the morning, with classroom windows lit"
            className="w-full h-full object-cover object-[66%_52%] sm:object-[62%_50%]"
          />
          {/* Left & bottom dark pine scrims so copy, controls, and bottom bar stay crystal clear */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b2e20]/95 via-[#0b2e20]/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b2e20]/75 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0b2e20] via-[#0b2e20]/90 to-transparent" />
        </div>

        {/* Sticky/Integrated Top Menu inside Hero */}
        <header className="relative z-20 w-full">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 h-[76px] flex items-center justify-between gap-3">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToAnchor('#top');
              }}
              className="flex items-center gap-3 min-w-0"
            >
              <CrestPlaceholder compact />
              <div className="leading-tight min-w-0">
                <span className="block font-hubot text-[15px] sm:text-lg text-white truncate">
                  {isHi ? 'सेंट जेवियर्स पब्लिक स्कूल' : "St. Xavier's Public School"}
                </span>
                <span className="hidden sm:block text-xs text-[#d3dfd5]">
                  {isHi ? 'कोरबा, छत्तीसगढ़' : 'Korba, Chhattisgarh'}
                </span>
              </div>
            </a>

            <nav aria-label="Primary Campus Navigation" className="hidden lg:flex items-center gap-7">
              {navItems.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToAnchor(link.href);
                  }}
                  className="text-[14px] font-medium text-white/90 hover:text-[#ffc862] transition-colors whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={onToggleLanguage}
                className="text-[14px] font-medium text-[#ffc862] hover:text-white transition-colors whitespace-nowrap"
              >
                {isHi ? 'English' : 'हिन्दी'}
              </button>
              <button
                type="button"
                onClick={() => onEnterWorkspace('parent_portal')}
                className="inline-flex items-center justify-center px-4 h-[40px] text-[14px] font-semibold text-white border border-white/55 hover:border-white hover:bg-white/10 rounded-[4px] transition-colors whitespace-nowrap"
              >
                {isHi ? 'अभिभावक लॉगिन' : 'Parent login'}
              </button>
            </nav>

            <div className="lg:hidden flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="px-2.5 py-1.5 text-xs font-semibold text-[#ffc862] border border-white/30 rounded-[4px]"
              >
                {isHi ? 'EN' : 'हिन्दी'}
              </button>
              <button
                type="button"
                onClick={() => (mobileNavOpen ? closeMobileNav() : openMobileNav())}
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
                className="p-2 text-white hover:bg-white/10 rounded-[4px] min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <nav
              aria-label="Mobile Navigation"
              className="lg:hidden bg-[#0b2e20]/98 border-y border-white/15 px-5 py-4 space-y-1 shadow-xl"
            >
              {navItems.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    closeMobileNav();
                    scrollToAnchor(link.href);
                  }}
                  className="block px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10 rounded-[4px]"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 mt-2 border-t border-white/15 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileNav();
                    onEnterWorkspace('parent_portal');
                  }}
                  className="flex-1 h-[44px] px-3 text-xs font-semibold text-white border border-white/45 rounded-[4px]"
                >
                  {isHi ? 'अभिभावक लॉगिन' : 'Parent login'}
                </button>
                <a
                  href="#admissions"
                  onClick={(e) => {
                    e.preventDefault();
                    closeMobileNav();
                    scrollToAnchor('#admissions');
                  }}
                  className="flex-1 h-[44px] px-3 text-xs font-semibold text-[#10261c] bg-[#cda643] rounded-[4px] flex items-center justify-center"
                >
                  {isHi ? 'प्रवेश पूछताछ' : 'Ask about admission'}
                </a>
              </div>
            </nav>
          )}
        </header>

        {/* Center-Left Headline, Subtitle, Buttons & Two Building Window Tags */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-16 pt-6 pb-8 flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-5">
              <h1
                className="font-hubot text-white tracking-[-0.015em] leading-[1.03] text-[38px] lg:text-[66px]"
              >
                <span className="block">
                  {pickVariantText(spec.hero.headlineLine1En, spec.hero.headlineLine1Hi, language)}
                </span>
                <span className="block">
                  {pickVariantText(spec.hero.headlineAccentEn, spec.hero.headlineAccentHi, language)}
                </span>
              </h1>

              <p className="font-mona text-[17px] leading-[1.55] text-[#e6efe9] max-w-[46ch]">
                {pickVariantText(spec.hero.subtitleEn, spec.hero.subtitleHi, language)}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <a
                  href="#admissions"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToAnchor('#admissions');
                  }}
                  className="inline-flex items-center justify-center px-6 h-[52px] text-[15px] font-semibold text-[#10261c] bg-[#cda643] hover:bg-[#be9634] rounded-[4px] transition-colors whitespace-nowrap w-full sm:w-auto"
                >
                  {pickVariantText(spec.hero.primaryCtaEn, spec.hero.primaryCtaHi, language)}
                </a>
                <button
                  type="button"
                  onClick={() => scrollToAnchor('#school-day')}
                  className="hidden sm:inline-flex items-center justify-center px-6 h-[52px] text-[15px] font-semibold text-white border border-white/55 bg-[#0b2e20]/30 hover:bg-white/10 rounded-[4px] transition-colors whitespace-nowrap"
                >
                  {pickVariantText(spec.hero.secondaryCtaEn, spec.hero.secondaryCtaHi, language)}
                </button>
              </div>
            </div>

            {/* Right Building Window Tags with thin vertical white stems (hidden on mobile per brief) */}
            <div className="hidden md:block lg:col-span-6 relative h-[220px]">
              <button
                type="button"
                onClick={() => {
                  setSelectedOsRoomId('11-maths');
                  scrollToAnchor('#school-os');
                }}
                className="absolute left-[14%] top-[24%] text-left group"
              >
                <div className="border-l border-white/80 pl-3 pb-16">
                  <p className="text-sm font-semibold text-white group-hover:text-[#ffc862] transition-colors">
                    Class <span className="font-mona">11</span> Maths
                  </p>
                  <p className="text-xs text-[#d3dfd5]">
                    {isHi ? 'उपस्थिति दर्ज' : 'Attendance marked'}
                  </p>
                </div>
                <span className="block -ml-[4px] w-2 h-2 border border-white bg-[#ffc862]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedOsRoomId('12-cs');
                  scrollToAnchor('#school-os');
                }}
                className="absolute right-[6%] top-[10%] text-right group"
              >
                <div className="border-r border-white/80 pr-3 pb-20">
                  <p className="text-sm font-semibold text-white group-hover:text-[#ffc862] transition-colors">
                    Class <span className="font-mona">12</span> Computer
                  </p>
                  <p className="text-xs text-[#d3dfd5]">
                    {isHi ? 'अभी दर्ज नहीं' : 'Not marked yet'}
                  </p>
                </div>
                <span className="block ml-auto -mr-[4px] w-2 h-2 border border-white bg-[#0b2e20]" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar: 50-Window Lit Grid + Live Counter + Scroll Prompt */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-16 pb-6 pt-2 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <div
              className="grid grid-cols-10 gap-[3px] p-1.5 rounded-[4px] bg-[#0b2e20]/75 border border-white/15"
              aria-label="50 classrooms morning lighting grid"
            >
              {CAMPUS_BUILDING_ROOMS.map((room) => {
                const isLit = heroLitSet.has(room.id);
                return (
                  <button
                    key={room.id}
                    type="button"
                    title={`${room.label} — ${isLit ? 'Lit' : 'Not marked yet'}`}
                    aria-label={room.label}
                    onClick={() => {
                      setSelectedOsRoomId(room.id);
                      scrollToAnchor('#school-os');
                    }}
                    className={`w-2.5 h-2 rounded-[1px] ${
                      isLit ? 'bg-[#ffc862]' : 'bg-[#163f2e] border border-white/15'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <p className="font-mona text-xs sm:text-sm font-medium text-white">
                {isHi
                  ? `50 में से ${heroLitCount} कक्षाएँ दर्ज (सैंपल डेटा)`
                  : `${heroLitCount} of 50 classes marked (sample data)`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setHeroElapsedSec(0);
                  setHeroPaused(false);
                }}
                aria-label="Replay morning lighting animation"
                title={isHi ? 'दोबारा चलाएँ' : 'Replay morning illumination'}
                className="p-1.5 text-white/75 hover:text-[#ffc862] rounded-[4px] bg-black/25 border border-white/15"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setHeroPaused((p) => !p)}
                aria-label={heroPaused ? 'Play hero animation' : 'Pause hero animation'}
                className="p-1.5 text-white/75 hover:text-[#ffc862] rounded-[4px] bg-black/25 border border-white/15"
              >
                {heroPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToAnchor('#school-day')}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/90 hover:text-[#ffc862] transition-colors"
          >
            <span>{isHi ? 'स्कूल दिवस देखने के लिए स्क्रॉल करें' : 'Scroll to start the school day'}</span>
            <ArrowRight className="w-3.5 h-3.5 rotate-90" />
          </button>
        </div>
      </section>

      {/* SECTION 2: ONE SCHOOL DAY (#school-day — Mist #edf3ec) */}
      <section id="school-day" className="scroll-mt-[68px] bg-[#edf3ec] text-[#10261c] border-b border-[#d3dfd5] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-10">
          <h2 className="font-hubot text-[30px] lg:text-[46px] text-[#10261c] leading-[1.08] max-w-xl">
            {isHi ? 'प्रातःकालीन घंटी से छुट्टी तक एक स्कूल दिवस' : 'One school day, from morning bell to home time'}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left 4 Columns: Vertical 5-Stop Timeline */}
            <div className="lg:col-span-4 space-y-1 order-2 lg:order-1">
              {SCHOOL_DAY_TIMELINE.map((stop, idx) => {
                const selected = stop.id === activeStopId;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => setActiveStopId(stop.id)}
                    className={`w-full text-left p-4 rounded-[6px] transition-colors flex items-start gap-3.5 border ${
                      selected
                        ? 'bg-white border-[#d3dfd5]'
                        : 'bg-transparent border-transparent hover:bg-white/60'
                    }`}
                  >
                    <div className="flex flex-col items-center shrink-0 pt-1">
                      <span
                        className={`w-3.5 h-3.5 rounded-[2px] border transition-colors ${
                          selected ? 'bg-[#ffc862] border-[#0b2e20]' : 'bg-white border-[#7e9689]'
                        }`}
                      />
                      {idx < SCHOOL_DAY_TIMELINE.length - 1 && (
                        <span className="w-px h-10 bg-[#d3dfd5] mt-1.5 hidden sm:block" />
                      )}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <p className="font-hubot text-base text-[#10261c]">
                        <span className="font-mona mr-1.5">{stop.timeLabel}</span>
                        <span>{isHi ? stop.titleHi : stop.titleEn}</span>
                      </p>
                      <p className="text-[14px] text-[#4d6358] leading-[1.45]">
                        {isHi ? stop.descHi : stop.descEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 8 Columns: Isometric Daylight Aerial Campus + Pins + Floating Interactive Stop Panel */}
            <div className="lg:col-span-8 order-1 lg:order-2 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Isometric 3D Aerial Campus with Real HTML Ground Labels & 5 Pins */}
              <div className="xl:col-span-7 relative rounded-[6px] overflow-hidden border border-[#d3dfd5] bg-[#dde6dc] aspect-[4/3]">
                <img
                  src={aerialCampusCleanImg}
                  alt="Aerial daylight view of St. Xavier's Public School campus showing academic block, assembly ground, basketball court, football and cricket ground"
                  className="w-full h-full object-cover object-[56%_36%] scale-[1.15] origin-center"
                />

                {/* Ground zone labels (HTML text overlay) */}
                {CAMPUS_GROUND_LABELS.map((zone) => (
                  <span
                    key={zone.id}
                    style={{ left: `${zone.leftPct}%`, top: `${zone.topPct}%` }}
                    className="hidden sm:block pointer-events-none -translate-x-1/2 -translate-y-1/2 absolute text-[10px] font-medium text-[#10261c] bg-white/75 px-1.5 py-0.5 rounded-[3px] max-w-[130px] text-center leading-tight"
                  >
                    {isHi ? zone.labelHi : zone.labelEn}
                  </span>
                ))}

                {/* Five interactive building pins */}
                {SCHOOL_DAY_TIMELINE.map((stop) => {
                  const active = stop.id === activeStopId;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => setActiveStopId(stop.id)}
                      style={{ left: `${stop.pinLeftPct}%`, top: `${stop.pinTopPct}%` }}
                      className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-[4px] text-xs font-semibold shadow-md transition-all whitespace-nowrap border ${
                        active
                          ? 'bg-[#0b2e20] text-white border-[#cda643] scale-105 z-20'
                          : 'bg-white text-[#10261c] border-[#d3dfd5] hover:border-[#0b2e20] z-10'
                      }`}
                    >
                      <span className="font-mona">{stop.timeLabel}</span>{' '}
                      <span>{isHi ? stop.titleHi : stop.titleEn}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right-Side Floating Panel (connected to active stop pin; supports all 5 stops) */}
              <div className="xl:col-span-5 bg-white rounded-[6px] border border-[#d3dfd5] shadow-[0_14px_38px_rgba(11,46,32,0.12)] p-5 space-y-4">
                {activeDayStop.id === 'morning-bell' && (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-hubot text-lg text-[#10261c]">
                        {isHi ? 'कक्षा ' : 'Class '}
                        <span className="font-mona">7</span> B
                      </h3>
                      <span className="text-xs text-[#4d6358]">{isHi ? 'सैंपल कक्षा' : 'Sample class'}</span>
                    </div>
                    <p className="text-xs text-[#4d6358]">
                      {isHi ? 'अनुपस्थित करने के लिए अनुक्रमांक पर टैप करें' : 'Tap a roll number to mark absent'}
                    </p>

                    {/* 40-Square Attendance Grid (8 cols × 5 rows) */}
                    <div className="grid grid-cols-8 gap-1.5" role="group" aria-label="Class 7 B roll numbers">
                      {Array.from({ length: 40 }, (_, i) => i + 1).map((roll) => {
                        const isAbsent = absentRolls7B.includes(roll);
                        return (
                          <button
                            key={roll}
                            type="button"
                            onClick={() => toggleAbsentRoll(roll)}
                            aria-pressed={isAbsent}
                            aria-label={`Roll ${roll} ${isAbsent ? 'absent' : 'present'}`}
                            className={`h-7 rounded-[3px] font-mona text-[11px] font-semibold transition-colors ${
                              isAbsent
                                ? 'bg-[#0b2e20] text-white'
                                : 'bg-[#ffc862] text-[#10261c] hover:bg-[#f2b84f]'
                            }`}
                          >
                            {roll}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <p className="font-mona text-xs font-semibold text-[#10261c]">
                        {isHi
                          ? `${presentCount7B} उपस्थित, ${absentRolls7B.length} अनुपस्थित`
                          : `${presentCount7B} present, ${absentRolls7B.length} absent`}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAttendanceSavedToast(true)}
                        className="px-3.5 h-[36px] text-xs font-semibold text-white bg-[#0b2e20] hover:bg-[#12402d] rounded-[4px] transition-colors whitespace-nowrap"
                      >
                        {attendanceSavedToast
                          ? isHi
                            ? 'सहेजा गया'
                            : 'Saved'
                          : isHi
                            ? 'उपस्थिति सहेजें'
                            : 'Save attendance'}
                      </button>
                    </div>

                    <p className="pt-2 border-t border-[#d3dfd5] text-xs text-[#4d6358]">
                      {absentLabelList
                        ? isHi
                          ? `अनुक्रमांक ${absentLabelList} के अभिभावकों को संदेश भेजा जाता है।`
                          : `Parents of roll ${absentLabelList} get a message.`
                        : isHi
                          ? 'आज सभी 40 विद्यार्थी कक्षा में उपस्थित हैं।'
                          : 'All 40 students present today.'}
                    </p>
                  </>
                )}

                {activeDayStop.id === 'first-period' && (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-hubot text-lg text-[#10261c]">
                        Class <span className="font-mona">7</span> B · Period <span className="font-mona">1</span>
                      </h3>
                      <span className="text-xs text-[#4d6358]">{isHi ? 'सैंपल कक्षा' : 'Sample class'}</span>
                    </div>
                    <p className="text-xs text-[#4d6358]">
                      {isHi ? 'गृहकार्य व नोट्स हर अभिभावक तक' : 'Homework and notes sent to families'}
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 rounded-[4px] bg-[#edf3ec] border border-[#d3dfd5]">
                        <p className="font-semibold text-[#10261c]">Mathematics · Exercise 7.2</p>
                        <p className="text-[#4d6358]">Questions 1 to 6 in class notebook</p>
                      </div>
                      <div className="p-2.5 rounded-[4px] bg-[#edf3ec] border border-[#d3dfd5]">
                        <p className="font-semibold text-[#10261c]">Hindi · Chapter 4</p>
                        <p className="text-[#4d6358]">कल पेंटिंग के लिए रंग साथ भेजें।</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-medium text-[#1f6b4a]">
                        {homeworkSentToast
                          ? isHi
                            ? 'सभी 38 परिवारों को भेजा गया'
                            : 'Sent to 38 guardians'
                          : isHi
                            ? 'हिन्दी व अंग्रेज़ी में तैयार'
                            : 'Ready in Hindi & English'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setHomeworkSentToast(true)}
                        className="px-3.5 h-[36px] text-xs font-semibold text-white bg-[#0b2e20] hover:bg-[#12402d] rounded-[4px] transition-colors"
                      >
                        {homeworkSentToast ? (isHi ? 'भेजा गया' : 'Sent') : isHi ? 'नोट्स भेजें' : 'Send to parents'}
                      </button>
                    </div>
                  </>
                )}

                {activeDayStop.id === 'school-office' && (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-hubot text-lg text-[#10261c]">
                        {isHi ? 'विद्यालय कार्यालय' : 'School office counter'}
                      </h3>
                      <span className="text-xs text-[#4d6358]">{isHi ? 'सैंपल रसीद' : 'Sample data'}</span>
                    </div>
                    <div className="p-3 rounded-[4px] bg-[#edf3ec] border border-[#d3dfd5] space-y-1 text-xs">
                      <p className="font-mona font-semibold text-[#10261c]">Receipt #SXPS-2026-4108</p>
                      <p className="text-[#4d6358]">Ananya · Class 7 B · December tuition</p>
                      <p className="font-mona text-base font-bold text-[#1f6b4a] pt-0.5">₹6,500 paid</p>
                    </div>
                    <div className="p-3 rounded-[4px] border border-[#d3dfd5] text-xs flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#10261c]">Bonafide & Transfer Certificates</p>
                        <p className="text-[#4d6358]">Sequential log from one counter</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCertificateIssuedToast(true)}
                        className="px-3 h-[34px] text-xs font-semibold text-white bg-[#0b2e20] rounded-[4px] shrink-0"
                      >
                        {certificateIssuedToast ? (isHi ? 'जारी' : 'Issued') : isHi ? 'जारी करें' : 'Issue'}
                      </button>
                    </div>
                  </>
                )}

                {activeDayStop.id === 'exam-hall' && (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-hubot text-lg text-[#10261c]">
                        {isHi ? 'छमाही परीक्षा अंक · 7 B' : 'Half-yearly marks · 7 B'}
                      </h3>
                      <span className="text-xs text-[#4d6358]">{isHi ? 'सैंपल कक्षा' : 'Sample sheet'}</span>
                    </div>
                    <div className="divide-y divide-[#d3dfd5] text-xs">
                      {[
                        { subject: 'Mathematics', score: '91 / 100' },
                        { subject: 'Science', score: '86 / 100' },
                        { subject: 'English', score: '84 / 100' },
                        { subject: 'Hindi', score: '88 / 100' },
                      ].map((row) => (
                        <div key={row.subject} className="py-2 flex items-center justify-between">
                          <span className="font-medium text-[#10261c]">{row.subject}</span>
                          <span className="font-mona font-semibold text-[#1f6b4a]">{row.score}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-[#4d6358]">
                        {marksApprovedToast ? 'Report cards ready' : 'Marks entered once'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setMarksApprovedToast(true)}
                        className="px-3.5 h-[36px] text-xs font-semibold text-white bg-[#0b2e20] rounded-[4px]"
                      >
                        {marksApprovedToast ? (isHi ? 'तैयार' : 'Cards ready') : isHi ? 'कार्ड बनाएँ' : 'Prepare cards'}
                      </button>
                    </div>
                  </>
                )}

                {activeDayStop.id === 'home-time' && (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-hubot text-lg text-[#10261c]">Ananya, Class 7 B</h3>
                      <span className="text-xs text-[#4d6358]">{isHi ? 'अभिभावक झलक' : 'Parent view'}</span>
                    </div>
                    <div className="p-3 rounded-[4px] bg-[#ffc862]/45 border border-[#cda643] space-y-0.5">
                      <p className="text-xs font-semibold text-[#10261c]">In class today</p>
                      <p className="font-mona text-xs text-[#4d6358]">Marked present at 8:06 am</p>
                    </div>
                    <ul className="divide-y divide-[#d3dfd5] text-xs">
                      <li className="py-2 flex items-center justify-between">
                        <span className="font-medium">2 homework tasks</span>
                        <span className="text-[#4d6358]">Maths & Hindi</span>
                      </li>
                      <li className="py-2 flex items-center justify-between">
                        <span className="font-medium">December receipt saved</span>
                        <span className="text-[#1f6b4a] font-semibold">Paid</span>
                      </li>
                      <li className="py-2 flex items-center justify-between">
                        <span className="font-medium">Bus Gate Route 4</span>
                        <span className="font-mona text-[#4d6358]">2:05 pm</span>
                      </li>
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SCHOOL OS (#school-os — Pine green band #0b2e20) */}
      <section id="school-os" className="scroll-mt-[68px] bg-[#0b2e20] text-white pt-16 lg:pt-24 pb-0 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <h2 className="lg:col-span-7 font-hubot text-[30px] lg:text-[46px] text-white leading-[1.08]">
              {pickVariantText(spec.aboutSection.titleEn, spec.aboutSection.titleHi, language)}
            </h2>
            <p className="lg:col-span-5 text-[17px] leading-[1.55] text-[#c7d8ce]">
              {pickVariantText(spec.aboutSection.leadEn, spec.aboutSection.leadHi, language)}
            </p>
          </div>

          {/* Framed School OS Dashboard Preview (runs flush into the bottom of the pine band with warm gold glow) */}
          <div className="rounded-t-[6px] border border-b-0 border-[#cda643]/50 shadow-[0_0_60px_rgba(255,200,98,0.14)] bg-[#edf3ec] text-[#10261c] overflow-hidden flex flex-col md:flex-row">
            {/* Desktop Side Menu (#12402d Pine 2; hidden on phones per brief) */}
            <aside className="hidden md:flex w-[210px] shrink-0 bg-[#12402d] text-white flex-col justify-between p-4 border-r border-white/10">
              <div className="space-y-6">
                <div className="flex items-center gap-2.5 px-1 pt-1">
                  <CrestPlaceholder compact />
                  <div className="leading-tight">
                    <p className="font-hubot text-sm text-white">St. Xavier&apos;s</p>
                    <p className="text-[11px] text-[#b9d0c4]">School OS</p>
                  </div>
                </div>

                <nav aria-label="School OS Demo Sidebar" className="space-y-1">
                  {SCHOOL_OS_SIDE_MENU.map((item) => {
                    const active = item.id === activeOsTab;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveOsTab(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-[4px] transition-colors text-left ${
                          active
                            ? 'bg-[#ffc862] text-[#10261c] font-semibold'
                            : 'text-[#d3dfd5] hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <SidebarIcon id={item.id} />
                        <span className="truncate">{isHi ? item.labelHi : item.labelEn}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <p className="text-[11px] text-[#9eb9ab] px-1 pt-6">
                {isHi ? 'डिज़ाइन डेमो के लिए सैंपल डेटा' : 'Sample data for design demo'}
              </p>
            </aside>

            {/* Right Main Dashboard Canvas */}
            <div className="flex-1 p-4 sm:p-6 space-y-5">
              {/* Dashboard Top Greeting + Search + Language Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-hubot text-xl sm:text-2xl text-[#10261c]">
                    {isHi ? 'सुप्रभात, प्राचार्या जी' : 'Good morning, Principal'}
                  </h3>
                  <p className="font-mona text-xs text-[#4d6358]">Thursday, 17 December 2026</p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-60">
                    <Search className="w-3.5 h-3.5 text-[#4d6358] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={osSearchQuery}
                      onChange={(e) => setOsSearchQuery(e.target.value)}
                      placeholder={isHi ? 'विद्यार्थी या कक्षा खोजें' : 'Find a student or class'}
                      aria-label="Find a student or class in School OS"
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#d3dfd5] rounded-[4px] text-[#10261c] focus:outline-none focus:border-[#0b2e20]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onToggleLanguage}
                    className="px-3 py-1.5 text-xs font-semibold text-[#10261c] bg-white border border-[#d3dfd5] hover:border-[#0b2e20] rounded-[4px] whitespace-nowrap"
                  >
                    {isHi ? 'English' : 'हिन्दी'}
                  </button>
                </div>
              </div>

              {/* Upper 2 Cards: Main 50-Window Building + "Not marked yet" (Visible on desktop & mobile!) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Main Card: 46 of 50 classes have marked attendance */}
                <div className="lg:col-span-8 bg-white rounded-[6px] border border-[#d3dfd5] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-hubot text-sm sm:text-base text-[#10261c]">
                      <span className="font-mona">46</span> of <span className="font-mona">50</span>{' '}
                      {isHi ? 'कक्षाओं ने उपस्थिति दर्ज की है' : 'classes have marked attendance'}
                    </p>
                    <span className="text-xs text-[#4d6358]">
                      {isHi ? 'कक्षा देखने के लिए खिड़की खोलें' : 'Open a window to see the class'}
                    </span>
                  </div>

                  {/* Flat Building Elevation Frame */}
                  <div className="rounded-[6px] bg-[#cf862c] p-2.5 sm:p-3 border border-[#b47120] space-y-2">
                    <p className="text-center font-hubot text-xs tracking-wide text-white">
                      St. Xavier&apos;s Public School
                    </p>

                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
                      {CAMPUS_BUILDING_ROOMS.map((room) => {
                        const lit = room.isMarkedByDefault;
                        const matched = matchingOsRoomIds.has(room.id);
                        const selected = room.id === selectedOsRoom.id;
                        const parts = formatRoomTileParts(room.label);
                        return (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => setSelectedOsRoomId(room.id)}
                            className={`px-1 py-2 min-h-[42px] rounded-[2px] font-mona text-[10px] leading-tight font-semibold text-center flex flex-col items-center justify-center transition-all border ${
                              lit
                                ? 'bg-[#ffc862] text-[#10261c] border-[#df9f32]'
                                : 'bg-[#0b2e20] text-white border-[#061c13]'
                            } ${matched ? '' : 'opacity-30'} ${selected ? 'ring-2 ring-white scale-[1.03]' : ''}`}
                          >
                            <span>{parts.top}</span>
                            {parts.bottom && <span className="text-[8.5px] font-medium">{parts.bottom}</span>}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#10261c] pt-0.5">
                      <span>{isHi ? 'रोशन: दर्ज' : 'Lit: marked'}</span>
                      <span>
                        Selected: <strong>{selectedOsRoom.label}</strong> ·{' '}
                        {isHi ? selectedOsRoom.statusNoteHi : selectedOsRoom.statusNoteEn}
                      </span>
                      <span>{isHi ? 'गहरा: अभी दर्ज नहीं' : 'Dark: not marked yet'}</span>
                    </div>
                  </div>
                </div>

                {/* Right Card: "Not marked yet" */}
                <div className="lg:col-span-4 bg-white rounded-[6px] border border-[#d3dfd5] p-4 sm:p-5 flex flex-col justify-between space-y-3">
                  <h4 className="font-hubot text-base text-[#10261c]">
                    {isHi ? 'अभी दर्ज नहीं' : 'Not marked yet'}
                  </h4>

                  <div className="divide-y divide-[#d3dfd5] text-xs flex-1">
                    {CAMPUS_BUILDING_ROOMS.filter((r) => !r.isMarkedByDefault).map((room) => {
                      const reminded = remindedRoomIds.includes(room.id);
                      return (
                        <div key={room.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#10261c]">
                              {isHi ? `कक्षा ${room.label}` : `Class ${room.label}`}
                            </p>
                            <p className="text-[#4d6358]">{isHi ? room.statusNoteHi : room.statusNoteEn}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setRemindedRoomIds((prev) => (prev.includes(room.id) ? prev : [...prev, room.id]))
                            }
                            className={`px-3 h-[30px] text-[11px] font-semibold rounded-[4px] shrink-0 transition-colors ${
                              reminded
                                ? 'bg-[#1f6b4a] text-white'
                                : 'bg-[#0b2e20] hover:bg-[#12402d] text-white'
                            }`}
                          >
                            {reminded ? (isHi ? 'भेजा गया' : 'Sent') : isHi ? 'स्मरण भेजें' : 'Remind'}
                          </button>
                        </div>
                      );
                    })}

                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#10261c]">
                          {isHi ? 'शिक्षक अवकाश पर: 9 B' : 'Teacher on leave: 9 B'}
                        </p>
                        <p className="text-[#4d6358]">
                          {isHi ? 'कालांश 1 में दो शिक्षक उपलब्ध हैं' : 'Two teachers are free in period 1'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArrangedSub9B(true)}
                        className="px-3 h-[30px] text-[11px] font-semibold rounded-[4px] border border-[#d3dfd5] text-[#10261c] hover:border-[#0b2e20] shrink-0"
                      >
                        {arrangedSub9B ? (isHi ? 'तय किया' : 'Arranged') : isHi ? 'व्यवस्था करें' : 'Arrange'}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#d3dfd5] text-xs">
                    <p className="font-semibold text-[#10261c]">
                      <span className="font-mona">87</span> of <span className="font-mona">90</span> teachers in school
                    </p>
                    <p className="text-[#4d6358]">
                      <span className="font-mona">3</span> on approved leave
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom 3 Management Cards (hidden on <md per brief rule: phones show only building + Not marked yet) */}
              <div className="hidden md:grid grid-cols-3 gap-4 pb-6">
                {/* Fees Collected Card */}
                <div className="bg-white rounded-[6px] border border-[#d3dfd5] p-4 space-y-3">
                  <div>
                    <p className="text-xs text-[#4d6358]">
                      {isHi
                        ? 'दिसंबर में संग्रहित शुल्क (कुल ₹24,60,000 देय में से)'
                        : 'Fees collected in December, of ₹24,60,000 due'}
                    </p>
                    <p className="font-mona text-2xl font-bold text-[#10261c] mt-1">₹18,40,000</p>
                  </div>
                  <div className="space-y-2 text-xs">
                    {SCHOOL_OS_FEE_GROUPS.map((bar) => (
                      <div key={bar.id} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-5 text-[#4d6358] truncate">
                          {isHi ? bar.groupHi : bar.groupEn}
                        </span>
                        <div className="col-span-5 h-2 bg-[#edf3ec] rounded-[2px] overflow-hidden">
                          <div className="h-full bg-[#1f6b4a]" style={{ width: `${bar.percent}%` }} />
                        </div>
                        <span className="col-span-2 text-right font-mona text-[#4d6358]">{bar.percent}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Parents to Call Today Card */}
                <div className="bg-white rounded-[6px] border border-[#d3dfd5] p-4 space-y-2">
                  <h4 className="font-hubot text-base text-[#10261c]">
                    {isHi ? 'आज कॉल करने योग्य अभिभावक' : 'Parents to call today'}
                  </h4>
                  <div className="divide-y divide-[#d3dfd5] text-xs">
                    {SCHOOL_OS_PARENTS_TO_CALL.map((item) => {
                      const called = calledParentIds.includes(item.id);
                      return (
                        <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#10261c]">
                              {item.student}, <span className="font-mona">{item.className}</span>
                            </p>
                            <p className="text-[#4d6358]">{isHi ? item.reasonHi : item.reasonEn}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCalledParentIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]))
                            }
                            className="px-3 h-[30px] text-[11px] font-semibold rounded-[4px] border border-[#d3dfd5] text-[#10261c] hover:border-[#0b2e20] shrink-0"
                          >
                            {called ? (isHi ? 'कॉल दर्ज' : 'Logged') : isHi ? 'कॉल' : 'Call'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Half-Yearly Report Cards Card */}
                <div className="bg-white rounded-[6px] border border-[#d3dfd5] p-4 space-y-2">
                  <h4 className="font-hubot text-base text-[#10261c]">
                    {isHi ? 'छमाही रिपोर्ट कार्ड' : 'Half-yearly report cards'}
                  </h4>
                  <div className="divide-y divide-[#d3dfd5] text-xs">
                    {SCHOOL_OS_REPORT_CARDS.map((card) => {
                      const done = reportActionIds.includes(card.id);
                      return (
                        <div key={card.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#10261c]">{isHi ? card.titleHi : card.titleEn}</p>
                            <p className="text-[#4d6358]">{isHi ? card.subtitleHi : card.subtitleEn}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setReportActionIds((prev) => (prev.includes(card.id) ? prev : [...prev, card.id]))
                            }
                            className="px-3 h-[30px] text-[11px] font-semibold rounded-[4px] border border-[#d3dfd5] text-[#10261c] hover:border-[#0b2e20] shrink-0"
                          >
                            {done ? (isHi ? 'हो गया' : 'Done') : isHi ? card.ctaHi : card.ctaEn}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: ON THE PHONE (Mist #edf3ec background — 3 Phone Mockups) */}
      <section className="bg-[#edf3ec] text-[#10261c] border-b border-[#d3dfd5] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-12">
          <h2 className="font-hubot text-[30px] lg:text-[46px] text-[#10261c] text-center">
            {isHi ? 'शिक्षक और अभिभावक इसे अपने फ़ोन पर चलाते हैं' : 'Teachers and parents use it on their phones'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            {/* Phone 1: Website on a phone */}
            <div className="flex flex-col items-center space-y-4">
              <div className="w-full max-w-[292px] rounded-[28px] border-[6px] border-[#0b2e20] bg-[#0b2e20] text-white shadow-[0_18px_40px_rgba(11,46,32,0.22)] overflow-hidden flex flex-col justify-between min-h-[490px]">
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[#d3dfd5]">
                    <span className="flex items-center gap-1.5 font-semibold text-white">
                      <CrestPlaceholder compact />
                      St. Xavier&apos;s Korba
                    </span>
                    <Menu className="w-4 h-4" />
                  </div>
                  <p className="font-hubot text-[22px] leading-tight text-white">
                    {isHi ? 'हर रोशन खिड़की एक सक्रिय कक्षा है' : 'Every lit window is a class at work'}
                  </p>
                  <p className="text-[11px] leading-relaxed text-[#d3dfd5]">
                    {isHi
                      ? 'जब शिक्षक उपस्थिति दर्ज करते हैं तो खिड़की रोशन होती है।'
                      : 'A window lights up when its teacher marks attendance.'}
                  </p>
                </div>

                <div className="relative h-44 bg-[#072117] overflow-hidden">
                  <img
                    src={litCampusCleanImg}
                    alt="Mobile preview of illuminated St. Xavier's Korba building"
                    className="w-full h-full object-cover object-[68%_46%] scale-[1.22]"
                  />
                </div>

                <div className="p-4 bg-[#0b2e20] space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="grid grid-cols-10 gap-[2px]">
                      {CAMPUS_BUILDING_ROOMS.map((room) => (
                        <span
                          key={room.id}
                          className={`w-1.5 h-1.5 rounded-[1px] ${
                            room.isMarkedByDefault ? 'bg-[#ffc862]' : 'bg-[#2a4d3c]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mona text-[10px] text-[#d3dfd5]">46 of 50 classes marked</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToAnchor('#admissions')}
                    className="w-full h-[40px] text-xs font-semibold text-[#10261c] bg-[#cda643] rounded-[4px]"
                  >
                    {isHi ? 'प्रवेश पूछताछ करें' : 'Ask about admission'}
                  </button>
                </div>
              </div>
              <div className="text-center space-y-0.5">
                <p className="font-hubot text-base text-[#10261c]">
                  {isHi ? 'फ़ोन पर वेबसाइट' : 'Website on a phone'}
                </p>
                <p className="text-sm text-[#4d6358]">
                  {isHi ? 'वही भवन, हल्का संस्करण' : 'Same building, lighter version'}
                </p>
              </div>
            </div>

            {/* Phone 2: Teacher marks attendance */}
            <div className="flex flex-col items-center space-y-4">
              <div className="w-full max-w-[292px] rounded-[28px] border-[6px] border-[#0b2e20] bg-white text-[#10261c] shadow-[0_18px_40px_rgba(11,46,32,0.22)] overflow-hidden flex flex-col justify-between min-h-[490px]">
                <div className="bg-[#0b2e20] text-white p-4">
                  <p className="text-[11px] text-[#d3dfd5]">
                    {isHi ? 'कालांश 1, कक्षा शिक्षक' : 'Period 1, Class teacher'}
                  </p>
                  <p className="font-hubot text-lg text-white">
                    Class <span className="font-mona">7</span> B
                  </p>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1">
                  <p className="text-[11px] text-[#4d6358] leading-snug">
                    {isHi
                      ? 'सभी विद्यार्थी उपस्थित हैं। केवल अनुपस्थित क्रमांक पर टैप करें।'
                      : 'Everyone starts present. Tap only the absent roll numbers.'}
                  </p>

                  <div className="grid grid-cols-5 gap-1.5">
                    {Array.from({ length: 40 }, (_, i) => i + 1).map((roll) => {
                      const absent = absentRolls7B.includes(roll);
                      return (
                        <button
                          key={roll}
                          type="button"
                          onClick={() => toggleAbsentRoll(roll)}
                          className={`h-7 rounded-[3px] font-mona text-[11px] font-semibold transition-colors ${
                            absent ? 'bg-[#0b2e20] text-white' : 'bg-[#ffc862] text-[#10261c]'
                          }`}
                        >
                          {roll}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="px-3.5 py-3 border-t border-[#d3dfd5] flex items-center justify-between gap-2">
                  <div className="font-mona text-[11px] font-semibold leading-tight text-[#10261c]">
                    <p>{presentCount7B} present</p>
                    <p className="text-[#4d6358]">{absentRolls7B.length} absent</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttendanceSavedToast(true)}
                    className="px-3 h-[34px] text-[11px] font-semibold text-white bg-[#0b2e20] rounded-[4px]"
                  >
                    {attendanceSavedToast ? 'Saved' : 'Save attendance'}
                  </button>
                </div>
              </div>
              <div className="text-center space-y-0.5">
                <p className="font-hubot text-base text-[#10261c]">
                  {isHi ? 'शिक्षक उपस्थिति दर्ज करते हैं' : 'Teacher marks attendance'}
                </p>
                <p className="text-sm text-[#4d6358]">
                  {isHi ? 'प्रत्येक अनुपस्थित विद्यार्थी के लिए एक टैप' : 'One tap for each absent student'}
                </p>
              </div>
            </div>

            {/* Phone 3: Parent sees the day */}
            <div className="flex flex-col items-center space-y-4">
              <div className="w-full max-w-[292px] rounded-[28px] border-[6px] border-[#0b2e20] bg-white text-[#10261c] shadow-[0_18px_40px_rgba(11,46,32,0.22)] overflow-hidden flex flex-col justify-between min-h-[490px]">
                <div className="bg-[#0b2e20] text-white p-4">
                  <p className="text-[11px] text-[#d3dfd5]">{isHi ? 'सुप्रभात' : 'Good morning'}</p>
                  <p className="font-hubot text-lg text-white">
                    Ananya, Class <span className="font-mona">7</span> B
                  </p>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1">
                  <div className="p-3 rounded-[4px] bg-[#ffc862]/45 border border-[#cda643]/50 space-y-2">
                    <div>
                      <p className="font-hubot text-sm text-[#10261c]">
                        {isHi ? 'आज कक्षा में उपस्थित' : 'In class today'}
                      </p>
                      <p className="font-mona text-[11px] text-[#4d6358]">Marked present at 8:06 am</p>
                    </div>
                    <div className="grid grid-cols-6 gap-1 text-center font-mona text-[10px]">
                      {[
                        { d: 'Mon', done: true },
                        { d: 'Tue', done: true },
                        { d: 'Wed', done: false },
                        { d: 'Thu', done: true },
                        { d: 'Fri', done: null },
                        { d: 'Sat', done: null },
                      ].map((day) => (
                        <div key={day.d} className="space-y-0.5">
                          <span
                            className={`block h-4 rounded-[2px] ${
                              day.done === true
                                ? 'bg-[#1f6b4a]'
                                : day.done === false
                                  ? 'bg-[#cda643]'
                                  : 'bg-[#d3dfd5]'
                            }`}
                          />
                          <span className="text-[#4d6358]">{day.d}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="divide-y divide-[#d3dfd5] text-xs">
                    <div className={`py-2 ${parentPhoneTab === 'homework' ? 'bg-[#edf3ec] px-2 -mx-2 rounded' : ''}`}>
                      <p className="font-semibold text-[#10261c]">2 homework tasks</p>
                      <p className="text-[#4d6358]">Maths exercise 7.2, Hindi reading</p>
                    </div>
                    <div className="py-2">
                      <p className="font-semibold text-[#10261c]">Report card is ready</p>
                      <p className="text-[#4d6358]">Half-yearly exam</p>
                    </div>
                    <div className={`py-2 ${parentPhoneTab === 'fees' ? 'bg-[#edf3ec] px-2 -mx-2 rounded' : ''}`}>
                      <p className="font-semibold text-[#10261c]">Fees paid for December</p>
                      <p className="text-[#4d6358]">Receipt saved here</p>
                    </div>
                    <div className={`py-2 ${parentPhoneTab === 'messages' ? 'bg-[#edf3ec] px-2 -mx-2 rounded' : ''}`}>
                      <p className="font-semibold text-[#10261c]">Message from class teacher</p>
                      <p className="text-[#4d6358]">कल पेंटिंग के लिए रंग साथ भेजें।</p>
                    </div>
                  </div>
                </div>

                <div className="px-3 py-2.5 border-t border-[#d3dfd5] bg-[#fbfdfa] flex items-center justify-around text-[10px] font-semibold">
                  {(
                    [
                      { id: 'today', label: 'Today' },
                      { id: 'homework', label: 'Homework' },
                      { id: 'fees', label: 'Fees' },
                      { id: 'messages', label: 'Messages' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setParentPhoneTab(t.id)}
                      className={`px-2 py-1 rounded-[4px] ${
                        parentPhoneTab === t.id ? 'bg-[#0b2e20] text-[#ffc862]' : 'text-[#4d6358] hover:text-[#10261c]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-center space-y-0.5">
                <p className="font-hubot text-base text-[#10261c]">
                  {isHi ? 'अभिभावक पूरा दिन देखते हैं' : 'Parent sees the day'}
                </p>
                <p className="text-sm text-[#4d6358]">
                  {isHi ? 'हिन्दी या अंग्रेज़ी में' : 'In Hindi or English'}
                </p>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-[#4d6358]">
            {isHi ? 'मैट्रिक्स कॉर्पोरेशन द्वारा सैंपल डेटा के साथ डिज़ाइन डेमो' : 'Design demo by Matrics Corporation, with sample data'}
          </p>
        </div>
      </section>

      {/* SECTION 5: NURSERY TO CLASS 12 (#academics & #about — Paper #fbfdfa) */}
      <section id="academics" className="scroll-mt-[68px] bg-[#fbfdfa] text-[#10261c] border-b border-[#d3dfd5] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-hubot text-[30px] lg:text-[46px] text-[#10261c] leading-[1.08]">
                {pickVariantText(spec.academicsSection.titleEn, spec.academicsSection.titleHi, language)}
              </h2>
              <p className="font-mona text-[17px] leading-[1.55] text-[#4d6358]">
                {isHi
                  ? 'वर्ष 2001 से कोरबा में गुणवत्तापूर्ण शिक्षा की निरंतर परंपरा।'
                  : 'An enduring legacy of excellence in education, serving Korba since 2001.'}
              </p>
              <p className="font-mona text-[17px] leading-[1.55] text-[#4d6358]">
                {isHi
                  ? 'सीबीएसई संबद्धता 3330048। एक ही परिसर में 90 शिक्षक, 62 कक्षाएँ, 7 प्रयोगशालाएँ व पुस्तकालय। लगभग 1,800 विद्यार्थी।'
                  : 'CBSE affiliation 3330048. 90 teachers, 62 classrooms, 7 laboratories and a library on one campus. About 1,800 students.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFeeTable((v) => !v)}
                  aria-expanded={showFeeTable}
                  className="inline-flex items-center gap-2 px-5 h-[44px] text-sm font-semibold text-white bg-[#0b2e20] hover:bg-[#12402d] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 text-[#ffc862]" />
                  <span>
                    {showFeeTable
                      ? isHi
                        ? 'शुल्क तालिका बंद करें'
                        : 'Hide Fee Schedule'
                      : isHi
                        ? `सत्र ${session} शुल्क तालिका`
                        : `${session} Fee Schedule`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openLightbox(0)}
                  className="inline-flex items-center gap-2 px-5 h-[44px] text-sm font-semibold text-[#10261c] bg-[#edf3ec] hover:bg-[#e1ebe0] border border-[#d3dfd5] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <Images className="w-4 h-4" />
                  <span>{isHi ? 'परिसर गैलरी' : 'Campus Gallery'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 border-t border-[#d3dfd5]">
              {academicDirectoryRows.map((row) => (
                <div
                  key={row.stage}
                  className="py-5 border-b border-[#d3dfd5] grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <p className="sm:col-span-4 font-hubot text-base text-[#10261c]">{row.stage}</p>
                  <p className="sm:col-span-8 text-[17px] leading-[1.55] text-[#4d6358]">{row.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {showFeeTable && (
            <div className="rounded-[6px] border border-[#d3dfd5] bg-[#edf3ec] p-5 sm:p-6 overflow-x-auto">
              <p className="font-hubot text-lg text-[#10261c] mb-3">
                {isHi
                  ? `वार्षिक शुल्क तालिका (${session}) — नर्सरी से कक्षा 12`
                  : `Annual Tuition & Fee Schedule (${session}) — Nursery through Class 12`}
              </p>
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#d3dfd5] text-[#4d6358]">
                    <th className="py-2 pr-4 font-semibold">{isHi ? 'कक्षा' : 'Class'}</th>
                    <th className="py-2 px-3 font-semibold text-right">{isHi ? 'प्रवेश' : 'Admission'}</th>
                    <th className="py-2 px-3 font-semibold text-right">{isHi ? 'वार्षिक ट्यूशन' : 'Annual Tuition'}</th>
                    <th className="py-2 px-3 font-semibold text-right">{isHi ? 'परीक्षा' : 'Exam Fee'}</th>
                    <th className="py-2 pl-3 font-semibold text-right">{isHi ? 'किस्त' : 'Plan'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d3dfd5]">
                  {sortedFeeStructures.map((fs) => (
                    <tr key={fs.id}>
                      <td className="py-2 pr-4 font-semibold text-[#10261c]">{fs.className}</td>
                      <td className="py-2 px-3 text-right font-mona text-[#4d6358]">{formatINR(fs.admissionFee)}</td>
                      <td className="py-2 px-3 text-right font-mona font-semibold text-[#10261c]">{formatINR(fs.tuitionAnnual)}</td>
                      <td className="py-2 px-3 text-right font-mona text-[#4d6358]">{formatINR(fs.examFee)}</td>
                      <td className="py-2 pl-3 text-right capitalize text-[#4d6358]">{fs.installmentPlan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Leadership, Aesthetika E-Magazine, Circulars & Campus Gallery */}
          <div id="about" className="scroll-mt-[68px] pt-8 border-t border-[#d3dfd5] grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#1f6b4a]">
                  {isHi ? 'प्रबंधन एवं एस्थेटिका ई-पत्रिका' : 'Governance & Aesthetika E-Magazine'}
                </p>
                <h3 className="font-hubot text-2xl text-[#10261c]">
                  {isHi ? 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी' : 'Korba Development Educational Society'}
                </h3>
                <p className="text-sm text-[#4d6358]">
                  {isHi
                    ? 'संस्थापिका स्व. श्रीमती बबली झा की स्मृति में · सीबीएसई संबद्धता 31 मार्च 2030 तक'
                    : 'In loving memory of Founder Smt. Babli Jha · CBSE Affiliation valid through 31 March 2030'}
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {leaders.map((leader) => (
                  <div key={leader.name} className="p-3.5 rounded-[6px] bg-[#edf3ec] border border-[#d3dfd5]">
                    <dt className="text-xs text-[#4d6358]">{isHi ? leader.roleHi : leader.roleEn}</dt>
                    <dd className="text-sm font-semibold text-[#10261c] mt-0.5">{leader.name}</dd>
                    <dd className="text-xs text-[#4d6358]">{isHi ? leader.noteHi : leader.noteEn}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href="https://fliphtml5.com/hflykm/vqkm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#10261c] bg-[#edf3ec] hover:bg-[#e1ebe0] border border-[#d3dfd5] rounded-[4px]"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-[#1f6b4a]" />
                  <span>{isHi ? 'एस्थेटिका अंक 10' : 'E-magazine Vol. 10'}</span>
                </a>
                <a
                  href="https://fliphtml5.com/espyq/blbw/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#10261c] bg-[#edf3ec] hover:bg-[#e1ebe0] border border-[#d3dfd5] rounded-[4px]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1f6b4a]" />
                  <span>{isHi ? 'अंक 9 संग्रह' : 'Vol. 9 Archive'}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { img: heritageCampusHeroImg, idx: 0, label: isHi ? 'मुख्य परिसर' : 'Campus' },
                  { img: steamLabImg, idx: 1, label: isHi ? '7 विज्ञान लैब' : '7 Laboratories' },
                  { img: libraryMonographImg, idx: 2, label: isHi ? 'पुस्तकालय' : 'Library' },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => openLightbox(item.idx)}
                    className="group text-left rounded-[6px] overflow-hidden border border-[#d3dfd5] bg-[#edf3ec] hover:border-[#0b2e20] transition-colors"
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <ResilientImage
                        src={item.img}
                        alt={item.label}
                        fallbackTitle={item.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="px-2.5 py-1.5 text-xs font-semibold text-[#10261c] truncate">{item.label}</p>
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1f6b4a]">
                  {isHi ? 'आगामी कार्यक्रम व परिपत्र' : 'Circulars & Calendar'}
                </p>
                {upcomingEvents.slice(0, 1).map((evt) => (
                  <article key={evt.id} className="p-3 rounded-[6px] bg-[#edf3ec] border border-[#d3dfd5]">
                    <p className="font-mona text-[11px] font-semibold text-[#1f6b4a]">{isHi ? evt.dateHi : evt.dateEn}</p>
                    <h4 className="font-semibold text-sm text-[#10261c]">{isHi ? evt.titleHi : evt.titleEn}</h4>
                  </article>
                ))}
                {state.notices.slice(0, 2).map((notice) => (
                  <article key={notice.id} className="p-3 rounded-[6px] bg-[#edf3ec] border border-[#d3dfd5] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mona text-[11px] text-[#4d6358]">
                        {notice.publishedAt} · {formatCircularAudience(notice.audience, language)}
                      </p>
                      <h4 className="font-semibold text-sm text-[#10261c] truncate">
                        {isHi && notice.titleHi ? notice.titleHi : notice.titleEn}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPrint({ type: 'notice', notice })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0b2e20] bg-white border border-[#d3dfd5] rounded-[4px] shrink-0"
                    >
                      <Printer className="w-3 h-3" />
                      <span>{isHi ? 'प्रिंट' : 'Print'}</span>
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: ADMISSIONS BAND — CAMPUS AT DAWN DARKENED AT LEFT */}
      <section className="relative overflow-hidden bg-[#0b2e20] text-white">
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src={litCampusCleanImg}
            alt="Illuminated St. Xavier's Public School front building at dawn"
            className="w-full h-full object-cover object-[74%_44%] scale-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b2e20] via-[#0b2e20]/90 to-[#0b2e20]/25" />
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0b2e20]/85 to-transparent" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 py-16 lg:py-24">
          <div className="max-w-lg space-y-5">
            <h2 className="font-hubot text-[30px] lg:text-[46px] text-white leading-[1.08]">
              {pickVariantText(spec.admissionsSection.titleEn, spec.admissionsSection.titleHi, language)}
            </h2>
            <p className="font-mona text-[17px] leading-[1.55] text-[#e1ece6]">
              {pickVariantText(spec.admissionsSection.subtitleEn, spec.admissionsSection.subtitleHi, language)}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#admissions"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToAnchor('#admissions');
                }}
                className="inline-flex items-center justify-center px-6 h-[52px] text-[15px] font-semibold text-[#10261c] bg-[#cda643] hover:bg-[#be9634] rounded-[4px] transition-colors whitespace-nowrap"
              >
                {isHi ? 'प्रवेश पूछताछ करें' : 'Ask about admission'}
              </a>
              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 px-6 h-[52px] text-[15px] font-semibold text-white border border-white/55 hover:bg-white/10 rounded-[4px] transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#ffc862]" />
                <span>{isHi ? 'विद्यालय कार्यालय को कॉल करें' : 'Call the school office'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE ADMISSIONS ENQUIRY FORM & PORTALS (#admissions) */}
      <LandingAdmissionsAndPortals
        store={store}
        isHi={isHi}
        onEnterWorkspace={onEnterWorkspace}
        variantTone={spec.themeTone}
        kickerOverride={formatVariantCopy(pickVariantText(spec.admissionsSection.kickerEn, spec.admissionsSection.kickerHi, language), session)}
        titleOverride={isHi ? 'प्रवेश पूछताछ भेजें' : 'Send an admission enquiry'}
        subtitleOverride={
          isHi
            ? `ऑनलाइन पूछताछ सीधे स्कूल कार्यालय (${cleanPhoneDisplay}) में दर्ज होती है। प्राचार्या: ${cleanPrincipalName}`
            : `Every enquiry goes directly to the admissions inbox (${cleanPhoneDisplay}) with your child’s application ready to track.`
        }
      />

      {/* SECTION 7: FOOTER (Darkest Green #071f15) */}
      <footer id="contact" className="bg-[#071f15] text-[#d3dfd5] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 py-14 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Left: Crest & Address */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <CrestPlaceholder />
                <div>
                  <p className="font-hubot text-lg text-white">
                    {isHi ? 'सेंट जेवियर्स पब्लिक स्कूल' : "St. Xavier's Public School"}
                  </p>
                  <p className="text-xs text-[#9cb5a8]">
                    {isHi ? 'कोरबा, छत्तीसगढ़' : 'Korba, Chhattisgarh'}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#d3dfd5] leading-relaxed max-w-sm">
                {isHi
                  ? 'वार्ड क्र. 32, आई.टी.आई. रामपुर, कोरबा, छत्तीसगढ़ 495677'
                  : 'Ward No. 32, ITI Rampur, Korba, Chhattisgarh 495677'}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mona text-xs text-[#9cb5a8]">
                <a href={telHref} className="hover:text-white underline underline-offset-2">{cleanPhoneDisplay}</a>
                <a href={mailHref} className="hover:text-white underline underline-offset-2">{state.config.email}</a>
              </div>
            </div>

            {/* Column 1: School */}
            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="font-hubot text-white">{isHi ? 'विद्यालय' : 'School'}</p>
              <ul className="space-y-1.5 text-xs text-[#c7d8ce]">
                <li>
                  <a href="#about" onClick={(e) => { e.preventDefault(); scrollToAnchor('#about'); }} className="hover:text-white">
                    {isHi ? 'हमारे बारे में' : 'About us'}
                  </a>
                </li>
                <li>
                  <a href="#academics" onClick={(e) => { e.preventDefault(); scrollToAnchor('#academics'); }} className="hover:text-white">
                    {isHi ? 'पाठ्यक्रम' : 'Academics'}
                  </a>
                </li>
                <li>
                  <a href="#school-day" onClick={(e) => { e.preventDefault(); scrollToAnchor('#school-day'); }} className="hover:text-white">
                    {isHi ? 'परिसर' : 'Campus'}
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => openLightbox(0)} className="hover:text-white">
                    {isHi ? 'गैलरी' : 'Gallery'}
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 2: Parents */}
            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="font-hubot text-white">{isHi ? 'अभिभावक' : 'Parents'}</p>
              <ul className="space-y-1.5 text-xs text-[#c7d8ce]">
                <li>
                  <button type="button" onClick={() => onEnterWorkspace('parent_portal')} className="hover:text-white">
                    {isHi ? 'अभिभावक लॉगिन' : 'Parent login'}
                  </button>
                </li>
                <li>
                  <a href="#about" onClick={(e) => { e.preventDefault(); scrollToAnchor('#about'); }} className="hover:text-white">
                    {isHi ? 'परिपत्र' : 'Circulars'}
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToAnchor('#school-day')} className="hover:text-white">
                    {isHi ? 'स्थानांतरण प्रमाणपत्र' : 'Transfer certificate'}
                  </button>
                </li>
                <li>
                  <a href="https://fliphtml5.com/hflykm/vqkm/" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    {isHi ? 'ई-पत्रिका' : 'E-magazine'}
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Information */}
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-hubot text-white">{isHi ? 'जानकारी' : 'Information'}</p>
              <ul className="space-y-1.5 text-xs text-[#c7d8ce]">
                <li>
                  <button
                    type="button"
                    onClick={() => setShowDisclosurePanel((v) => !v)}
                    aria-expanded={showDisclosurePanel}
                    className="hover:text-white text-left font-semibold text-[#ffc862]"
                  >
                    {isHi ? 'अनिवार्य सार्वजनिक प्रकटीकरण (CBSE)' : 'Mandatory public disclosure'}
                  </button>
                </li>
                <li>
                  <a href="#admissions" onClick={(e) => { e.preventDefault(); scrollToAnchor('#admissions'); }} className="hover:text-white">
                    {isHi ? 'करियर एवं संपर्क' : 'Careers'}
                  </a>
                </li>
                <li>
                  <a href={mailHref} className="hover:text-white">
                    {isHi ? 'संपर्क करें' : 'Contact'}
                  </a>
                </li>
              </ul>

              {showDisclosurePanel && (
                <div className="p-3 rounded-[4px] bg-[#0b2e20] border border-white/15 text-[11px] space-y-1 text-[#d3dfd5]">
                  <p className="font-semibold text-white">CBSE Appendix IX Summary</p>
                  <p className="font-mona">Affiliation No. 3330048 · Code 15245</p>
                  <p>Society: Korba Development Educational Society</p>
                  <p>Classes: Nursery to XII · Principal: {cleanPrincipalName}</p>
                </div>
              )}

              {/* Newsletter Quick Opt-in */}
              {!newsletterSubscribed ? (
                <form onSubmit={handleNewsletterSubmit} noValidate className="pt-2 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="newsletter-email-horizon" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="newsletter-email-horizon"
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder={isHi ? 'ईमेल...' : 'Email circulars...'}
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs text-white bg-[#0b2e20] border border-white/20 rounded-[4px] placeholder:text-[#9cb5a8]"
                      required
                    />
                    <button
                      type="submit"
                      disabled={newsletterSaving}
                      aria-label="Subscribe"
                      className="px-3 py-1.5 text-xs font-semibold text-[#10261c] bg-[#cda643] rounded-[4px]"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {newsletterError && <p role="alert" className="text-[11px] text-amber-300">{newsletterError}</p>}
                </form>
              ) : (
                <p className="text-xs text-[#ffc862] flex items-center gap-1 pt-2">
                  <Bell className="w-3.5 h-3.5" />
                  <span>{newsletterSubscribed}</span>
                </p>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9cb5a8]">
            <span>
              {isHi
                ? 'मैट्रिक्स कॉर्पोरेशन द्वारा डिज़ाइन डेमो। सभी कक्षा, उपस्थिति और शुल्क आँकड़े सैंपल डेटा हैं। यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
                : 'Design demo by Matrics Corporation. All class, attendance and fee figures are sample data. This is not the school’s official website.'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
