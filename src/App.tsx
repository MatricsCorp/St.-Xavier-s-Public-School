import { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bot,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  CreditCard,
  Globe,
  GraduationCap,
  Languages,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { NavSection } from './components/DashboardView';
import { EdgeSwipeBackOverlay } from './components/EdgeSwipeBackOverlay';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPageView } from './components/LandingPageView';
import { PrintableDocumentModal, type PrintablePayload } from './components/PrintableDocumentModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SchoolCrestLogo } from './components/SchoolCrestLogo';
import { getBackButtonLabel } from './core/navigationEngine';
import { ROLE_LABELS, t } from './data/i18n';
import { useAppNavigation } from './hooks/useAppNavigation';
import { useSchoolStore } from './state/useSchoolStore';
import type { UserRole } from './types/school';

const DashboardView = lazy(() => import('./components/DashboardView').then((m) => ({ default: m.DashboardView })));
const StudentsAdmissionsView = lazy(() =>
  import('./components/StudentsAdmissionsView').then((m) => ({ default: m.StudentsAdmissionsView }))
);
const AcademicsAttendanceView = lazy(() =>
  import('./components/AcademicsAttendanceView').then((m) => ({ default: m.AcademicsAttendanceView }))
);
const FeesAccountingView = lazy(() =>
  import('./components/FeesAccountingView').then((m) => ({ default: m.FeesAccountingView }))
);
const ExamsDocumentsView = lazy(() =>
  import('./components/ExamsDocumentsView').then((m) => ({ default: m.ExamsDocumentsView }))
);
const CommunicationAutomationView = lazy(() =>
  import('./components/CommunicationAutomationView').then((m) => ({ default: m.CommunicationAutomationView }))
);
const ParentPortalView = lazy(() =>
  import('./components/ParentPortalView').then((m) => ({ default: m.ParentPortalView }))
);
const CampusHrWelfareView = lazy(() =>
  import('./components/CampusHrWelfareView').then((m) => ({ default: m.CampusHrWelfareView }))
);
const AiAssistantSettingsView = lazy(() =>
  import('./components/AiAssistantSettingsView').then((m) => ({ default: m.AiAssistantSettingsView }))
);

export default function App() {
  const store = useSchoolStore();
  const {
    state,
    language,
    setLanguage,
    activeRole,
    setActiveRole,
    firebaseUser,
    userAccount,
    authReady,
    authLoadingAccount,
    effectivelyOnline,
    simulatedOffline,
    setSimulatedOffline,
    offlineQueue,
    syncOfflineQueueNow,
    toast,
    setToast,
    notify,
    handleGoogleSignIn,
    handleSignOut,
  } = store;

  const nav = useAppNavigation();
  const showLanding = nav.route.surface === 'landing';
  const activeSection = nav.route.section;
  const mobileMenuOpen = nav.route.surface === 'workspace' && nav.route.overlay === 'mobile_menu';

  const [globalSearch, setGlobalSearch] = useState('');
  const [printableDoc, setPrintableDoc] = useState<PrintablePayload | null>(null);

  const handleOpenPrint = (doc: PrintablePayload) => {
    setPrintableDoc(doc);
    nav.openOverlay('print_doc');
  };

  const handleClosePrint = () => {
    nav.closeOverlay('print_doc');
  };

  const activePrintableDoc = nav.route.overlay === 'print_doc' ? printableDoc : null;

  // B16: Verify HMAC-signed Parent Portal deep links before opening documents
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const docType = params.get('portal_doc');
    const refId = params.get('ref');
    const guardianId = params.get('g');
    const token = params.get('token');
    if (!docType || !refId) return;

    let cancelled = false;
    const verifyAndOpen = async () => {
      if (!token) {
        notify(
          'error',
          language === 'hi'
            ? 'अमान्य या अहस्ताक्षरित पोर्टल लिंक। कृपया विद्यालय द्वारा भेजा गया नवीनतम लिंक खोलें या साइन इन करें।'
            : 'Portal link requires a verified security token. Please open the signed link sent by the school or sign in.'
        );
        return;
      }
      try {
        const res = await fetch(`/api/portal-links/verify?token=${encodeURIComponent(token)}`);
        const data = (await res.json()) as {
          valid?: boolean;
          docType?: string;
          refId?: string;
          guardianId?: string;
          error?: string;
        };
        if (cancelled) return;
        if (
          !res.ok ||
          !data.valid ||
          data.docType !== docType ||
          data.refId !== refId ||
          (guardianId && data.guardianId && data.guardianId !== guardianId)
        ) {
          notify('error', data.error || 'Portal document link expired or invalid.');
          return;
        }
      } catch {
        if (!cancelled) notify('error', 'Unable to verify portal document link while offline.');
        return;
      }

      if (guardianId && state.students.some((s) => s.guardianId === guardianId)) {
        store.setActiveGuardianId(guardianId);
      }

      if (docType === 'fee_receipt') {
        const tx = state.feeTransactions.find((t) => t.receiptNumber === refId);
        const student = tx ? state.students.find((s) => s.studentId === tx.studentId) : undefined;
        if (tx && student && (!guardianId || student.guardianId === guardianId)) {
          handleOpenPrint({ type: 'fee_receipt', tx, student });
        }
      } else if (docType === 'report_card') {
        const result = state.examResults.find((r) => r.id === refId && r.status === 'published');
        const student = result ? state.students.find((s) => s.studentId === result.studentId) : undefined;
        if (result && student && (!guardianId || student.guardianId === guardianId)) {
          handleOpenPrint({ type: 'report_card', result, student });
        }
      } else if (docType === 'notice') {
        const notice = state.notices.find((n) => n.id === refId);
        if (notice) {
          handleOpenPrint({ type: 'notice', notice });
        }
      }
    };

    void verifyAndOpen();
    return () => {
      cancelled = true;
    };
    // Run once on initial deep-link mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navItems: { id: NavSection; label: string; icon: typeof LayoutDashboard; hidden?: boolean }[] = [
    { id: 'dashboard', label: t(language, 'dashboard'), icon: LayoutDashboard, hidden: activeRole === 'guardian' || activeRole === 'student' },
    { id: 'students', label: t(language, 'students'), icon: GraduationCap, hidden: activeRole === 'guardian' || activeRole === 'student' },
    { id: 'attendance', label: t(language, 'attendance'), icon: CalendarCheck, hidden: activeRole === 'guardian' || activeRole === 'student' },
    { id: 'fees', label: t(language, 'fees'), icon: CreditCard, hidden: activeRole === 'guardian' || activeRole === 'student' },
    { id: 'exams', label: t(language, 'exams'), icon: ClipboardCheck, hidden: activeRole === 'guardian' || activeRole === 'student' },
    { id: 'communications', label: t(language, 'communications'), icon: Bell, hidden: activeRole === 'guardian' || activeRole === 'student' },
    { id: 'parent_portal', label: t(language, 'parentPortal'), icon: Users },
    { id: 'campus_hr', label: t(language, 'campusHr'), icon: Building2, hidden: activeRole === 'guardian' || activeRole === 'student' },
    { id: 'ai_settings', label: t(language, 'aiSettings'), icon: Bot, hidden: activeRole === 'guardian' || activeRole === 'student' },
  ];

  const effectiveSection: NavSection =
    activeRole === 'guardian' || activeRole === 'student' ? 'parent_portal' : activeSection;

  const currentNavLabel = navItems.find((n) => n.id === effectiveSection)?.label ?? t(language, 'dashboard');
  const backButtonLabel = getBackButtonLabel(nav.previousRoute, language);

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim() && activeRole !== 'guardian' && activeRole !== 'student') {
      nav.navigateSection('students', 'directory');
    }
  };

  const handleEnterWorkspace = (section?: NavSection) => {
    if (section) {
      nav.enterWorkspace(section);
      return;
    }
    nav.enterWorkspace();
  };

  if (showLanding) {
    return (
      <ErrorBoundary>
        <LandingPageView
          store={store}
          onEnterWorkspace={handleEnterWorkspace}
          onPrint={handleOpenPrint}
          activeOverlay={nav.route.overlay}
          onOpenOverlay={nav.openOverlay}
          onCloseOverlay={nav.closeOverlay}
        />
        <PrintableDocumentModal doc={activePrintableDoc} config={state.config} onClose={handleClosePrint} />
        <EdgeSwipeBackOverlay enabled={nav.canGoBack} onSwipeBack={nav.goBack} />
      </ErrorBoundary>
    );
  }

  // A2/B1/B3: Auth gate when entering ERP / Parent Portal workspace without a verified session
  if ((!authReady || authLoadingAccount) && !activePrintableDoc) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-[#F4F8FF] flex items-center justify-center p-6">
          <div className="bg-white border border-[#DCE8FA] rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
            <div className="inline-flex bg-[#EEF5FF] p-3 rounded-2xl">
              <SchoolCrestLogo className="w-10 h-9" />
            </div>
            <p className="text-sm font-bold text-[#0E2356]">
              {language === 'hi' ? 'सुरक्षित खाता सत्यापित किया जा रहा है…' : 'Verifying authorized school session…'}
            </p>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  if (!firebaseUser && !activePrintableDoc) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-[#F4F8FF] flex items-center justify-center p-6">
          <div className="bg-white border border-[#DCE8FA] rounded-2xl p-8 max-w-md w-full text-center space-y-5 shadow-md">
            <div className="inline-flex bg-[#EEF5FF] p-3 rounded-2xl">
              <SchoolCrestLogo className="w-12 h-10" />
            </div>
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1557C0]">
                <Lock className="w-3.5 h-3.5" /> {language === 'hi' ? 'सुरक्षित पोर्टल प्रवेश' : 'Verified Sign-In Required'}
              </p>
              <h1 className="text-xl font-extrabold text-[#0E2356]">
                {language === 'hi' ? state.config.schoolNameHi : state.config.schoolName}
              </h1>
              <p className="text-xs text-[#4C648F] leading-relaxed">
                {language === 'hi'
                  ? 'अभिभावक पोर्टल या विद्यालय प्रबंधन (ERP) खोलने के लिए अपने पंजीकृत Google खाते से साइन इन करें।'
                  : 'Sign in with your verified Google account to access the Parent Portal or School Staff ERP.'}
              </p>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#1557C0] hover:bg-[#10459E] rounded-xl transition-colors"
              >
                <LogIn className="w-4 h-4" />
                {t(language, 'signInGoogle')}
              </button>
              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={nav.goToLanding}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0E2356] bg-[#EEF5FF] hover:bg-[#DCEBFF] rounded-lg"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {language === 'hi' ? 'स्कूल वेबसाइट पर लौटें' : 'Back to School Website'}
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#1557C0] bg-[#EEF5FF] hover:bg-[#DCEBFF] rounded-lg"
                >
                  <Languages className="w-3.5 h-3.5" />
                  {language === 'en' ? 'हिन्दी' : 'English'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  if (firebaseUser && userAccount && !userAccount.active && !activePrintableDoc) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-[#F4F8FF] flex items-center justify-center p-6">
          <div className="bg-white border border-red-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-md">
            <div className="inline-flex bg-red-50 p-3 rounded-2xl text-red-700">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h1 className="text-lg font-extrabold text-slate-900">
              {language === 'hi' ? 'खाता निष्क्रिय किया गया है' : 'Account Access Deactivated'}
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'hi'
                ? 'आपका खाता विद्यालय प्रशासक द्वारा निष्क्रिय कर दिया गया है। सहायता के लिए प्रधानाचार्य या कार्यालय से संपर्क करें।'
                : 'Your school portal account has been deactivated by the administrator. Please contact the school office.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-4 py-2 text-xs font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg"
              >
                {t(language, 'signOut')}
              </button>
              <button
                type="button"
                onClick={nav.goToLanding}
                className="px-4 py-2 text-xs font-semibold text-[#0E2356] bg-[#EEF5FF] rounded-lg"
              >
                {language === 'hi' ? 'वेबसाइट देखें' : 'School Website'}
              </button>
            </div>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F4F8FF] text-[#0E2356] flex">
        {/* Desktop Sidebar Navigation */}
        <aside className="no-print hidden lg:flex lg:flex-col sticky top-0 h-screen w-64 bg-[#0E2356] text-blue-50 shrink-0 border-r border-[#1A3882]">
          <div className="px-4 py-5 border-b border-[#1A3882] space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="bg-white rounded-xl p-1 shrink-0 shadow-sm">
                <SchoolCrestLogo className="w-8 h-7" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold tracking-tight text-white leading-snug truncate">
                  {language === 'hi' ? state.config.schoolNameHi : state.config.schoolName}
                </p>
                <p className="text-[11px] text-blue-200/80 leading-snug truncate">
                  {language === 'hi' ? state.config.locationHi : state.config.location}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={nav.goToLanding}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFCA3A] hover:text-[#FFE07D] transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              {language === 'hi' ? 'पब्लिक वेबसाइट देखें' : 'School Website'}
            </button>
          </div>

          <nav aria-label="Main School Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems
              .filter((item) => !item.hidden)
              .map((item) => {
                const Icon = item.icon;
                const isActive = effectiveSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => nav.navigateSection(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl transition-colors text-left ${
                      isActive
                        ? 'bg-[#1557C0] text-white shadow-sm shadow-blue-950/30'
                        : 'text-blue-100/80 hover:text-white hover:bg-[#17357C]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FFCA3A]' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
          </nav>

          {/* Role Indicator / Super Admin Preview Switcher (B1) & Offline Resilience Panel */}
          <div className="p-4 border-t border-[#1A3882] space-y-3 text-xs">
            {userAccount?.role === 'super_admin' ? (
              <div>
                <label htmlFor="desktop-role-select" className="block text-[11px] text-[#FFCA3A] font-semibold mb-1">
                  {language === 'hi' ? 'सुपर एडमिन पूर्वावलोकन भूमिका' : 'Super Admin Preview Role'}
                </label>
                <select
                  id="desktop-role-select"
                  value={activeRole}
                  onChange={(e) => {
                    const nextRole = e.target.value as UserRole;
                    setActiveRole(nextRole);
                    if (nextRole === 'guardian' || nextRole === 'student') {
                      nav.navigateSection('parent_portal');
                    }
                  }}
                  className="w-full px-2.5 py-2 bg-[#163173] border border-[#28499C] text-white rounded-xl text-xs focus:outline-none focus:border-[#FFCA3A]"
                >
                  {(Object.keys(ROLE_LABELS) as UserRole[]).map((roleKey) => (
                    <option key={roleKey} value={roleKey}>
                      {ROLE_LABELS[roleKey][language]}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="px-3 py-2 bg-[#163173] border border-[#28499C] rounded-xl space-y-0.5">
                <p className="text-[10px] uppercase tracking-wider text-blue-200/80">{t(language, 'roleView')}</p>
                <p className="text-xs font-bold text-white truncate">{ROLE_LABELS[activeRole][language]}</p>
                {firebaseUser?.email && <p className="text-[10px] text-blue-200/75 truncate">{firebaseUser.email}</p>}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setSimulatedOffline((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] text-blue-100/85 hover:text-white"
              >
                {effectivelyOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-400" /> : <WifiOff className="w-3.5 h-3.5 text-[#FFCA3A]" />}
                {effectivelyOnline ? t(language, 'onlineSynced') : t(language, 'offlineMode')}
              </button>
              {offlineQueue.length > 0 && (
                <button
                  type="button"
                  onClick={syncOfflineQueueNow}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FFCA3A] hover:text-[#FFE07D]"
                >
                  <RefreshCw className="w-3 h-3" /> {offlineQueue.length}
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-40 lg:hidden flex">
            <div className="w-72 bg-[#0E2356] text-blue-50 flex flex-col h-full shadow-xl">
              <div className="px-4 py-4 border-b border-[#1A3882] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="bg-white rounded-lg p-1 shrink-0">
                    <SchoolCrestLogo className="w-7 h-6" />
                  </div>
                  <span className="text-sm font-extrabold text-white truncate">
                    {language === 'hi' ? state.config.schoolNameHi : state.config.schoolName}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => nav.closeOverlay('mobile_menu')}
                  className="p-2 text-blue-100 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems
                  .filter((item) => !item.hidden)
                  .map((item) => {
                    const Icon = item.icon;
                    const isActive = effectiveSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          nav.navigateSection(item.id);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-semibold rounded-xl text-left min-h-[44px] ${
                          isActive ? 'bg-[#1557C0] text-white' : 'text-blue-100/85 hover:bg-[#17357C]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FFCA3A]' : ''}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                <button
                  type="button"
                  onClick={() => {
                    nav.goToLanding();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-3 text-sm font-bold rounded-xl text-left text-[#FFCA3A] hover:bg-[#17357C] min-h-[44px]"
                >
                  <Globe className="w-4 h-4 shrink-0" />
                  <span>{language === 'hi' ? 'पब्लिक वेबसाइट देखें' : 'School Website'}</span>
                </button>
              </nav>
              <div className="p-4 border-t border-[#1A3882] space-y-2">
                {userAccount?.role === 'super_admin' ? (
                  <>
                    <label htmlFor="mobile-role-select" className="block text-xs text-[#FFCA3A] font-semibold">
                      {language === 'hi' ? 'सुपर एडमिन पूर्वावलोकन भूमिका' : 'Super Admin Preview Role'}
                    </label>
                    <select
                      id="mobile-role-select"
                      value={activeRole}
                      onChange={(e) => {
                        const r = e.target.value as UserRole;
                        setActiveRole(r);
                        if (r === 'guardian' || r === 'student') nav.navigateSection('parent_portal');
                        else nav.closeOverlay('mobile_menu');
                      }}
                      className="w-full px-3 py-2 bg-[#163173] border border-[#28499C] text-white rounded-xl text-sm"
                    >
                      {(Object.keys(ROLE_LABELS) as UserRole[]).map((roleKey) => (
                        <option key={roleKey} value={roleKey}>{ROLE_LABELS[roleKey][language]}</option>
                      ))}
                    </select>
                  </>
                ) : (
                  <div className="px-3 py-2 bg-[#163173] border border-[#28499C] rounded-xl text-xs">
                    <p className="text-blue-200/80">{t(language, 'roleView')}</p>
                    <p className="font-bold text-white">{ROLE_LABELS[activeRole][language]}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="flex-1 bg-[#0E2356]/50" onClick={() => nav.closeOverlay('mobile_menu')} />
          </div>
        )}

        {/* Main Workspace Viewport */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Clean Top Bar (Back Button + Contextual Breadcrumb + Search + Language + Auth) */}
          <header className="no-print bg-white/95 backdrop-blur-sm border-b border-[#DCE8FA] px-3 sm:px-4 lg:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => nav.openOverlay('mobile_menu')}
                className="lg:hidden p-2 -ml-1 text-[#0E2356] hover:bg-[#EEF5FF] rounded-xl min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              {nav.canGoBack && (
                <button
                  type="button"
                  onClick={nav.goBack}
                  aria-label={backButtonLabel}
                  title={backButtonLabel}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-bold text-[#0E2356] bg-[#EEF5FF] hover:bg-[#DCEBFF] active:scale-95 border border-[#CFE0FB] rounded-xl transition-all shrink-0 min-h-[40px] min-w-[40px]"
                >
                  <ArrowLeft className="w-4 h-4 text-[#1557C0] shrink-0" />
                  <span className="hidden sm:inline">{language === 'hi' ? 'पीछे' : 'Back'}</span>
                </button>
              )}
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-extrabold text-[#0E2356] truncate">{currentNavLabel}</h1>
                <p className="hidden sm:block text-xs text-[#4C648F] truncate">
                  {t(language, 'locationTag')} · Session {state.config.activeSession}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {activeRole !== 'guardian' && activeRole !== 'student' && (
                <form onSubmit={handleGlobalSearchSubmit} className="hidden md:block relative w-64">
                  <Search className="w-4 h-4 text-[#6B83AE] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    aria-label="Global student search"
                    placeholder={t(language, 'searchPlaceholder')}
                    className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#CFE0FB] rounded-full bg-[#F8FBFF] focus:bg-white focus:outline-none focus:border-[#1557C0]"
                  />
                </form>
              )}

              <PWAInstallButton language={language} compact />

              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                aria-label="Switch language between English and Hindi"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#0E2356] bg-[#EEF5FF] hover:bg-[#DCEBFF] rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <Languages className="w-3.5 h-3.5 text-[#1557C0]" />
                {language === 'en' ? 'हिन्दी' : 'English'}
              </button>

              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0E2356] border border-[#CFE0FB] hover:bg-[#EEF5FF] rounded-full whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t(language, 'signOut')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1557C0] hover:bg-[#10459E] rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t(language, 'signInGoogle')}</span>
                  <span className="sm:hidden">Sign In</span>
                </button>
              )}
            </div>
          </header>

          {/* Toast Notification Feedback */}
          {toast && (
            <div className="no-print px-4 lg:px-8 pt-3">
              <div
                role="status"
                className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg text-xs font-medium border ${
                  toast.kind === 'error'
                    ? 'bg-red-50 text-red-900 border-red-200'
                    : toast.kind === 'success'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-sky-50 text-sky-900 border-sky-200'
                }`}
              >
                <span>{toast.message}</span>
                <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification" className="text-current opacity-70 hover:opacity-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Active Module Content (Code-Split Lazy Routes) */}
          <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto">
            <Suspense
              fallback={
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm font-medium text-slate-600">
                  {language === 'hi' ? 'मॉड्यूल लोड हो रहा है…' : 'Loading workspace module…'}
                </div>
              }
            >
              {effectiveSection === 'dashboard' && <DashboardView store={store} onNavigate={nav.navigateSection} />}
              {effectiveSection === 'students' && (
                <StudentsAdmissionsView
                  store={store}
                  globalSearch={globalSearch}
                  onPrint={handleOpenPrint}
                  activeTab={nav.route.subTab}
                  onTabChange={nav.setSubTab}
                  openProfile360Id={nav.route.studentId ?? null}
                  profile360Tab={nav.route.studentTab}
                  onOpenProfile360={(id) => nav.openStudent360(id)}
                  onSelectProfile360={(id) => nav.selectStudent360(id)}
                  onProfile360TabChange={nav.setStudent360Tab}
                  onCloseProfile360={nav.closeStudent360}
                />
              )}
              {effectiveSection === 'attendance' && (
                <AcademicsAttendanceView
                  store={store}
                  activeTab={nav.route.subTab}
                  onTabChange={nav.setSubTab}
                  manualShareOpen={nav.route.overlay === 'manual_share'}
                  onOpenManualShare={() => nav.openOverlay('manual_share')}
                  onCloseManualShare={() => nav.closeOverlay('manual_share')}
                />
              )}
              {effectiveSection === 'fees' && (
                <FeesAccountingView
                  store={store}
                  onPrint={handleOpenPrint}
                  activeTab={nav.route.subTab}
                  onTabChange={nav.setSubTab}
                  manualShareOpen={nav.route.overlay === 'manual_share'}
                  onOpenManualShare={() => nav.openOverlay('manual_share')}
                  onCloseManualShare={() => nav.closeOverlay('manual_share')}
                />
              )}
              {effectiveSection === 'exams' && <ExamsDocumentsView store={store} onPrint={handleOpenPrint} />}
              {effectiveSection === 'communications' && (
                <CommunicationAutomationView
                  store={store}
                  onPrint={handleOpenPrint}
                  activeTab={nav.route.subTab}
                  onTabChange={nav.setSubTab}
                  manualShareOpen={nav.route.overlay === 'manual_share'}
                  onOpenManualShare={() => nav.openOverlay('manual_share')}
                  onCloseManualShare={() => nav.closeOverlay('manual_share')}
                />
              )}
              {effectiveSection === 'parent_portal' && <ParentPortalView store={store} onPrint={handleOpenPrint} />}
              {effectiveSection === 'campus_hr' && (
                <CampusHrWelfareView
                  store={store}
                  onPrint={handleOpenPrint}
                  activeTab={nav.route.subTab}
                  onTabChange={nav.setSubTab}
                />
              )}
              {effectiveSection === 'ai_settings' && (
                <AiAssistantSettingsView
                  store={store}
                  activeTab={nav.route.subTab}
                  onTabChange={nav.setSubTab}
                />
              )}
            </Suspense>
          </main>
        </div>

        <PrintableDocumentModal doc={activePrintableDoc} config={state.config} onClose={handleClosePrint} />
        <EdgeSwipeBackOverlay enabled={nav.canGoBack} onSwipeBack={nav.goBack} />
      </div>
    </ErrorBoundary>
  );
}
