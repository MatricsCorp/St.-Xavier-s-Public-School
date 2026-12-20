import { useRef } from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Globe,
  GraduationCap,
  Heart,
  Languages,
  Leaf,
  Mail,
  MapPin,
  Menu,
  Phone,
  Play,
  Printer,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from 'motion/react';
import heroCampusDioramaImg from '../../assets/images/hero_campus_diorama_alpha.png';
import mascotOwlScholarImg from '../../assets/images/mascot_owl_scholar_alpha.png';
import { formatCircularAudience } from '../../core/landingHelpers';
import { formatVariantCopy, pickVariantText, type LandingVariantSpec } from '../../core/landingVariants';
import { formatINR } from '../../core/schoolEngine';
import type { LandingController } from '../../hooks/useLandingController';
import type { SchoolStore } from '../../state/useSchoolStore';
import type { NavSection } from '../DashboardView';
import { LandingAdmissionsAndPortals } from '../LandingAdmissionsAndPortals';
import {
  AnimatedPianoViolin,
  AnimatedScienceAtom,
  AnimatedSportsSneaker,
  FloatingAlarmClock,
  FloatingAutumnLeaf,
  FloatingChemistryFlask,
  FloatingGradCap,
  FloatingMusicNotes,
  FloatingPencilsPair,
  FloatingSoccerBall,
  FlyingPaperPlaneTrail,
} from '../LandingAnimatedArt';
import {
  AnimatedFooterCat,
  AnimatedFooterRobot,
  AnimatedGoldenEnvelope,
  FloatingFooterRings,
} from '../LandingFooterMascots';
import { DEFAULT_GRIEVANCE_OFFICER } from '../../core/disclosureEngine';
import { ResilientImage } from '../LandingModals';
import type { PrintablePayload } from '../PrintableDocumentModal';
import { XavierSunriseCrest } from '../SchoolCrestLogo';

interface Props {
  controller: LandingController;
  spec: LandingVariantSpec;
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection) => void;
  onPrint: (doc: PrintablePayload) => void;
  onOpenDisclosure?: () => void;
}

const SPRING_EASE = [0.16, 1, 0.3, 1] as const;

export function CampusCanvasLanding({ controller, spec, store, onEnterWorkspace, onPrint, onOpenDisclosure }: Props) {
  const {
    state,
    language,
    setLanguage,
    isHi,
    mobileNavOpen,
    openMobileNav,
    closeMobileNav,
    openTour,
    openLightbox,
    activeCurriculumIdx,
    setActiveCurriculumIdx,
    showFeeTable,
    setShowFeeTable,
    sortedFeeStructures,
    curriculumTracks,
    activeTrack,
    campusLifeCards,
    upcomingEvents,
    leaders,
    navLinks,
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

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const curriculumRef = useRef<HTMLElement | null>(null);
  const campusLifeRef = useRef<HTMLElement | null>(null);
  const eventsRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroIslandY = useTransform(heroScroll, [0, 1], [0, -34]);

  const { scrollYProgress: campusScroll } = useScroll({
    target: campusLifeRef,
    offset: ['start end', 'end start'],
  });
  const pencilsY = useTransform(campusScroll, [0, 1], [24, -26]);
  const clockY = useTransform(campusScroll, [0, 1], [-18, 28]);

  const { scrollYProgress: eventsScroll } = useScroll({
    target: eventsRef,
    offset: ['start end', 'end start'],
  });
  const owlFloatY = useTransform(eventsScroll, [0, 1], [26, -18]);

  const session = state.config.activeSession;

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#F4F9FD] text-[#1A2E4C] overflow-x-clip">
        {/* DESIGN DEMO STRIP */}
        <aside
          aria-label={isHi ? 'डिज़ाइन डेमो सूचना' : 'Design demo notice'}
          className="min-h-8 py-1.5 bg-[#14263D] text-[#D7E6F5] px-4 flex items-center justify-center text-center text-[11px] sm:text-xs leading-snug border-b border-white/10"
        >
          <p>
            {isHi
              ? 'मैट्रिक्स कॉर्पोरेशन द्वारा सैंपल डेटा के साथ डिज़ाइन डेमो। यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
              : 'Design demo by Matrics Corporation, with sample data. Not the school’s official website.'}
          </p>
        </aside>

        {/* TOP NAVIGATION BAR */}
        <header className="sticky top-0 z-30 h-[72px] bg-white/95 border-b border-[#E3EDF6] shadow-[0_4px_24px_-12px_rgba(26,46,76,0.08)]">
          <div className="max-w-[1280px] h-full mx-auto px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToAnchor('#top');
              }}
              className="flex items-center gap-2 sm:gap-2.5 shrink-0 group min-w-0"
            >
              <XavierSunriseCrest className="w-9 h-8 sm:w-11 sm:h-10 shrink-0 transition-transform duration-200 group-hover:scale-105" />
              <div className="leading-[1.08]">
                <span className="block font-display text-[11px] sm:text-[13.5px] font-extrabold tracking-tight text-[#1A2E4C] whitespace-nowrap">
                  {isHi ? 'सेंट जेवियर्स' : "ST. XAVIER'S"}
                </span>
                <span className="block font-display text-[10px] sm:text-[12.5px] font-extrabold tracking-tight text-[#1A2E4C] whitespace-nowrap">
                  {isHi ? 'पब्लिक स्कूल, कोरबा' : 'PUBLIC SCHOOL, KORBA'}
                </span>
              </div>
            </a>

            <nav aria-label="Primary Website Navigation" className="hidden lg:flex items-center gap-6 xl:gap-7">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToAnchor(link.href);
                  }}
                  className="text-[13.5px] font-semibold text-[#334E68] hover:text-[#F25C38] transition-colors whitespace-nowrap shrink-0"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => onOpenDisclosure?.()}
                className="text-[13.5px] font-semibold text-[#334E68] hover:text-[#F25C38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isHi ? 'अनिवार्य प्रकटीकरण' : 'Disclosure'}
              </button>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onEnterWorkspace('parent_portal')}
                className="hidden sm:inline-flex items-center text-[13.5px] font-semibold text-[#1A2E4C] hover:text-[#215568] transition-colors whitespace-nowrap shrink-0 min-h-[40px] px-1"
              >
                {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
              </button>
              <motion.a
                href="#admissions"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center px-3.5 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-[13px] font-extrabold tracking-wide text-white bg-gradient-to-b from-[#F8AA1E] to-[#EC940E] hover:from-[#F9B432] hover:to-[#DF8807] rounded-full shadow-[0_6px_18px_rgba(245,158,11,0.34)] transition-colors whitespace-nowrap shrink-0 min-h-[38px] sm:min-h-[40px]"
              >
                {isHi ? 'प्रवेश लें' : 'ENROLL NOW'}
              </motion.a>
              <button
                type="button"
                onClick={() => (mobileNavOpen ? closeMobileNav() : openMobileNav())}
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
                className="lg:hidden p-2 text-[#1A2E4C] hover:bg-[#EEF6FC] rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <nav
              aria-label="Mobile Website Navigation"
              className="lg:hidden bg-white border-b border-[#E3EDF6] px-5 py-4 space-y-1 shadow-xl"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => closeMobileNav()}
                  className="block px-3 py-2.5 text-sm font-semibold text-[#1A2E4C] hover:bg-[#F1F7FC] rounded-xl transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  closeMobileNav();
                  onOpenDisclosure?.();
                }}
                className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-[#1A2E4C] hover:bg-[#F1F7FC] rounded-xl transition-colors"
              >
                {isHi ? 'अनिवार्य सार्वजनिक प्रकटीकरण' : 'Mandatory Public Disclosure'}
              </button>
              <div className="pt-3 mt-2 border-t border-[#E6F0F8] grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('parent_portal')}
                  className="py-2.5 px-3 text-xs font-bold text-[#1A2E4C] bg-[#EEF6FC] hover:bg-[#DCEAF7] rounded-full min-h-[44px]"
                >
                  {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
                </button>
                <a
                  href="#admissions"
                  onClick={() => closeMobileNav()}
                  className="py-2.5 px-3 text-xs font-bold text-white bg-[#215568] hover:bg-[#194454] rounded-full min-h-[44px] flex items-center justify-center"
                >
                  {isHi ? 'प्रवेश लें' : 'Enroll Now'}
                </a>
              </div>
            </nav>
          )}
        </header>

        <main>
          {/* HERO SECTION */}
          <section
            ref={heroSectionRef}
            className="relative overflow-hidden bg-gradient-to-b from-[#F9FCFF] via-[#F3F8FD] to-[#EEF5FC] pt-8 sm:pt-12 lg:pt-14 pb-14 lg:pb-20"
          >
            <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, ease: SPRING_EASE }}
                  className="lg:col-span-6 space-y-5 sm:space-y-6"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-xs font-semibold text-[#334E68] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
                      <span>
                        {formatVariantCopy(pickVariantText(spec.hero.kickerEn, spec.hero.kickerHi, language), session)}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setLanguage(isHi ? 'en' : 'hi')}
                      aria-label={isHi ? 'English — switch language' : 'हिन्दी — switch language'}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-[#215568] bg-white hover:bg-[#EEF6FC] border border-[#D4E4F2] rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <Languages className="w-3.5 h-3.5" />
                      <span>{isHi ? 'English' : 'हिन्दी'}</span>
                    </button>
                  </div>

                  <h1
                    className="font-display font-extrabold tracking-tight text-[#1A2E4C] leading-[1.08]"
                    style={{ fontSize: 'clamp(2.35rem, 4.3vw, 3.75rem)' }}
                  >
                    <span className="block">{pickVariantText(spec.hero.headlineLine1En, spec.hero.headlineLine1Hi, language)}</span>
                    <span className="block mt-0.5">
                      <span>{isHi ? '' : 'Meets '}</span>
                      <span className="bg-gradient-to-r from-[#F59E0B] via-[#F97316] to-[#FF6B4A] bg-clip-text text-transparent">
                        {isHi
                          ? spec.hero.headlineAccentHi
                          : spec.hero.headlineAccentEn.replace(/^Meets\s+/i, '')}
                      </span>
                    </span>
                  </h1>

                  <p className="text-[15px] sm:text-[17px] text-[#486581] leading-relaxed max-w-[48ch]">
                    {pickVariantText(spec.hero.subtitleEn, spec.hero.subtitleHi, language)}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <motion.a
                      href="#admissions"
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-[#FF784E] to-[#F25C38] hover:from-[#F66B3F] hover:to-[#E24E2A] rounded-full shadow-[0_10px_24px_rgba(242,92,56,0.3)] transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                    >
                      <span>{formatVariantCopy(pickVariantText(spec.hero.primaryCtaEn, spec.hero.primaryCtaHi, language), session)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.a>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={openTour}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-[#215568] bg-white hover:bg-[#F5FAFE] border-[1.5px] border-[#3F7088] rounded-full shadow-[0_4px_14px_rgba(26,46,76,0.06)] transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#2B7A9E] text-white flex items-center justify-center shrink-0">
                        <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
                      </span>
                      <span>{pickVariantText(spec.hero.secondaryCtaEn, spec.hero.secondaryCtaHi, language)}</span>
                    </motion.button>
                  </div>

                  {/* 2x2 Disclosure Highlight Box */}
                  <div className="pt-2">
                    <div className="bg-white/95 rounded-2xl border border-[#E4EFF8] shadow-[0_10px_30px_-14px_rgba(26,46,76,0.12)] px-4 py-3.5 grid grid-cols-1 min-[440px]:grid-cols-2 gap-3 sm:gap-x-6 sm:gap-y-3.5">
                      {spec.disclosureStrip.map((stat, idx) => (
                        <div key={stat.labelEn} className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              idx === 0
                                ? 'bg-[#E7F1FC] text-[#2B6CB0]'
                                : idx === 1
                                  ? 'bg-[#F0E9FC] text-[#6B46C1]'
                                  : idx === 2
                                    ? 'bg-[#E4F7EC] text-[#1E874B]'
                                    : 'bg-[#FEF3DC] text-[#9A4A03]'
                            }`}
                          >
                            {idx === 0 && <GraduationCap className="w-4 h-4" />}
                            {idx === 1 && <Atom className="w-4 h-4" />}
                            {idx === 2 && <Leaf className="w-4 h-4" />}
                            {idx === 3 && <Heart className="w-4 h-4" />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#1A2E4C] leading-tight">
                              {pickVariantText(stat.valueEn, stat.valueHi, language)}
                            </p>
                            <p className="text-[11px] text-[#526B84] leading-tight mt-0.5">
                              {pickVariantText(stat.subEn, stat.subHi, language)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#334E68]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1E874B] shrink-0" />
                      <span>{pickVariantText(spec.hero.trustLineEn, spec.hero.trustLineHi, language)}</span>
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  style={{ y: heroIslandY }}
                  initial={{ opacity: 0, scale: 0.94, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: SPRING_EASE }}
                  className="lg:col-span-6 flex items-center justify-center"
                >
                  <div className="relative w-full max-w-[650px] animate-float-slow">
                    <ResilientImage
                      src={heroCampusDioramaImg}
                      alt="Illustrative isometric campus artwork showcasing laboratories, arts studios, and classrooms"
                      fallbackTitle="St. Xavier's Public School Campus"
                      className="w-full h-auto select-none"
                      loading="eager"
                    />
                    <p className="text-center text-[11px] text-[#526B84] mt-1">
                      {isHi
                        ? 'प्रदर्शनात्मक 3D चित्रण (डिज़ाइन प्रस्ताव · सैंपल डेटा)'
                        : 'Illustrative 3D concept art for design proposal'}
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* SECTION 1: CURRICULUM */}
          <section
            id="academics"
            ref={curriculumRef}
            className="relative py-16 lg:py-22 bg-white border-t border-[#E6F0F8] overflow-hidden"
          >
            <div className="hidden xl:block pointer-events-none absolute right-4 top-16 z-10" aria-hidden="true">
              <FlyingPaperPlaneTrail variant="loop" />
              <div className="absolute top-44 right-3">
                <FloatingMusicNotes className="w-14 h-16" />
              </div>
            </div>
            <div className="hidden xl:block pointer-events-none absolute right-10 bottom-16 z-10" aria-hidden="true">
              <FloatingChemistryFlask className="w-16 h-20" />
            </div>

            <div className="relative z-20 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2">
                <h2 className="font-display text-3xl sm:text-[38px] font-extrabold tracking-tight text-[#1A2E4C]">
                  {pickVariantText(spec.academicsSection.titleEn, spec.academicsSection.titleHi, language)}
                </h2>
                <p className="text-sm sm:text-base text-[#526B84]">
                  {pickVariantText(spec.academicsSection.subtitleEn, spec.academicsSection.subtitleHi, language)}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {curriculumTracks.map((track, idx) => {
                  const isSelected = idx === activeCurriculumIdx;
                  return (
                    <motion.button
                      key={track.id}
                      type="button"
                      onClick={() => setActiveCurriculumIdx(idx)}
                      aria-pressed={isSelected}
                      whileHover={{ y: -6, scale: 1.015 }}
                      whileTap={{ scale: 0.99 }}
                      style={{ backgroundColor: track.bgHex }}
                      className={`group relative text-left rounded-[28px] border overflow-hidden flex flex-col justify-between min-h-[320px] transition-shadow duration-200 ${
                        isSelected
                          ? `${track.borderClass} ring-2 ring-[#1A2E4C]/18 shadow-[0_22px_44px_-16px_rgba(26,46,76,0.22)]`
                          : `${track.borderClass} shadow-[0_10px_28px_-14px_rgba(26,46,76,0.12)] hover:shadow-[0_20px_40px_-14px_rgba(26,46,76,0.18)]`
                      }`}
                    >
                      <div className="px-6 pt-6 pb-2 space-y-1 relative z-10">
                        <h3 className="font-display text-xl font-extrabold text-[#1A2E4C]">
                          {isHi ? track.titleHi : track.titleEn}
                        </h3>
                        <p className="text-xs font-medium text-[#3F5A74] max-w-[28ch]">
                          {isHi ? track.subtitleHi : track.subtitleEn}
                        </p>
                      </div>

                      <div className="relative w-full aspect-[4/3] -mt-2 overflow-hidden">
                        <ResilientImage
                          src={track.imageSrc}
                          alt={track.imageAlt}
                          fallbackTitle={track.titleEn}
                          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_20%)]"
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute right-4 bottom-4 w-11 h-11 rounded-full bg-white shadow-[0_6px_18px_rgba(26,46,76,0.14)] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-1 ${track.accentTextClass}`}
                        >
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-7 flex items-center justify-center gap-2" role="tablist" aria-label="Curriculum track selector">
                {curriculumTracks.map((track, idx) => {
                  const isCurrent = idx === activeCurriculumIdx;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Select ${track.titleEn}`}
                      onClick={() => setActiveCurriculumIdx(idx)}
                      className="relative h-2.5 flex items-center justify-center focus-visible:outline-none"
                    >
                      <span
                        className={`block h-2.5 rounded-full transition-all duration-300 ${
                          isCurrent ? 'w-8 bg-[#215568]' : 'w-2.5 bg-[#CBD9E6] hover:bg-[#9FB7CC]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 bg-[#F6FAFD] border border-[#DFECF6] rounded-[26px] p-6 sm:p-7 space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTrack.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-2 max-w-2xl"
                    >
                      <p className={`text-xs font-bold ${activeTrack.accentTextClass}`}>
                        {isHi ? 'चयनित पाठ्यक्रम विवरण' : 'Selected Program Overview'} · {isHi ? activeTrack.titleHi : activeTrack.titleEn}
                      </p>
                      <p className="text-sm sm:text-[15px] text-[#334E68] leading-relaxed">
                        {isHi ? activeTrack.detailsHi : activeTrack.detailsEn}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#526B84]">
                        {(isHi ? activeTrack.highlightsHi : activeTrack.highlightsEn).map((h, i) => (
                          <span key={h} className="inline-flex items-center gap-2">
                            {i > 0 && <span aria-hidden="true">·</span>}
                            <span>{h}</span>
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowFeeTable((v) => !v)}
                      aria-expanded={showFeeTable}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#1A2E4C] bg-white hover:bg-[#EEF6FC] border border-[#CFE0EE] rounded-full transition-colors whitespace-nowrap min-h-[42px]"
                    >
                      <span>
                        {showFeeTable
                          ? isHi
                            ? 'शुल्क तालिका छिपाएँ'
                            : 'Hide Fee Structure'
                          : isHi
                            ? `सत्र ${state.config.activeSession} शुल्क देखें`
                            : `View ${state.config.activeSession} Fee Structure`}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DFECF6] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-white rounded-2xl border border-[#DFECF6] p-4 space-y-1.5">
                    <p className="font-bold text-[#1A2E4C]">
                      {isHi ? 'उच्चतर माध्यमिक संकाय (कक्षा XI – XII)' : 'Senior Secondary Streams (Class XI – XII)'}
                    </p>
                    <p className="text-[#486581] leading-relaxed">
                      {isHi
                        ? 'गणित (PCM) · जीव विज्ञान (PCB) · वाणिज्य (Commerce) · मानविकी (Humanities) · कंप्यूटर विज्ञान (Computer Science)'
                        : 'Mathematics · Biology · Commerce · Humanities · Computer Science · Interdisciplinary & National Exam Prep'}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#DFECF6] p-4 space-y-1.5">
                    <p className="font-bold text-[#A65E13]">
                      {isHi ? 'सत्र 2026-27 में जोड़े गए 6 नए सीबीएसई विषय' : 'Six Newly Added CBSE Electives'}
                    </p>
                    <p className="text-[#486581] leading-relaxed">
                      {pickVariantText(spec.academicsSection.electivesLeadEn, spec.academicsSection.electivesLeadHi, language)}
                    </p>
                  </div>
                </div>

                {showFeeTable && (
                  <div className="bg-white rounded-2xl border border-[#DFECF6] p-4 sm:p-5 overflow-x-auto">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#EBF3FA]">
                      <p className="text-xs font-bold text-[#1A2E4C]">
                        {isHi
                          ? `पारदर्शी वार्षिक शुल्क (${state.config.activeSession}) — छात्रवृत्ति व भाई-बहन छूट उपलब्ध`
                          : `Transparent Annual Fee Schedule (${state.config.activeSession}) — Sibling & Foundation Scholarships Available`}
                      </p>
                      <span className="text-[11px] font-semibold text-[#215568]">
                        {isHi ? 'पारदर्शी वार्षिक शुल्क विवरण' : 'Transparent annual fee schedule'}
                      </span>
                    </div>
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#EBF3FA] text-[#526B84]">
                          <th className="py-2 pr-4 font-semibold">{isHi ? 'कक्षा' : 'Class'}</th>
                          <th className="py-2 px-3 font-semibold text-right">{isHi ? 'प्रवेश शुल्क' : 'Admission'}</th>
                          <th className="py-2 px-3 font-semibold text-right">{isHi ? 'वार्षिक ट्यूशन' : 'Annual Tuition'}</th>
                          <th className="py-2 px-3 font-semibold text-right">{isHi ? 'परीक्षा शुल्क' : 'Exam Fee'}</th>
                          <th className="py-2 pl-3 font-semibold text-right">{isHi ? 'किस्त योजना' : 'Installment Plan'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2F7FB]">
                        {sortedFeeStructures.map((fs) => (
                          <tr key={fs.id}>
                            <td className="py-2.5 pr-4 font-bold text-[#1A2E4C]">{fs.className}</td>
                            <td className="py-2.5 px-3 text-right font-mono-tabular text-[#486581]">
                              {formatINR(fs.admissionFee)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#215568]">
                              {formatINR(fs.tuitionAnnual)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono-tabular text-[#486581]">
                              {formatINR(fs.examFee)}
                            </td>
                            <td className="py-2.5 pl-3 text-right capitalize text-[#526B84]">{fs.installmentPlan}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {campusFacts.showFeeDisclaimerNote && (
                      <p className="mt-3 pt-2.5 border-t border-[#EBF3FA] text-[11px] text-[#526B84]">
                        {isHi
                          ? 'प्रस्तावनात्मक शुल्क तालिका — अंतिम सत्र शुल्क एवं किस्त सूचना विद्यालय कार्यालय द्वारा जारी परिपत्र के अनुसार मान्य होगी।'
                          : 'Indicative annual schedule for management preview — final session fee circulars and installment timelines are issued directly by the school office.'}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 2: CAMPUS LIFE & AESTHETIKA */}
          <section
            id="campus-life"
            ref={campusLifeRef}
            className="relative py-16 lg:py-22 bg-gradient-to-b from-[#F4F9FD] to-[#EEF6FC] overflow-hidden"
          >
            <motion.div
              style={{ y: pencilsY }}
              className="hidden xl:block pointer-events-none absolute left-8 top-24 z-10"
              aria-hidden="true"
            >
              <FloatingPencilsPair className="w-16 h-16" />
            </motion.div>
            <div className="hidden xl:block pointer-events-none absolute left-8 bottom-12 z-10" aria-hidden="true">
              <FloatingSoccerBall className="w-20 h-24" />
            </div>
            <motion.div
              style={{ y: clockY }}
              className="hidden xl:block pointer-events-none absolute right-8 top-24 z-10"
              aria-hidden="true"
            >
              <FloatingAlarmClock className="w-16 h-16" />
            </motion.div>

            <div className="relative z-20 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2">
                <h2 className="font-display text-3xl sm:text-[38px] font-extrabold tracking-tight text-[#1A2E4C]">
                  {isHi ? 'परिसर जीवन, पुस्तकालय एवं गतिविधियाँ' : 'Campus Life, Labs & Aesthetika'}
                </h2>
                <p className="text-sm sm:text-base text-[#526B84]">
                  {isHi
                    ? `आई.टी.आई. रामपुर, कोरबा परिसर में ${campusFacts.classroomsCount} कक्षाएँ, ${campusFacts.labsCount} प्रयोगशालाएँ व ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय (प्रदर्शनात्मक चित्र — वास्तविक फ़ोटो विद्यालय स्वीकृति पर)`
                    : `Illustrative campus previews highlighting ${campusFacts.classroomsCount} classrooms, ${campusFacts.labsCount} labs, and ${campusFacts.libraryAreaSqm} sq.m. library (real school photos & figures to be confirmed with management).`}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {campusLifeCards.map((card) => (
                  <motion.button
                    key={card.id}
                    type="button"
                    whileHover={{ y: -6 }}
                    onClick={() => {
                      if (card.isVideoTrigger) openTour();
                      else openLightbox(card.galleryIdx);
                    }}
                    className="group text-left bg-white rounded-[26px] border border-[#E2EEF7] shadow-[0_12px_32px_-16px_rgba(26,46,76,0.12)] hover:shadow-[0_22px_42px_-14px_rgba(26,46,76,0.2)] transition-shadow duration-200 overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E7F3FB]">
                      <ResilientImage
                        src={card.imageSrc}
                        alt={isHi ? card.titleHi : card.titleEn}
                        fallbackTitle={card.titleEn}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {card.isVideoTrigger && (
                        <div className="absolute inset-0 bg-[#1A2E4C]/18 group-hover:bg-[#1A2E4C]/28 transition-colors flex items-center justify-center">
                          <span className="animate-bob-gentle w-14 h-14 rounded-full bg-[#1A2E4C]/80 text-white flex items-center justify-center shadow-lg border-2 border-white/80">
                            <Play className="w-6 h-6 fill-white ml-0.5" />
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <h3 className="font-display text-[17px] font-extrabold text-[#1A2E4C]">
                          {isHi ? card.titleHi : card.titleEn}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#526B84] leading-relaxed">
                          {isHi ? card.descHi : card.descEn}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold text-[#215568]">
                          {card.isVideoTrigger
                            ? isHi
                              ? 'वर्चुअल टूर चलाएँ'
                              : 'Play Virtual Tour'
                            : isHi
                              ? 'परिसर फ़ोटो देखें'
                              : 'Explore Campus Photos'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#F59E0B] transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>

              <div className="mt-8 bg-white rounded-[24px] border border-[#DFECF6] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_10px_28px_-18px_rgba(26,46,76,0.12)]">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-[#B93818]">
                    {isHi ? 'सेंट जेवियर्स डिजिटल प्रकाशन' : "St. Xavier's Student Publication"}
                  </p>
                  <p className="font-display text-base sm:text-lg font-extrabold text-[#1A2E4C]">
                    {isHi
                      ? 'एस्थेटिका ई-पत्रिका (Aesthetika E-Magazine) — अंक 9 एवं अंक 10'
                      : 'Aesthetika E-Magazine — Volumes 9 & 10'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href="https://fliphtml5.com/hflykm/vqkm/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#215568] hover:bg-[#194454] rounded-full transition-colors whitespace-nowrap"
                  >
                    <span>{isHi ? 'एस्थेटिका अंक 10 पढ़ें' : 'Read Aesthetika Vol. 10'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://fliphtml5.com/espyq/blbw/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#1A2E4C] bg-[#EEF6FC] hover:bg-[#DCEAF7] rounded-full transition-colors whitespace-nowrap"
                  >
                    <span>{isHi ? 'अंक 9 देखें' : 'Read Vol. 9'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: ABOUT & LEADERSHIP */}
          <section id="about" className="relative py-16 lg:py-22 bg-white border-y border-[#E6F0F8] overflow-hidden">
            <div className="hidden xl:block pointer-events-none absolute left-8 top-16 z-10" aria-hidden="true">
              <FloatingGradCap className="w-16 h-14" />
            </div>
            <div className="hidden xl:block pointer-events-none absolute left-10 bottom-44 z-10" aria-hidden="true">
              <FloatingAutumnLeaf className="w-10 h-10" tone="terracotta" />
            </div>

            <div className="relative z-20 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
              <div>
                <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
                  <h2 className="font-display text-3xl sm:text-[38px] font-extrabold tracking-tight text-[#1A2E4C]">
                    {pickVariantText(spec.aboutSection.titleEn, spec.aboutSection.titleHi, language)}
                  </h2>
                  <p className="text-sm sm:text-base text-[#526B84]">
                    {pickVariantText(spec.aboutSection.leadEn, spec.aboutSection.leadHi, language)}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {spec.aboutSection.pillars.map((item, idx) => (
                    <article
                      key={item.id}
                      className="rounded-[26px] p-6 border bg-[#F8FBFE] border-[#DFECF6] shadow-[0_12px_30px_-18px_rgba(26,46,76,0.12)] flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5 text-[#215568]">
                          <span className="w-9 h-9 rounded-xl bg-white border border-[#DCE8F2] flex items-center justify-center shrink-0">
                            {idx === 0 && <ShieldCheck className="w-4 h-4 text-[#1557C0]" />}
                            {idx === 1 && <Phone className="w-4 h-4 text-[#B93818]" />}
                            {idx === 2 && <Heart className="w-4 h-4 text-[#1E874B]" />}
                          </span>
                          <h3 className="font-display text-lg font-extrabold text-[#1A2E4C]">
                            {isHi ? item.titleHi : item.titleEn}
                          </h3>
                        </div>
                        <p className="text-xs font-bold text-[#B93818]">{isHi ? item.subtitleHi : item.subtitleEn}</p>
                        <p className="text-sm text-[#334E68] leading-relaxed">{isHi ? item.bodyHi : item.bodyEn}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#F4F9FD] to-[#EBF4FB] border border-[#DCEBF7] rounded-[28px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 space-y-2.5">
                  <p className="text-xs font-bold text-[#215568]">
                    {isHi ? 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी द्वारा संचालित' : `Managed by ${state.config.foundationName}`}
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-[#1A2E4C]">
                    {isHi
                      ? `25वाँ स्थापना वर्ष · सीबीएसई संबद्धता क्र. ${campusFacts.cbseAffiliationNo} · कोड ${campusFacts.schoolCode}`
                      : `25th Anniversary Year · CBSE Affiliation ${campusFacts.cbseAffiliationNo} · Code ${campusFacts.schoolCode}`}
                  </h3>
                  <p className="text-sm text-[#486581] leading-relaxed">
                    {isHi
                      ? `सार्वजनिक अभिलेख एवं प्रस्तावित विवरण (${campusFacts.campusAreaSqm} वर्ग मी. परिसर, ${campusFacts.classroomsCount} कक्षाएँ, ${campusFacts.labsCount} प्रयोगशालाएँ/${campusFacts.labAreaSqm} वर्ग मी., ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय व ${campusFacts.facultyCount} शिक्षक) — विद्यालय प्रबंधन द्वारा सत्यापित विवरण।`
                      : `Campus highlights (${campusFacts.campusAreaSqm} sq.m. campus, ${campusFacts.classroomsCount} classrooms, ${campusFacts.labsCount} laboratories / ${campusFacts.labAreaSqm} sq.m., ${campusFacts.libraryAreaSqm} sq.m. library, and ${campusFacts.facultyCount} faculty) managed directly through School Settings.`}
                  </p>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white rounded-2xl border border-[#DFECF6] p-4">
                    <p className="text-[11px] font-semibold text-[#526B84]">{isHi ? 'सीबीएसई संबद्धता' : 'CBSE Code'}</p>
                    <p className="font-mono-tabular text-sm font-extrabold text-[#1A2E4C] mt-1">{campusFacts.cbseAffiliationNo}</p>
                    <p className="text-[11px] text-[#526B84]">Code {campusFacts.schoolCode}</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#DFECF6] p-4">
                    <p className="text-[11px] font-semibold text-[#526B84]">{isHi ? 'परिसर व पुस्तकालय' : 'Campus & Lib'}</p>
                    <p className="font-mono-tabular text-sm font-extrabold text-[#215568] mt-1">{campusFacts.campusAreaSqm} m²</p>
                    <p className="text-[11px] text-[#526B84]">{campusFacts.libraryAreaSqm} m² Library</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#DFECF6] p-4">
                    <p className="text-[11px] font-semibold text-[#526B84] flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-[#B93818]" />
                      <span>{isHi ? 'कक्षा स्तर' : 'Grade Span'}</span>
                    </p>
                    <p className="text-sm font-extrabold text-[#1A2E4C] mt-1">{isHi ? 'नर्सरी – XII' : 'Nursery – XII'}</p>
                    <p className="text-[11px] text-[#526B84]">Est. {campusFacts.foundedYear}</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#DFECF6] p-4">
                    <p className="text-[11px] font-semibold text-[#526B84] flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-[#1E874B]" />
                      <span>{isHi ? 'सत्र' : 'Session'}</span>
                    </p>
                    <p className="font-mono-tabular text-sm font-extrabold text-[#1A2E4C] mt-1">{state.config.activeSession}</p>
                    <p className="text-[11px] text-[#526B84]">Valid till {campusFacts.affiliationValidUntil}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#215568]">
                      {isHi ? 'नेतृत्व एवं विद्यालय प्रबंधन' : 'Leadership & Governance'}
                    </p>
                    <h3 className="font-display text-2xl font-extrabold text-[#1A2E4C]">
                      {isHi ? 'संस्थापक, प्रबंधन एवं प्राचार्या' : 'Founders, Management & Principal'}
                    </h3>
                  </div>
                  <p className="text-xs font-medium text-[#526B84]">
                    {isHi
                      ? `संस्थापिका ${campusFacts.founderMemorialNameHi} की स्मृति में · नाम व पदनाम विद्यालय सेटिंग्स से संपादनीय`
                      : `In Loving Remembrance of Founder ${campusFacts.founderMemorialName} · Managed via School Settings`}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {leaders.map((leader) => (
                    <div key={leader.name} className="bg-[#F8FBFE] rounded-2xl border border-[#DFECF6] p-5 space-y-1.5">
                      <p className="text-xs font-bold text-[#B93818]">{isHi ? leader.roleHi : leader.roleEn}</p>
                      <h4 className="font-display text-lg font-extrabold text-[#1A2E4C]">{leader.name}</h4>
                      <p className="text-xs text-[#526B84]">{isHi ? leader.noteHi : leader.noteEn}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 4: UPCOMING EVENTS & NEWS + 3D SCHOLAR OWL */}
          <section
            id="events"
            ref={eventsRef}
            className="relative overflow-hidden py-16 lg:py-22 bg-gradient-to-b from-[#F4F9FD] via-[#F0F7FC] to-[#F4F9FD]"
          >
            <div className="hidden xl:block pointer-events-none absolute left-2 top-20 z-10" aria-hidden="true">
              <FlyingPaperPlaneTrail variant="swoopRight" />
              <div className="mt-4 ml-6">
                <FloatingAutumnLeaf className="w-11 h-11" tone="amber" />
              </div>
            </div>
            <div className="hidden xl:block pointer-events-none absolute right-2 top-16 z-10" aria-hidden="true">
              <FlyingPaperPlaneTrail variant="swoopLeft" gold />
            </div>

            <div className="relative max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
                <h2 className="font-display text-3xl sm:text-[38px] font-extrabold tracking-tight text-[#1A2E4C]">
                  {isHi ? 'आगामी कार्यक्रम एवं समाचार' : 'Upcoming Events & News'}
                </h2>
                <p className="text-sm sm:text-base text-[#526B84]">
                  {isHi
                    ? 'विद्यालय कैलेंडर एवं परिपत्र झलक (सैंपल तिथियाँ व विवरण प्रबंधन द्वारा पुष्टिकरण अधीन)'
                    : 'Sample school calendar showcases and printable circulars (event dates subject to official school calendar confirmation).'}
                </p>
              </div>

              <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-9 relative">
                  <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-[#C9DCEB] -translate-x-1/2" aria-hidden="true" />
                  <div className="space-y-6">
                    {upcomingEvents.map((evt) => {
                      const offsetClass =
                        evt.align === 'left'
                          ? 'md:mr-auto md:w-[70%]'
                          : evt.align === 'center'
                            ? 'md:mx-auto md:w-[78%]'
                            : 'md:ml-auto md:w-[70%]';
                      return (
                        <div key={evt.id} className="relative flex items-center">
                          <span
                            aria-hidden="true"
                            className={`hidden md:block absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-4 border-white shadow-sm z-10 ${evt.dotColor}`}
                          />
                          <article
                            className={`relative z-20 w-full ${offsetClass} bg-white/98 rounded-[26px] border border-[#E2EEF7] shadow-[0_14px_34px_-14px_rgba(26,46,76,0.14)] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5`}
                          >
                            <div className="w-28 h-24 sm:w-32 sm:h-24 shrink-0 flex items-center justify-center">
                              {evt.iconKind === 'atom' && <AnimatedScienceAtom className="w-24 h-24" />}
                              {evt.iconKind === 'music' && <AnimatedPianoViolin className="w-32 h-24" />}
                              {evt.iconKind === 'sports' && <AnimatedSportsSneaker className="w-28 h-24" />}
                            </div>
                            <div className="space-y-1 text-center sm:text-left">
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-bold text-[#B93818]">
                                <span>{isHi ? evt.dateHi : evt.dateEn}</span>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#215568]">{isHi ? 'आई.टी.आई. रामपुर, कोरबा' : 'I.T.I. Rampur, Korba'}</span>
                              </div>
                              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#1A2E4C]">
                                {isHi ? evt.titleHi : evt.titleEn}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#526B84] leading-relaxed">
                                {isHi ? evt.descHi : evt.descEn}
                              </p>
                            </div>
                          </article>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <motion.div style={{ y: owlFloatY }} className="lg:col-span-3 flex justify-center lg:justify-end">
                  <div className="w-48 sm:w-56 lg:w-full max-w-[265px] animate-float-slow">
                    <ResilientImage
                      src={mascotOwlScholarImg}
                      alt="Illustrated owl mascot wearing spectacles perched on hardcover books"
                      fallbackTitle="St. Xavier's Scholar Owl"
                      className="w-full h-auto select-none"
                    />
                  </div>
                </motion.div>
              </div>

              {state.notices.length > 0 && (
                <div className="mt-12 pt-10 border-t border-[#DAE9F5] space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#215568]">
                        {isHi ? 'सक्रिय विद्यालय सूचना पट्ट' : 'Live School Notice Board'}
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#1A2E4C]">
                        {isHi ? 'नवीनतम परिपत्र (प्रिंट के लिए उपलब्ध)' : 'Latest Official Circulars'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace('parent_portal')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#215568] hover:text-[#B93818]"
                    >
                      <span>{isHi ? 'अभिभावक पोर्टल में सभी सूचनाएँ देखें' : 'All circulars in Parent Portal'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.notices.map((notice) => (
                      <article key={notice.id} className="bg-white rounded-2xl border border-[#DFECF6] p-5 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526B84]">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-tabular font-semibold">{notice.publishedAt}</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatCircularAudience(notice.audience, language)}</span>
                              <span aria-hidden="true">·</span>
                              <span className={notice.priority === 'emergency' ? 'font-bold text-red-700' : 'font-semibold text-[#215568]'}>
                                {notice.priority === 'important'
                                  ? isHi
                                    ? 'महत्वपूर्ण सूचना'
                                    : 'Important Notice'
                                  : notice.priority === 'emergency'
                                    ? isHi
                                      ? 'आपातकालीन सूचना'
                                      : 'Emergency Alert'
                                    : isHi
                                      ? 'परिपत्र'
                                      : 'Circular'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onPrint({ type: 'notice', notice })}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#215568] hover:text-[#B93818] whitespace-nowrap shrink-0"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>{isHi ? 'प्रिंट करें' : 'Print Circular'}</span>
                            </button>
                          </div>

                          <h4 className="font-display text-base font-extrabold text-[#1A2E4C]">
                            {isHi && notice.titleHi ? notice.titleHi : notice.titleEn}
                          </h4>
                          <p className="text-xs sm:text-sm text-[#486581] leading-relaxed">
                            {isHi && notice.bodyHi ? notice.bodyHi : notice.bodyEn}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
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

        {/* FOOTER */}
        <footer id="contact" className="relative overflow-hidden bg-[#215568] text-[#DCEEF5]">
          <div className="hidden xl:block pointer-events-none absolute left-3 top-14 opacity-90" aria-hidden="true">
            <FloatingFooterRings className="w-16 h-24" />
          </div>

          <div className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
              <div className="md:col-span-4 space-y-4">
                <div className="flex items-center gap-3">
                  <XavierSunriseCrest className="w-11 h-10 shrink-0" light />
                  <div className="leading-[1.1]">
                    <p className="font-display text-base font-extrabold tracking-tight text-white">
                      {isHi ? 'सेंट जेवियर्स' : "ST. XAVIER'S"}
                    </p>
                    <p className="font-display text-sm font-extrabold tracking-tight text-white">
                      {isHi ? 'पब्लिक स्कूल, कोरबा' : 'PUBLIC SCHOOL, KORBA'}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-[#C8E1EB] leading-relaxed max-w-xs">
                  {isHi
                    ? `${state.config.foundationName} द्वारा संचालित सीबीएसई उच्चतर माध्यमिक विद्यालय (नर्सरी से कक्षा 12) · संबद्धता क्र. ${campusFacts.cbseAffiliationNo}।`
                    : `CBSE Senior Secondary institution (Nursery – Class XII) in Korba, Chhattisgarh · Affiliation No. ${campusFacts.cbseAffiliationNo} · School Code ${campusFacts.schoolCode} · Est. ${campusFacts.foundedYear}.`}
                </p>

                <div className="space-y-2 pt-1 text-xs text-[#DCEEF5]">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#FBBF24] shrink-0 mt-0.5" />
                    <span>{isHi ? state.config.locationHi : state.config.location}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                    <span>
                      {isHi ? 'प्राचार्या: ' : 'Principal: '}
                      {cleanPrincipalName}
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular">
                    <Phone className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                    <a href={telHref} className="hover:text-[#FBBF24] underline decoration-white/30 underline-offset-2">
                      {cleanPhoneDisplay}
                    </a>
                    {state.config.secondaryPhone && (
                      <a
                        href={`tel:+${state.config.secondaryPhone.replace(/\D/g, '')}`}
                        className="hover:text-[#FBBF24] underline decoration-white/30 underline-offset-2"
                      >
                        · {state.config.secondaryPhone}
                      </a>
                    )}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Mail className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                    <a href={mailHref} className="hover:text-[#FBBF24] underline decoration-white/30 underline-offset-2">
                      {state.config.email}
                    </a>
                    <a
                      href="mailto:st.xavierspschoolkorba@yahoo.com"
                      className="hover:text-[#FBBF24] underline decoration-white/30 underline-offset-2 text-[11px]"
                    >
                      · st.xavierspschoolkorba@yahoo.com
                    </a>
                  </p>
                  {state.config.website && (
                    <p className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                      <a
                        href={state.config.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#FBBF24] underline decoration-white/30 underline-offset-2"
                      >
                        stxavierskorba.com
                      </a>
                    </p>
                  )}
                </div>
              </div>

              <div className="md:col-span-2 space-y-3 text-xs sm:text-[13px]">
                <h3 className="font-display text-sm font-extrabold text-white">{isHi ? 'त्वरित लिंक' : 'Quick Links'}</h3>
                <ul className="space-y-2 text-[#C8E1EB]">
                  {navLinks.slice(0, 5).map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToAnchor(link.href);
                        }}
                        className="hover:text-[#FBBF24] transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-2 space-y-3 text-xs sm:text-[13px]">
                <h3 className="font-display text-sm font-extrabold text-white">{isHi ? 'संसाधन' : 'Resources'}</h3>
                <ul className="space-y-2 text-[#C8E1EB]">
                  <li>
                    <button type="button" onClick={() => onEnterWorkspace('parent_portal')} className="hover:text-[#FBBF24] transition-colors text-left">
                      {isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onEnterWorkspace('dashboard')} className="hover:text-[#FBBF24] transition-colors text-left">
                      {isHi ? 'स्कूल ऑपरेटिंग सिस्टम' : 'School Admin OS'}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setShowFeeTable(true);
                        document.getElementById('academics')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="hover:text-[#FBBF24] transition-colors text-left"
                    >
                      {isHi ? 'शुल्क तालिका' : 'Fee Structure'}
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={openTour} className="hover:text-[#FBBF24] transition-colors text-left">
                      {isHi ? 'वर्चुअल कैंपस टूर' : 'Virtual Campus Tour'}
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onOpenDisclosure?.()} className="hover:text-[#FBBF24] transition-colors text-left font-semibold text-[#FDE68A]">
                      {isHi ? 'अनिवार्य सार्वजनिक प्रकटीकरण (CBSE)' : 'Mandatory Public Disclosure'}
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4 space-y-3">
                <div className="relative space-y-2">
                  <div className="flex items-end justify-between gap-2">
                    <h3 className="font-display text-sm font-extrabold text-white">
                      {isHi ? 'विद्यालय न्यूज़लेटर से जुड़ें' : 'Sign up Newsletter'}
                    </h3>
                    <AnimatedGoldenEnvelope className="w-20 h-16 -mb-3 shrink-0" />
                  </div>

                  <p className="text-xs text-[#C8E1EB]">
                    {isHi
                      ? 'प्रवेश तिथियाँ, कार्यक्रम और विद्यालय समाचार सीधे अपने ईमेल पर प्राप्त करें।'
                      : 'Receive admission dates, seasonal events, and campus news directly in your inbox.'}
                  </p>

                  {newsletterSubscribed ? (
                    <div
                      data-testid="newsletter-confirmation"
                      className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#184353] border border-[#347086] text-xs font-semibold text-[#D6F5E3]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                      <span>
                        {isHi
                          ? `${newsletterSubscribed} को सफलतापूर्वक जोड़ा गया!`
                          : `Subscribed ${newsletterSubscribed} for St. Xavier's Korba updates!`}
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-2">
                      <div className="flex items-center bg-white rounded-full p-1 shadow-md">
                        <label htmlFor="newsletter-email-campus" className="sr-only">
                          {isHi ? 'ईमेल पता' : 'Email address'}
                        </label>
                        <input
                          id="newsletter-email-campus"
                          type="email"
                          value={newsletterEmail}
                          onChange={(e) => setNewsletterEmail(e.target.value)}
                          placeholder={isHi ? 'अपना ईमेल पता लिखें...' : 'Enter your email address...'}
                          className="flex-1 min-w-0 px-3.5 py-2 text-xs sm:text-sm text-[#1A2E4C] placeholder:text-[#526C85] bg-transparent focus:outline-none"
                          required
                        />
                        <button
                          type="submit"
                          disabled={newsletterSaving}
                          aria-label={isHi ? 'जुड़ें — न्यूज़लेटर सदस्यता लें' : 'Join newsletter'}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold text-white bg-gradient-to-b from-[#F8AA1E] to-[#EC940E] hover:from-[#F9B432] hover:to-[#DF8807] disabled:opacity-60 rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{newsletterSaving ? '...' : isHi ? 'जुड़ें' : 'Join'}</span>
                        </button>
                      </div>
                      {newsletterError && (
                        <p role="alert" className="text-xs font-semibold text-[#FDE68A] pl-2">
                          {newsletterError}
                        </p>
                      )}
                    </form>
                  )}
                </div>

                <div className="relative flex items-end justify-center sm:justify-end gap-5 pt-2">
                  <AnimatedFooterRobot className="w-24 sm:w-28 h-28 sm:h-32 shrink-0" />
                  <AnimatedFooterCat className="w-24 sm:w-28 h-20 sm:h-24 shrink-0" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#173F4E] border-t border-white/10">
            <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-[#FDE68A]">
                  {isHi ? 'शिकायत एवं DPDP निवारण अधिकारी:' : 'Grievance & DPDP Redressal Officer:'}{' '}
                  {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).name}
                </p>
                <p className="text-[#C8E1EB]">
                  {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).email} ·{' '}
                  {(state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER).phone}
                </p>
              </div>
              <p className="text-[11px] text-[#A9CBD8] max-w-md">
                {isHi
                  ? 'छात्र फ़ोटो/मीडिया: वास्तविक तस्वीरें केवल सत्यापित अभिभावक सहमति के बाद ही प्रकाशित की जाती हैं।'
                  : 'Sample imagery is illustrative. Real student photos are published only with verifiable parental consent on record.'}
              </p>
            </div>
            <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-[11px] sm:text-xs text-[#A9CBD8]">
              <span>
                {isHi
                  ? 'मैट्रिक्स कॉर्पोरेशन द्वारा डिज़ाइन डेमो। सभी कक्षा, शुल्क, कार्यक्रम तिथियाँ, फ़ोन नंबर व क्षेत्रफल आँकड़े सैंपल/पुष्टिकरण अधीन हैं। यह विद्यालय की आधिकारिक वेबसाइट नहीं है।'
                  : 'Design demo by Matrics Corporation, with sample data. Infrastructure figures, leadership listings, event dates, and phone numbers are pending confirmation by school management. Not the school’s official website.'}
              </span>
              <span>{state.config.foundationName}</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
