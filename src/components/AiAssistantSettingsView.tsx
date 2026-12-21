import { useEffect, useState } from 'react';
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  Download,
  KeyRound,
  Plus,
  RotateCcw,
  Send,
  Settings,
  ShieldAlert,
  Trash2,
  UserCog,
} from 'lucide-react';
import { formatShortDateTime, useTodayIST } from '../core/dateUtils';
import { ALL_PERMISSIONS, getSubjectsForClass, summarizeSchoolMetrics } from '../core/schoolEngine';
import { ROLE_LABELS } from '../data/i18n';
import { getAuthIdToken } from '../firebase';
import type { SchoolStore } from '../state/useSchoolStore';
import type { SchoolEvent, UserRole } from '../types/school';
import { ManagementFactCheckEditor } from './ManagementFactCheckEditor';

interface Props {
  store: SchoolStore;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const SAMPLE_PROMPTS = [
  'कितने बच्चे आज अनुपस्थित हैं?',
  'किस क्लास की फीस सबसे ज्यादा बाकी है?',
  'आज की स्कूल गतिविधियों का सारांश बनाओ।',
  'Draft a polite Hindi PTM reminder notice for guardians.',
];

export function AiAssistantSettingsView({ store, activeTab, onTabChange }: Props) {
  const {
    state,
    language,
    activeRole,
    userAccount,
    userAccountsList,
    aiUsage,
    refreshAiUsage,
    can,
    updateSchoolConfig,
    toggleRolePermission,
    updateUserRoleAccount,
    clearSampleDataStartClean,
  } = store;
  const todayIST = useTodayIST();

  const [localTab, setLocalTab] = useState<'ai' | 'settings' | 'rbac' | 'audit'>('ai');
  const tab: 'ai' | 'settings' | 'rbac' | 'audit' =
    activeTab === 'ai' || activeTab === 'settings' || activeTab === 'rbac' || activeTab === 'audit'
      ? activeTab
      : localTab;
  const setTab = (next: 'ai' | 'settings' | 'rbac' | 'audit') => {
    setLocalTab(next);
    onTabChange?.(next);
  };

  useEffect(() => {
    if (tab === 'ai') {
      void refreshAiUsage();
    }
  }, [tab, refreshAiUsage]);

  // AI Assistant state
  const [query, setQuery] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);

  // Settings form state (B17 + A8 + B5)
  const [schoolName, setSchoolName] = useState(state.config.schoolName);
  const [schoolNameHi, setSchoolNameHi] = useState(state.config.schoolNameHi);
  const [phone, setPhone] = useState(state.config.phone);
  const [principalName, setPrincipalName] = useState(state.config.principalName);
  const [activeSession, setActiveSession] = useState(state.config.activeSession);
  const [cutoff, setCutoff] = useState(state.config.attendanceCutoffTime);
  const [classesInput, setClassesInput] = useState(state.config.classes.join(', '));
  const [sectionsInput, setSectionsInput] = useState(state.config.sections.join(', '));
  const [subjectClassTarget, setSubjectClassTarget] = useState(state.config.classes[0] ?? 'Class 1');
  const [subjectListInput, setSubjectListInput] = useState(
    getSubjectsForClass(state.config.classes[0] ?? 'Class 1', state.config).join(', ')
  );

  // Grading scale state
  const [gradeRulesInput, setGradeRulesInput] = useState(
    state.config.gradingRules.map((g) => `${g.grade}:${g.minPercentage}:${g.remarkEn}`).join('\n')
  );

  // Holiday quick-add
  const [holDate, setHolDate] = useState(todayIST);
  const [holEn, setHolEn] = useState('');
  const [holHi, setHolHi] = useState('');

  // Event quick-add (A8)
  const [evDate, setEvDate] = useState(todayIST);
  const [evCat, setEvCat] = useState<'academic' | 'cultural' | 'sports' | 'holiday' | 'general'>('academic');
  const [evTitleEn, setEvTitleEn] = useState('');
  const [evTitleHi, setEvTitleHi] = useState('');

  const askAssistant = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setLoadingAi(true);
    setAiError('');
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setQuery('');

    const metrics = summarizeSchoolMetrics(state, todayIST);
    const schoolSnapshot = {
      school: state.config.schoolName,
      session: state.config.activeSession,
      date: todayIST,
      metrics,
      classList: state.config.classes,
      pendingAdmissions: state.admissions
        .filter((a) => a.stage !== 'enrolled')
        .map((a) => ({
          applicationNo: a.applicationNo,
          className: a.applyingClass,
          stage: a.stage,
        })),
      staffAttendanceUnmarked: state.staff.filter((s) => s.todayAttendance === 'unmarked').map((s) => s.fullName),
      recentNotices: state.notices.slice(0, 3).map((n) => ({ title: n.titleEn, date: n.publishedAt })),
    };

    try {
      const token = await getAuthIdToken();
      if (!token) {
        setAiError('Sign in with a verified Google account to use the AI School Assistant.');
        setLoadingAi(false);
        return;
      }
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: trimmed,
          language,
          role: activeRole,
          schoolSnapshot,
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        setAiError(data.error || 'AI Assistant could not complete the request.');
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.answer || '' }]);
        void refreshAiUsage();
      }
    } catch {
      setAiError('Unable to reach server AI endpoint. Please check internet connection.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedClasses = classesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedSections = sectionsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedGrading = gradeRulesInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [grade, minStr, ...remParts] = line.split(':');
        const remark = remParts.join(':').trim() || 'Satisfactory';
        return {
          grade: (grade || 'C').trim(),
          minPercentage: Math.max(0, Math.min(100, Number(minStr) || 0)),
          remarkEn: remark,
          remarkHi: remark,
        };
      });

    updateSchoolConfig({
      schoolName: schoolName.trim() || state.config.schoolName,
      schoolNameHi: schoolNameHi.trim() || state.config.schoolNameHi,
      phone: phone.trim(),
      principalName: principalName.trim(),
      activeSession: activeSession.trim(),
      attendanceCutoffTime: cutoff,
      classes: parsedClasses.length > 0 ? parsedClasses : state.config.classes,
      sections: parsedSections.length > 0 ? parsedSections : state.config.sections,
      gradingRules: parsedGrading.length > 0 ? parsedGrading : state.config.gradingRules,
    });
  };

  const handleSaveClassSubjects = () => {
    const list = subjectListInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (list.length === 0) return;
    updateSchoolConfig({
      classSubjects: {
        ...state.config.classSubjects,
        [subjectClassTarget]: list,
      },
    });
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holDate || !holEn.trim()) return;
    updateSchoolConfig({
      holidays: [
        ...state.config.holidays,
        { date: holDate, nameEn: holEn.trim(), nameHi: holHi.trim() || holEn.trim() },
      ],
    });
    setHolEn('');
    setHolHi('');
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evDate || !evTitleEn.trim()) return;
    const nextEvent: SchoolEvent = {
      id: `EVT-${Date.now()}`,
      dateLabel: evDate,
      category: evCat,
      titleEn: evTitleEn.trim(),
      titleHi: evTitleHi.trim() || evTitleEn.trim(),
    };
    updateSchoolConfig({
      events: [...(state.config.events ?? []), nextEvent],
    });
    setEvTitleEn('');
    setEvTitleHi('');
  };

  const downloadBackupJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SXPS_Full_Backup_${todayIST}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const rolesList = Object.keys(ROLE_LABELS) as UserRole[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('ai')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'ai' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AI School Assistant (हिन्दी / EN)
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'settings' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'hi' ? 'विद्यालय सेटिंग्स' : 'School Settings'}
          </button>
          <button
            type="button"
            onClick={() => setTab('rbac')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'rbac' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'hi' ? 'उपयोगकर्ता व अधिकार (RBAC)' : 'Users & 11-Role RBAC'}
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'audit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Audit Log ({state.auditLogs.length})
          </button>
        </div>

        <button
          type="button"
          onClick={downloadBackupJson}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          <Download className="w-3.5 h-3.5" /> Download Full School Backup (JSON)
        </button>
      </div>

      {tab === 'ai' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#1557C0]" /> Bilingual AI School Assistant (Read-Only Advisory)
              </h3>
              <p className="text-xs text-slate-500">
                Ask in Hindi or English over authorized school data. AI never modifies marks, attendance, admissions, or financial ledgers.
              </p>
            </div>
            {aiUsage && (
              <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono-tabular text-slate-700">
                Monthly Quota ({aiUsage.month}): <strong>{aiUsage.used} / {aiUsage.limit}</strong> queries ({aiUsage.remaining} left)
              </div>
            )}
          </div>

          <div className="p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PROMPTS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  disabled={!can('use_ai_assistant') || loadingAi}
                  onClick={() => void askAssistant(sp)}
                  className="px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-left"
                >
                  {sp}
                </button>
              ))}
            </div>

            {aiError && (
              <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                {aiError}
              </div>
            )}

            <div className="min-h-[200px] max-h-[380px] overflow-y-auto space-y-3 border border-slate-200 rounded-lg p-4 bg-slate-50/50">
              {messages.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Ask a question in Hindi or English above — e.g. &ldquo;कितने बच्चे आज अनुपस्थित हैं?&rdquo; or &ldquo;Summarize today&apos;s school status.&rdquo;
                </p>
              ) : (
                messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-lg text-sm whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#1557C0] text-white ml-8'
                        : 'bg-white border border-slate-200 text-slate-800 mr-8'
                    }`}
                  >
                    {m.text}
                  </div>
                ))
              )}
              {loadingAi && <p className="text-xs text-slate-500">Analyzing authorized school records...</p>}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askAssistant(query);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Ask AI school assistant in Hindi or English"
                placeholder="हिन्दी या English में प्रश्न पूछें..."
                disabled={!can('use_ai_assistant') || loadingAi}
                className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                disabled={!can('use_ai_assistant') || loadingAi || !query.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50"
              >
                <Send className="w-4 h-4" /> Ask
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-6">
          <ManagementFactCheckEditor store={store} />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <form onSubmit={handleSaveSettings} className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <Settings className="w-4 h-4 text-[#1557C0]" />
                <h3 className="text-base font-semibold text-slate-900">Configurable Institutional Settings</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cfg-name" className="block text-xs font-medium text-slate-700 mb-1">School Name (English)</label>
                  <input id="cfg-name" type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label htmlFor="cfg-name-hi" className="block text-xs font-medium text-slate-700 mb-1">विद्यालय का नाम (हिन्दी)</label>
                  <input id="cfg-name-hi" type="text" value={schoolNameHi} onChange={(e) => setSchoolNameHi(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label htmlFor="cfg-phone" className="block text-xs font-medium text-slate-700 mb-1">Official Office Phone</label>
                  <input id="cfg-phone" type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular" />
                </div>
                <div>
                  <label htmlFor="cfg-principal" className="block text-xs font-medium text-slate-700 mb-1">Principal / Signatory Name</label>
                  <input id="cfg-principal" type="text" value={principalName} onChange={(e) => setPrincipalName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label htmlFor="cfg-session" className="block text-xs font-medium text-slate-700 mb-1">Active Academic Session</label>
                  <input id="cfg-session" type="text" value={activeSession} onChange={(e) => setActiveSession(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular" />
                </div>
                <div>
                  <label htmlFor="cfg-cutoff" className="block text-xs font-medium text-slate-700 mb-1">Daily Attendance Closing Time</label>
                  <input id="cfg-cutoff" type="time" value={cutoff} onChange={(e) => setCutoff(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular" />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <label htmlFor="cfg-classes" className="block font-medium text-slate-700 mb-1">Classes (comma separated)</label>
                  <input id="cfg-classes" type="text" value={classesInput} onChange={(e) => setClassesInput(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cfg-sections" className="block font-medium text-slate-700 mb-1">Sections (comma separated)</label>
                    <input id="cfg-sections" type="text" value={sectionsInput} onChange={(e) => setSectionsInput(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                  <div>
                    <label htmlFor="cfg-grading" className="block font-medium text-slate-700 mb-1">Grading Rules (Grade:Min%:Remark per line)</label>
                    <textarea id="cfg-grading" rows={3} value={gradeRulesInput} onChange={(e) => setGradeRulesInput(e.target.value)} className="w-full px-3 py-2 text-xs font-mono-tabular border border-slate-200 rounded-lg" />
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2 text-xs text-slate-700 border-t border-slate-100">
                <p className="font-semibold text-slate-800">Optional Modules (Enable only if school operates them)</p>
                <div className="flex flex-wrap gap-5">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={state.config.enableTransportModule}
                      onChange={(e) => updateSchoolConfig({ enableTransportModule: e.target.checked })}
                    />
                    Transport Management
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={state.config.enableLibraryModule}
                      onChange={(e) => updateSchoolConfig({ enableLibraryModule: e.target.checked })}
                    />
                    Library Management
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={state.config.enableFoundationModule}
                      onChange={(e) => updateSchoolConfig({ enableFoundationModule: e.target.checked })}
                    />
                    {state.config.foundationName} Society &amp; Aid Module
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={!can('manage_settings')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50"
                >
                  Save School Configuration
                </button>
                {can('manage_settings') && (
                  <button
                    type="button"
                    onClick={clearSampleDataStartClean}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Start Clean (Clear Sample Data)
                  </button>
                )}
              </div>
            </form>

            {/* Right Column: Class-Wise Subjects + Unverified Checklist */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h3 className="text-base font-semibold text-slate-900">Class-Wise Subjects (B11 / B17)</h3>
                <select
                  aria-label="Select class to edit subjects"
                  value={subjectClassTarget}
                  onChange={(e) => {
                    const c = e.target.value;
                    setSubjectClassTarget(c);
                    setSubjectListInput(getSubjectsForClass(c, state.config).join(', '));
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {state.config.classes.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  aria-label="Subjects list"
                  value={subjectListInput}
                  onChange={(e) => setSubjectListInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <button
                  type="button"
                  disabled={!can('manage_settings')}
                  onClick={handleSaveClassSubjects}
                  className="w-full py-2 text-xs font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50"
                >
                  Save Subjects for {subjectClassTarget}
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="text-base font-semibold text-slate-900">Institutional Confirmation Checklist</h3>
                {state.config.unverifiedFields.length === 0 ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    All institutional details have been verified by administration.
                  </div>
                ) : (
                  <>
                    <ul className="space-y-2 text-xs text-slate-700 list-disc pl-5">
                      {state.config.unverifiedFields.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      disabled={!can('manage_settings')}
                      onClick={() => updateSchoolConfig({ unverifiedFields: [] })}
                      className="w-full py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 disabled:opacity-50"
                    >
                      Confirm &amp; Mark All Verified
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Holidays & Public Website Events Manager (B17 & A8) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#1557C0]" /> School Holidays Calendar ({state.config.holidays.length})
              </h3>
              <form onSubmit={handleAddHoliday} className="grid grid-cols-3 gap-2 text-xs">
                <input type="date" value={holDate} onChange={(e) => setHolDate(e.target.value)} className="px-2.5 py-2 border rounded-lg" required />
                <input type="text" placeholder="Holiday (English)" value={holEn} onChange={(e) => setHolEn(e.target.value)} className="px-2.5 py-2 border rounded-lg" required />
                <input type="text" placeholder="अवकाश (हिन्दी)" value={holHi} onChange={(e) => setHolHi(e.target.value)} className="px-2.5 py-2 border rounded-lg" />
                <button type="submit" disabled={!can('manage_settings')} className="col-span-3 py-2 font-semibold text-white bg-[#1557C0] rounded-lg inline-flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Holiday
                </button>
              </form>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs max-h-48 overflow-y-auto">
                {state.config.holidays.map((h, idx) => (
                  <div key={`${h.date}-${idx}`} className="p-2.5 flex items-center justify-between">
                    <span><strong className="font-mono-tabular">{h.date}</strong> · {h.nameEn} ({h.nameHi})</span>
                    {can('manage_settings') && (
                      <button
                        type="button"
                        aria-label={`Remove holiday ${h.nameEn}`}
                        onClick={() => updateSchoolConfig({ holidays: state.config.holidays.filter((_, i) => i !== idx) })}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#1557C0]" /> Public Website Events Timeline ({(state.config.events ?? []).length})
              </h3>
              <form onSubmit={handleAddEvent} className="grid grid-cols-2 gap-2 text-xs">
                <input type="text" placeholder="Date Label (e.g. 15 Oct 2027)" value={evDate} onChange={(e) => setEvDate(e.target.value)} className="px-2.5 py-2 border rounded-lg" required />
                <select aria-label="Event category" value={evCat} onChange={(e) => setEvCat(e.target.value as SchoolEvent['category'])} className="px-2.5 py-2 border rounded-lg bg-white">
                  <option value="academic">Academic</option>
                  <option value="cultural">Cultural / Annual Day</option>
                  <option value="sports">Sports &amp; Games</option>
                  <option value="holiday">Holiday</option>
                  <option value="general">General</option>
                </select>
                <input type="text" placeholder="Event Title (English) *" value={evTitleEn} onChange={(e) => setEvTitleEn(e.target.value)} className="px-2.5 py-2 border rounded-lg" required />
                <input type="text" placeholder="कार्यक्रम शीर्षक (हिन्दी)" value={evTitleHi} onChange={(e) => setEvTitleHi(e.target.value)} className="px-2.5 py-2 border rounded-lg" />
                <button type="submit" disabled={!can('manage_settings')} className="col-span-2 py-2 font-semibold text-white bg-[#1557C0] rounded-lg inline-flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Website Event
                </button>
              </form>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs max-h-48 overflow-y-auto">
                {(state.config.events ?? []).map((ev) => (
                  <div key={ev.id} className="p-2.5 flex items-center justify-between">
                    <span><strong>{ev.dateLabel}</strong> · {ev.titleEn} ({ev.category})</span>
                    {can('manage_settings') && (
                      <button
                        type="button"
                        aria-label={`Remove event ${ev.titleEn}`}
                        onClick={() => updateSchoolConfig({ events: (state.config.events ?? []).filter((x) => x.id !== ev.id) })}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'rbac' && (
        <div className="space-y-6">
          {/* B1 / B3: Super Admin User Role & Access Management */}
          {userAccount?.role === 'super_admin' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <UserCog className="w-4 h-4 text-[#1557C0]" /> Verified User Accounts &amp; Role Assignment
                </h3>
                <p className="text-xs text-slate-500">
                  Assign verified school staff roles or deactivate former staff immediately (enforced in Firestore Security Rules).
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Name &amp; Email</th>
                      <th className="px-4 py-3">Assigned Role</th>
                      <th className="px-4 py-3 text-center">Account Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {userAccountsList.map((u) => (
                      <tr key={u.uid}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{u.displayName}</p>
                          <p className="text-slate-500 font-mono-tabular">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Assign role for ${u.email}`}
                            value={u.role}
                            disabled={u.uid === userAccount.uid}
                            onChange={(e) => void updateUserRoleAccount(u.uid, { role: e.target.value as UserRole })}
                            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                          >
                            {rolesList.map((r) => (
                              <option key={r} value={r}>{ROLE_LABELS[r][language]}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            disabled={u.uid === userAccount.uid}
                            onClick={() => void updateUserRoleAccount(u.uid, { active: !u.active })}
                            className={`px-3 py-1 rounded-full font-semibold ${
                              u.active
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-red-50 text-red-800 border border-red-200'
                            } disabled:opacity-50`}
                          >
                            {u.active ? 'Active' : 'Deactivated'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#1557C0]" /> Configurable 11-Role RBAC Permission Matrix
              </h3>
              <p className="text-xs text-slate-500">
                Permissions are enforced in both Firestore Security Rules and application workflows. Super Administrator can toggle role capabilities.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-3 font-semibold sticky left-0 bg-slate-50">Permission</th>
                    {rolesList.map((r) => (
                      <th key={r} className="px-2.5 py-3 font-semibold text-center whitespace-nowrap">
                        {ROLE_LABELS[r].en.split(' ')[0]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ALL_PERMISSIONS.map((perm) => (
                    <tr key={perm} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 font-mono-tabular text-slate-800 sticky left-0 bg-white whitespace-nowrap">{perm}</td>
                      {rolesList.map((r) => {
                        const enabled = (state.rolePermissions[r] ?? []).includes(perm);
                        return (
                          <td key={r} className="px-2.5 py-2 text-center">
                            <input
                              type="checkbox"
                              aria-label={`${ROLE_LABELS[r].en} ${perm}`}
                              checked={enabled}
                              disabled={!can('manage_roles') || (r === 'super_admin' && perm === 'manage_roles')}
                              onChange={() => toggleRolePermission(r, perm)}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#1557C0]" /> Server-Persisted Compliance &amp; Activity Audit Trail
            </h3>
            <p className="text-xs text-slate-500">Stored server-side in append-only Firestore audit_logs (never modifiable or deletable). Use Privacy &amp; Compliance → Server Change Log to refresh from server or export CSV.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor &amp; Role</th>
                  <th className="px-4 py-3">Action &amp; Module</th>
                  <th className="px-4 py-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 font-mono-tabular text-slate-500 whitespace-nowrap">{formatShortDateTime(log.timestamp, 19)}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-900">{log.actorName} <span className="text-slate-500">({log.actorRole})</span></td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-700 whitespace-nowrap">{log.action} · {log.module}</td>
                    <td className="px-4 py-3 text-slate-700">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
