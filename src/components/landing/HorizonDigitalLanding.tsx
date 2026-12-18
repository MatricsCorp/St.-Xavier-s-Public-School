import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  Phone,
  Play,
  Printer,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import heritageCampusHeroImg from '../../assets/images/sxps_heritage_campus_hero_1797560432341.jpg';
import libraryMonographImg from '../../assets/images/sxps_library_monograph_1797560423765.jpg';
import steamLabImg from '../../assets/images/sxps_steam_robotics_lab_1797560425993.jpg';
import { formatVariantCopy, pickVariantText, type LandingVariantSpec } from '../../core/landingVariants';
import { formatINR } from '../../core/schoolEngine';
import type { LandingController } from '../../hooks/useLandingController';
import type { SchoolStore } from '../../state/useSchoolStore';
import type { NavSection } from '../DashboardView';
import { LandingAdmissionsAndPortals } from '../LandingAdmissionsAndPortals';
import { ResilientImage } from '../LandingModals';
import type { PrintablePayload } from '../PrintableDocumentModal';
import { XavierSunriseCrest } from '../SchoolCrestLogo';

interface Props {
  controller: LandingController;
  spec: LandingVariantSpec;
  store: SchoolStore;
  onEnterWorkspace: (section?: NavSection) => void;
  onPrint: (doc: PrintablePayload) => void;
}

export function HorizonDigitalLanding({ controller, spec, store, onEnterWorkspace, onPrint }: Props) {
  const {
    state,
    language,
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
  } = controller;

  const session = state.config.activeSession;

  const streamsList = isHi
    ? [
        { code: 'PCM', title: 'गणित संकाय (PCM)', desc: 'भौतिकी, रसायन विज्ञान, गणित एवं राष्ट्रीय इंजीनियरिंग प्रवेश तैयारी।' },
        { code: 'PCB', title: 'जीव विज्ञान (PCB)', desc: 'चिकित्सा, जैव-प्रौद्योगिकी व राष्ट्रीय मेडिकल प्रवेश परीक्षा मार्गदर्शन।' },
        { code: 'COM', title: 'वाणिज्य (Commerce)', desc: 'लेखांकन, व्यवसाय अध्ययन, अर्थशास्त्र व उद्यमिता अभ्यास।' },
        { code: 'HUM', title: 'मानविकी (Humanities)', desc: 'इतिहास, राजनीति विज्ञान, मनोविज्ञान, लीगल स्टडीज़ व ललित कला।' },
      ]
    : [
        { code: 'PCM', title: 'Science — Mathematics', desc: 'Physics, Chemistry, Mathematics & national engineering exam readiness.' },
        { code: 'PCB', title: 'Science — Biology', desc: 'Biology, Chemistry, Physics & medical/life-science entrance track.' },
        { code: 'COM', title: 'Commerce & Finance', desc: 'Accountancy, Business Studies, Economics & Entrepreneurship projects.' },
        { code: 'HUM', title: 'Humanities & Computing', desc: 'Computer Science, Legal Studies, Psychology & national-exam mentoring.' },
      ];

  const newElectives = isHi
    ? ['लीगल स्टडीज़', 'उद्यमिता', 'मनोविज्ञान (Psychology)', 'कथक', 'नृत्य (Dance)', 'चित्रकला (Painting)']
    : ['Legal Studies', 'Entrepreneurship', 'Psychology', 'Kathak', 'Dance', 'Painting'];

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#0F172A] overflow-x-clip">
      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="sticky top-0 z-30 h-[72px] bg-[#0B1628]/95 backdrop-blur-md border-b border-slate-800 text-white">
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
            <span className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-white">
              {isHi ? 'सेंट जेवियर्स कोरबा' : "St. Xavier's Korba"}
            </span>
          </a>

          <nav aria-label="Horizon Primary Navigation" className="hidden lg:flex items-center gap-6">
            {navLinks.slice(0, 5).map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToAnchor(link.href);
                }}
                className="text-[13px] font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace('parent_portal')}
              className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>{isHi ? 'पोर्टल' : 'Parent Portal'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => (mobileNavOpen ? closeMobileNav() : openMobileNav())}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              className="lg:hidden p-2 text-slate-200 hover:bg-slate-800 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            aria-label="Mobile Horizon Navigation"
            className="lg:hidden bg-[#0F1E36] border-b border-slate-800 px-5 py-4 space-y-1 shadow-xl"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => closeMobileNav()}
                className="block px-3 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800 rounded-lg"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-800 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onEnterWorkspace('attendance')}
                className="py-2.5 px-3 text-xs font-bold text-slate-100 border border-slate-700 bg-slate-900 rounded-lg min-h-[44px]"
              >
                {isHi ? 'शिक्षक डेस्क' : 'Teacher Desk'}
              </button>
              <button
                type="button"
                onClick={() => onEnterWorkspace('dashboard')}
                className="py-2.5 px-3 text-xs font-bold text-white bg-[#1D4ED8] rounded-lg min-h-[44px]"
              >
                {isHi ? 'एडमिन स्कूल OS' : 'School Admin OS'}
              </button>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* MIDNIGHT EXECUTIVE HERO + FULL-WIDTH CBSE DISCLOSURE BAR */}
        <section className="bg-[#0B1628] text-white border-b border-slate-800">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="text-xs font-mono-tabular uppercase tracking-wider text-amber-400">
                    {formatVariantCopy(pickVariantText(spec.hero.kickerEn, spec.hero.kickerHi, language), session)}
                  </p>

                  <h1
                    className="font-display font-extrabold tracking-tight text-white leading-[1.06]"
                    style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
                  >
                    <span className="block">{pickVariantText(spec.hero.headlineLine1En, spec.hero.headlineLine1Hi, language)}</span>
                    <span className="block text-[#60A5FA] mt-1">
                      {pickVariantText(spec.hero.headlineAccentEn, spec.hero.headlineAccentHi, language)}
                    </span>
                  </h1>

                  <p className="text-base text-slate-300 leading-relaxed max-w-[54ch]">
                    {pickVariantText(spec.hero.subtitleEn, spec.hero.subtitleHi, language)}
                  </p>
                </div>

                <div className="space-y-5 pt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#admissions"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToAnchor('#admissions');
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#2563EB] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <span>{formatVariantCopy(pickVariantText(spec.hero.primaryCtaEn, spec.hero.primaryCtaHi, language), session)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => scrollToAnchor('#connected-portals')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-slate-100 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <Cpu className="w-4 h-4 text-[#60A5FA]" />
                      <span>{pickVariantText(spec.hero.secondaryCtaEn, spec.hero.secondaryCtaHi, language)}</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 border-t border-slate-800 pt-3">
                    {pickVariantText(spec.hero.trustLineEn, spec.hero.trustLineHi, language)}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <div className="flex-1 flex flex-col rounded-xl border border-slate-700/80 bg-[#112038] p-2 overflow-hidden">
                  <div className="relative flex-1 min-h-[280px] sm:min-h-[340px] rounded-lg overflow-hidden">
                    <ResilientImage
                      src={steamLabImg}
                      alt="Students collaborating inside a modern CBSE science and robotics laboratory"
                      fallbackTitle="7 STEAM & Computing Labs"
                      className="w-full h-full lg:h-full object-cover"
                    />
                  </div>
                  <div className="pt-2.5 px-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                    <span>
                      {isHi
                        ? '7 विशेष विज्ञान व कंप्यूटर प्रयोगशालाएँ · 135 वर्ग मीटर प्रयोगशाला क्षेत्र'
                        : '7 Dedicated Science & Computer Labs · 135 sq.m. Innovation Wing'}
                    </span>
                    <button
                      type="button"
                      onClick={openTour}
                      className="inline-flex items-center gap-1 font-bold text-[#60A5FA] hover:text-white whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isHi ? 'कैंपस टूर' : 'Launch Tour'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* FULL-WIDTH 4-COL TABULAR CBSE DISCLOSURE STRIP */}
            <dl className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-700/80 bg-[#112038] divide-y sm:divide-y-0 sm:divide-x divide-slate-700/80">
              {spec.disclosureStrip.map((stat) => (
                <div key={stat.labelEn} className="px-5 py-4 space-y-1">
                  <dt className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    {pickVariantText(stat.labelEn, stat.labelHi, language)}
                  </dt>
                  <dd className="font-mono-tabular text-lg font-bold text-white">
                    {pickVariantText(stat.valueEn, stat.valueHi, language)}
                  </dd>
                  <dd className="text-xs text-slate-300">
                    {pickVariantText(stat.subEn, stat.subHi, language)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* SECTION 1: DIGITAL CAMPUS OS & GOVERNANCE BENTO (#about / #connected-portals) */}
        <section id="about" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  {pickVariantText(spec.aboutSection.eyebrowEn, spec.aboutSection.eyebrowHi, language)}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                  {pickVariantText(spec.aboutSection.titleEn, spec.aboutSection.titleHi, language)}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {pickVariantText(spec.aboutSection.leadEn, spec.aboutSection.leadHi, language)}
                </p>
              </div>
              <p className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-4 py-3 max-w-sm">
                {pickVariantText(spec.aboutSection.quoteOrStatementEn, spec.aboutSection.quoteOrStatementHi, language)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {spec.aboutSection.pillars.map((pillar) => (
                <article
                  key={pillar.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 shadow-sm"
                >
                  <p className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">{pillar.indexLabel}</p>
                  <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
                    {isHi ? pillar.titleHi : pillar.titleEn}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    {isHi ? pillar.subtitleHi : pillar.subtitleEn}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isHi ? pillar.bodyHi : pillar.bodyEn}
                  </p>
                </article>
              ))}
            </div>

            {/* Role-Based Digital OS Bento + Institutional Management */}
            <div id="connected-portals" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 bg-[#0B1628] text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-mono-tabular uppercase tracking-wider text-amber-400">
                    {isHi ? 'प्रबंधन एवं लाइव स्कूल OS' : 'Role-Gated School Operating System'}
                  </p>
                  <h3 className="font-display text-2xl font-extrabold">
                    {isHi
                      ? 'अभिभावक, शिक्षक और प्रधानाचार्य के लिए तीन त्वरित कार्यक्षेत्र'
                      : 'Three Role-Protected Portals Under One Roof'}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {isHi
                      ? 'ऑनलाइन उपस्थिति, फ़ीस रसीद, परीक्षा अंक अनुमोदन, SMS अलर्ट और छात्र 360° प्रोफ़ाइल बिना किसी अतिरिक्त ऐप के सीधे ब्राउज़र में।'
                      : 'Live attendance sheets, immutable sequential fee receipts, exam marks moderation, parent SMS digests, and Student 360° dossiers directly in browser.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('parent_portal')}
                    className="p-4 rounded-lg bg-[#112038] hover:bg-[#172C4D] border border-slate-700 text-left transition-colors space-y-2"
                  >
                    <Users className="w-5 h-5 text-[#60A5FA]" />
                    <p className="text-sm font-bold text-white">{isHi ? 'अभिभावक पोर्टल' : 'Parent Portal'}</p>
                    <p className="text-xs text-slate-400">{isHi ? 'उपस्थिति, गृहकार्य व रसीद' : 'Attendance & Receipts'}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('attendance')}
                    className="p-4 rounded-lg bg-[#112038] hover:bg-[#172C4D] border border-slate-700 text-left transition-colors space-y-2"
                  >
                    <GraduationCap className="w-5 h-5 text-amber-400" />
                    <p className="text-sm font-bold text-white">{isHi ? 'शिक्षक डेस्क' : 'Teacher Desk'}</p>
                    <p className="text-xs text-slate-400">{isHi ? 'कक्षा उपस्थिति व अंक' : 'Roll Call & Marks'}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="p-4 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] border border-blue-500 text-left transition-colors space-y-2"
                  >
                    <ShieldCheck className="w-5 h-5 text-white" />
                    <p className="text-sm font-bold text-white">{isHi ? 'प्रशासन OS' : 'Admin & Principal'}</p>
                    <p className="text-xs text-blue-100">{isHi ? 'प्रवेश, शुल्क व अनुमोदन' : 'Admissions & Ledger'}</p>
                  </button>
                </div>
              </div>

              <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-sm flex flex-col justify-between">
                <div className="space-y-1 border-b border-slate-200 pb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    {isHi ? 'संस्थागत नेतृत्व · कोरबा' : 'Executive Leadership · Korba'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isHi
                      ? 'संस्थापिका स्व. श्रीमती बबली झा की स्मृति में · कोरबा डेवलपमेंट एजुकेशनल सोसाइटी'
                      : 'Honouring Founder Smt. Babli Jha · Korba Development Educational Society'}
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {leaders.map((leader) => (
                    <div key={leader.name} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {isHi ? leader.roleHi : leader.roleEn}
                      </dt>
                      <dd className="text-sm font-extrabold text-[#0F172A] mt-0.5">{leader.name}</dd>
                      <dd className="text-[11px] text-slate-600 mt-0.5">{isHi ? leader.noteHi : leader.noteEn}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            </div>
          </div>
        </section>

        {/* SECTION 2: ASYMMETRIC STEAM STREAMS, ELECTIVES & FEE LEDGER (#academics) */}
        <section id="academics" className="py-16 lg:py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  {isHi ? 'सीबीएसई पाठ्यक्रम एवं संकाय' : 'CBSE Academic Matrix · Nursery – Class XII'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                  {pickVariantText(spec.academicsSection.titleEn, spec.academicsSection.titleHi, language)}
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  {pickVariantText(spec.academicsSection.subtitleEn, spec.academicsSection.subtitleHi, language)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowFeeTable((v) => !v)}
                aria-expanded={showFeeTable}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#0B1628] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
              >
                <BookOpen className="w-4 h-4 text-[#60A5FA]" />
                <span>
                  {showFeeTable
                    ? isHi
                      ? 'शुल्क तालिका बंद करें'
                      : 'Hide Annual Fee Table'
                    : isHi
                      ? `सत्र ${session} शुल्क तालिका देखें`
                      : `View ${session} Fee Structure`}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 Cols: Streams + 6 Newly Added Electives */}
              <div className="lg:col-span-7 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {streamsList.map((stream) => (
                    <div key={stream.code} className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                      <p className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">{stream.code}</p>
                      <h3 className="font-display text-base font-extrabold text-[#0F172A]">{stream.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{stream.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-xl bg-[#EFF6FF] border border-blue-200 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    {isHi ? 'नए प्रारंभ किए गए सीबीएसई विषय (2026–27)' : 'Six Newly Added CBSE Electives'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-semibold text-[#0F172A]">
                    {newElectives.map((subj) => (
                      <div key={subj} className="px-3 py-2 bg-white border border-blue-100 rounded-lg">
                        {subj}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Interactive Curriculum Pillar Switcher */}
              <div className="lg:col-span-5 bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Curriculum track selector">
                  {curriculumTracks.map((track, idx) => {
                    const selected = idx === activeCurriculumIdx;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveCurriculumIdx(idx)}
                        className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                          selected
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {track.id === 'steam'
                          ? isHi
                            ? 'STEAM संकाय'
                            : 'STEAM'
                          : track.id === 'arts'
                            ? isHi
                              ? 'कला व विषय'
                              : 'Arts & Electives'
                            : isHi
                              ? 'खेल व स्वास्थ्य'
                              : 'Sports & Wellness'}
                      </button>
                    );
                  })}
                </div>

                <div className="aspect-[16/10] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  <ResilientImage
                    src={activeTrack.id === 'steam' ? steamLabImg : activeTrack.id === 'arts' ? libraryMonographImg : heritageCampusHeroImg}
                    alt={isHi ? activeTrack.titleHi : activeTrack.titleEn}
                    fallbackTitle={activeTrack.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
                    {isHi ? activeTrack.titleHi : activeTrack.titleEn}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isHi ? activeTrack.detailsHi : activeTrack.detailsEn}
                  </p>
                  <p className="text-xs font-semibold text-[#1D4ED8] pt-1">
                    {(isHi ? activeTrack.highlightsHi : activeTrack.highlightsEn).join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            {showFeeTable && (
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 overflow-x-auto">
                <p className="text-sm font-extrabold text-[#0F172A] mb-3">
                  {isHi
                    ? `वार्षिक शुल्क तालिका (${session}) — नर्सरी से कक्षा 12`
                    : `Annual Tuition & Fee Schedule (${session}) — Nursery through Class XII`}
                </p>
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600">
                      <th className="py-2 pr-4 font-bold">{isHi ? 'कक्षा' : 'Class'}</th>
                      <th className="py-2 px-3 font-bold text-right">{isHi ? 'प्रवेश' : 'Admission'}</th>
                      <th className="py-2 px-3 font-bold text-right">{isHi ? 'वार्षिक ट्यूशन' : 'Annual Tuition'}</th>
                      <th className="py-2 px-3 font-bold text-right">{isHi ? 'परीक्षा' : 'Exam Fee'}</th>
                      <th className="py-2 pl-3 font-bold text-right">{isHi ? 'किस्त' : 'Plan'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80">
                    {sortedFeeStructures.map((fs) => (
                      <tr key={fs.id}>
                        <td className="py-2 pr-4 font-bold text-[#0F172A]">{fs.className}</td>
                        <td className="py-2 px-3 text-right font-mono-tabular text-slate-600">{formatINR(fs.admissionFee)}</td>
                        <td className="py-2 px-3 text-right font-mono-tabular font-bold text-[#1D4ED8]">{formatINR(fs.tuitionAnnual)}</td>
                        <td className="py-2 px-3 text-right font-mono-tabular text-slate-600">{formatINR(fs.examFee)}</td>
                        <td className="py-2 pl-3 text-right capitalize text-slate-600">{fs.installmentPlan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: CAMPUS MEDIA, GALLERY & AESTHETIKA (#campus-life) */}
        <section id="campus-life" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  {isHi ? '12,909 वर्ग मी. परिसर एवं प्रकाशन' : 'Infrastructure, Photo Archive & Aesthetika'}
                </p>
                <h2 className="font-display text-3xl font-extrabold text-[#0F172A]">
                  {isHi ? '62 कक्षाएँ, 260 वर्ग मी. पुस्तकालय एवं परिसर झलक' : '62 Classrooms, 260 sq.m. Library & Campus Gallery'}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="https://fliphtml5.com/hflykm/vqkm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#0F172A] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg whitespace-nowrap"
                >
                  <span>{isHi ? 'एस्थेटिका अंक 10' : 'Aesthetika Vol. 10'}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#1D4ED8]" />
                </a>
                <a
                  href="https://fliphtml5.com/espyq/blbw/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#0F172A] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg whitespace-nowrap"
                >
                  <span>{isHi ? 'अंक 9' : 'Vol. 9'}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#1D4ED8]" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  img: heritageCampusHeroImg,
                  idx: 0,
                  title: isHi ? 'आई.टी.आई. रामपुर मुख्य प्रांगण' : 'I.T.I. Rampur Main Quadrangle',
                  caption: isHi ? '12,909 वर्ग मी. सुरक्षित सीबीएसई परिसर व खेल क्षेत्र' : '12,909 sq.m. CBSE Senior Secondary campus & quadrangle.',
                },
                {
                  img: steamLabImg,
                  idx: 1,
                  title: isHi ? '7 विज्ञान व कंप्यूटर प्रयोगशालाएँ' : '7 Science & Computer Labs',
                  caption: isHi ? '135 वर्ग मीटर प्रयोगात्मक प्रयोगशाला विंग' : '135 sq.m. interdisciplinary laboratory & project wing.',
                },
                {
                  img: libraryMonographImg,
                  idx: 2,
                  title: isHi ? '260 वर्ग मी. पुस्तकालय कक्ष' : '260 sq.m. School Reading Library',
                  caption: isHi ? 'संदर्भ पुस्तकें एवं एस्थेटिका संपादकीय संग्रह' : 'Academic reference library and Aesthetika reading tables.',
                },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => openLightbox(card.idx)}
                  className="text-left group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:border-[#1D4ED8] transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                    <ResilientImage
                      src={card.img}
                      alt={card.title}
                      fallbackTitle={card.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 space-y-1">
                    <h3 className="font-display text-base font-extrabold text-[#0F172A]">{card.title}</h3>
                    <p className="text-xs text-slate-600">{card.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: EVENTS & OFFICIAL CIRCULARS (#events) */}
        <section id="events" className="py-16 lg:py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  {isHi ? 'कैलेंडर एवं डिजिटल सूचना डेस्क' : 'Academic Events & Official Circulars'}
                </p>
                <h2 className="font-display text-3xl font-extrabold text-[#0F172A] mt-1">
                  {isHi ? 'आगामी कार्यक्रम एवं परिपत्र' : 'Upcoming Campus Milestones'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace('parent_portal')}
                className="text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                {isHi ? 'पोर्टल में सभी सूचनाएँ देखें' : 'View all notices inside Portal'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 space-y-3">
                {upcomingEvents.map((evt) => (
                  <article key={evt.id} className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <p className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">{isHi ? evt.dateHi : evt.dateEn}</p>
                    <h3 className="font-display text-lg font-extrabold text-[#0F172A]">{isHi ? evt.titleHi : evt.titleEn}</h3>
                    <p className="text-xs sm:text-sm text-slate-600">{isHi ? evt.descHi : evt.descEn}</p>
                  </article>
                ))}
              </div>

              <div className="lg:col-span-6 space-y-3">
                {state.notices.map((notice) => (
                  <article key={notice.id} className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular">{notice.publishedAt} · {notice.audience}</span>
                      <button
                        type="button"
                        onClick={() => onPrint({ type: 'notice', notice })}
                        className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] hover:underline whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{isHi ? 'प्रिंट करें' : 'Print Circular'}</span>
                      </button>
                    </div>
                    <h4 className="font-display text-base font-extrabold text-[#0F172A]">
                      {isHi && notice.titleHi ? notice.titleHi : notice.titleEn}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {isHi && notice.bodyHi ? notice.bodyHi : notice.bodyEn}
                    </p>
                  </article>
                ))}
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

      {/* EXECUTIVE DARK SLATE FOOTER */}
      <footer id="contact" className="bg-[#0B1628] text-slate-200 border-t border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <XavierSunriseCrest className="w-8 h-7 shrink-0" />
                <p className="font-display text-lg font-extrabold text-white">
                  {isHi ? 'सेंट जेवियर्स पब्लिक स्कूल, कोरबा' : "St. Xavier's Public School, Korba"}
                </p>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                {isHi
                  ? 'कोरबा डेवलपमेंट एजुकेशनल सोसाइटी · सीबीएसई 3330048 · विद्यालय कोड 15245 · स्था. 2001।'
                  : 'Managed by Korba Development Educational Society · CBSE Affiliation No. 3330048 · School Code 15245 · Est. 2001.'}
              </p>
              <div className="pt-2 space-y-1.5 text-xs text-slate-300">
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#60A5FA] shrink-0 mt-0.5" />
                  <span>{isHi ? state.config.locationHi : state.config.location}</span>
                </p>
                <p className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                  <span>
                    {isHi ? 'प्राचार्या: ' : 'Principal: '}
                    {cleanPrincipalName}
                  </span>
                </p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular">
                  <Phone className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                  <a href={telHref} className="hover:text-white underline underline-offset-2">{cleanPhoneDisplay}</a>
                  {state.config.secondaryPhone && (
                    <a href={`tel:+${state.config.secondaryPhone.replace(/\D/g, '')}`} className="hover:text-white underline underline-offset-2">
                      · {state.config.secondaryPhone}
                    </a>
                  )}
                </p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Mail className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                  <a href={mailHref} className="hover:text-white underline underline-offset-2">{state.config.email}</a>
                </p>
                {state.config.website && (
                  <p className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                    <a href={state.config.website} target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-2">
                      stxavierskorba.com
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs">
              <p className="uppercase tracking-wider text-slate-400 font-bold">
                {isHi ? 'त्वरित पोर्टल एवं अनुभाग' : 'Navigation & School OS'}
              </p>
              <ul className="space-y-2">
                {navLinks.slice(0, 5).map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToAnchor(link.href);
                      }}
                      className="text-slate-300 hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <button type="button" onClick={() => onEnterWorkspace('dashboard')} className="text-[#60A5FA] font-semibold hover:text-white">
                    {isHi ? 'स्टाफ़ एवं एडमिन लॉगिन' : 'Staff & Admin Login'}
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="uppercase tracking-wider text-xs text-slate-400 font-bold">
                {isHi ? 'विद्यालय समाचार अपडेट' : 'Digital Campus Alerts'}
              </p>
              <p className="text-xs text-slate-300">
                {isHi
                  ? 'प्रवेश कैलेंडर व शैक्षणिक परिपत्र सीधे ईमेल पर प्राप्त करें।'
                  : 'Subscribe for Korba admissions windows, board exam alerts, and official circulars.'}
              </p>
              {newsletterSubscribed ? (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#112038] border border-slate-700 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{newsletterSubscribed}</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label htmlFor="newsletter-email-horizon" className="sr-only">
                      {isHi ? 'ईमेल पता' : 'Email address'}
                    </label>
                    <input
                      id="newsletter-email-horizon"
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder={isHi ? 'ईमेल पता...' : 'Email address...'}
                      className="flex-1 min-w-0 px-3 py-2 text-xs text-white bg-[#112038] border border-slate-700 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-[#60A5FA]"
                      required
                    />
                    <button
                      type="submit"
                      disabled={newsletterSaving}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#2563EB] rounded-lg whitespace-nowrap shrink-0 min-h-[36px]"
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

          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>© {new Date().getFullYear()} {state.config.schoolName} · {state.config.location}</span>
            <span>{state.config.foundationName}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
