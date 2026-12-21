import { useState } from 'react';
import { BellRing, BookOpen, Calendar, CheckCircle2, Clock, CreditCard, ExternalLink, FileCheck, Link2, Printer, Send, ShieldCheck, XCircle } from 'lucide-react';
import { formatShortDate, useTodayIST } from '../core/dateUtils';
import { DEFAULT_GRIEVANCE_OFFICER } from '../core/disclosureEngine';
import { getEffectiveConsent, isServiceWindowActive } from '../core/notificationEngine';
import { parseOnboardingIdentifier } from '../core/parentOnboardingEngine';
import {
  CONSENT_PURPOSE_LABELS,
  getLatestConsentForPurpose,
  PRIVACY_REQUEST_TYPE_LABELS,
} from '../core/privacyComplianceEngine';
import { calculateAttendancePercentage, calculateStudentFeeSummary, formatINR, getGuardianScopedPortfolio } from '../core/schoolEngine';
import type { SchoolStore } from '../state/useSchoolStore';
import type { ConsentPurpose, PrivacyRequestType } from '../types/school';
import type { PrintablePayload } from './PrintableDocumentModal';

interface Props {
  store: SchoolStore;
  onPrint: (doc: PrintablePayload) => void;
}

function formatClaimTimestamp(val: unknown): string {
  if (typeof val === 'string') return val.slice(0, 10);
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return '';
}

export function ParentPortalView({ store, onPrint }: Props) {
  const {
    state,
    language,
    activeGuardianId,
    setActiveGuardianId,
    activeRole,
    firebaseUser,
    submitLeaveRequest,
    updateGuardianPreferences,
    linkGuardianByPhoneOrStudentId,
    notify,
  } = store;

  // All distinct guardians (for staff preview switching; real guardian role sees only their verified guardianId)
  const guardianChoices = Array.from(
    new Map(state.students.map((s) => [s.guardianId, `${s.primaryGuardianName} (${s.primaryPhone})`])).entries()
  );

  const portfolio = getGuardianScopedPortfolio(activeGuardianId, state);
  const [selectedChildId, setSelectedChildId] = useState<string>(portfolio.children[0]?.studentId ?? '');
  const [dpdpReqType, setDpdpReqType] = useState<PrivacyRequestType>('access');
  const [dpdpReqText, setDpdpReqText] = useState('');
  const activeChild = portfolio.children.find((c) => c.studentId === selectedChildId) ?? portfolio.children[0];
  const grievanceOfficer = state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER;

  // Guardian Phone / Student-ID linking state
  const [showLinkPanel, setShowLinkPanel] = useState(false);
  const [linkIdentifier, setLinkIdentifier] = useState('');
  const [linkDob, setLinkDob] = useState('');
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkFeedback, setLinkFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Leave request form
  const todayIso = useTodayIST();
  const [leaveDate, setLeaveDate] = useState(todayIso);
  const [leaveReason, setLeaveReason] = useState('');

  const myClaimRequests = (state.guardianClaimRequests ?? []).filter(
    (c) => !firebaseUser || c.guardianUid === firebaseUser.uid
  );

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkFeedback(null);
    const parsed = parseOnboardingIdentifier(linkIdentifier);
    if (parsed.kind === 'invalid') {
      setLinkFeedback({
        ok: false,
        text: language === 'hi' ? parsed.errorHi || 'अमान्य मोबाइल नंबर या विद्यार्थी ID।' : parsed.errorEn || 'Invalid identifier.',
      });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(linkDob.trim())) {
      setLinkFeedback({
        ok: false,
        text: language === 'hi' ? 'कृपया सही जन्मतिथि चुनें।' : 'Please enter the exact Date of Birth.',
      });
      return;
    }
    setLinkBusy(true);
    try {
      const res = await linkGuardianByPhoneOrStudentId(parsed.normalized, linkDob.trim());
      setLinkFeedback({ ok: res.ok, text: res.message });
      if (res.ok) {
        setLinkIdentifier('');
        setLinkDob('');
        if (res.matchedStudent) {
          setSelectedChildId(res.matchedStudent.studentId);
        }
      }
    } finally {
      setLinkBusy(false);
    }
  };

  const renderLinkChildCard = (compact = false) => (
    <div className={`bg-white border border-slate-200 rounded-xl ${compact ? 'p-4' : 'p-6 sm:p-8 max-w-xl mx-auto'} space-y-4`}>
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wide text-[#1557C0] flex items-center gap-1.5">
          <Link2 className="w-3.5 h-3.5" />
          {language === 'hi' ? 'मोबाइल नंबर या विद्यार्थी ID से जोड़ें' : 'Link Child via Mobile Number or Student ID'}
        </p>
        <h3 className="text-base font-bold text-slate-900">
          {activeChild
            ? language === 'hi'
              ? 'एक और बच्चे की प्रोफ़ाइल जोड़ें'
              : 'Link Another Child to Your Family Account'
            : language === 'hi'
              ? 'अपने बच्चे की विद्यालय प्रोफ़ाइल सत्यापित करें'
              : 'Connect Your Child’s School Profile'}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          {language === 'hi'
            ? 'विद्यालय में पंजीकृत 10 अंकों का मोबाइल नंबर या विद्यार्थी ID (जैसे SXPS-2026-001) व जन्मतिथि दर्ज करें।'
            : 'Enter your registered 10-digit mobile number or Student ID (e.g. SXPS-2026-001) along with your child’s Date of Birth.'}
        </p>
      </div>

      {linkFeedback && (
        <div
          role={linkFeedback.ok ? 'status' : 'alert'}
          className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
            linkFeedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {linkFeedback.text}
        </div>
      )}

      <form onSubmit={(e) => void handleLinkSubmit(e)} noValidate className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <label htmlFor="portal-link-id" className="block text-xs font-semibold text-slate-700 mb-1">
            {language === 'hi' ? 'मोबाइल या विद्यार्थी ID *' : 'Mobile or Student ID *'}
          </label>
          <input
            id="portal-link-id"
            type="text"
            value={linkIdentifier}
            onChange={(e) => setLinkIdentifier(e.target.value)}
            placeholder="9000000009 or SXPS-2026-001"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular"
            required
          />
        </div>
        <div>
          <label htmlFor="portal-link-dob" className="block text-xs font-semibold text-slate-700 mb-1">
            {language === 'hi' ? 'जन्मतिथि (DOB) *' : 'Date of Birth *'}
          </label>
          <input
            id="portal-link-dob"
            type="date"
            value={linkDob}
            onChange={(e) => setLinkDob(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            required
          />
        </div>
        <button
          type="submit"
          disabled={linkBusy}
          className="px-4 py-2 text-sm font-semibold text-white bg-[#1557C0] hover:bg-[#10459E] rounded-lg min-h-[40px] disabled:opacity-50 transition-colors"
        >
          {linkBusy
            ? language === 'hi' ? 'जाँच हो रही है…' : 'Verifying…'
            : language === 'hi' ? 'प्रोफ़ाइल जोड़ें' : 'Verify & Link Child'}
        </button>
      </form>

      {myClaimRequests.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <p className="text-xs font-semibold text-slate-700">
            {language === 'hi' ? 'आपका हालिया लिंकिंग अनुरोध' : 'Your Family Linking Requests'}
          </p>
          <div className="space-y-1.5">
            {myClaimRequests.slice(0, 4).map((claim) => (
              <div
                key={claim.id}
                className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
              >
                <span className="font-mono-tabular text-slate-700">
                  {claim.identifierKind === 'phone' ? 'Phone' : 'Student ID'}: {claim.identifierMasked} · DOB {claim.dob}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  {claim.status === 'pending' && (
                    <span className="text-amber-700 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {language === 'hi' ? 'कार्यालय स्वीकृति लंबित' : 'Pending Office Approval'}
                    </span>
                  )}
                  {claim.status === 'approved' && (
                    <span className="text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approved{claim.matchedStudentId ? ` (${claim.matchedStudentId})` : ''}
                    </span>
                  )}
                  {claim.status === 'rejected' && (
                    <span className="text-red-700 inline-flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      {language === 'hi' ? 'अस्वीकृत — कार्यालय से संपर्क करें' : 'Rejected — Contact School Office'}
                    </span>
                  )}
                  {formatClaimTimestamp(claim.createdAt) && (
                    <span className="text-slate-400 font-normal ml-1">{formatClaimTimestamp(claim.createdAt)}</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (!activeChild) {
    return <div className="py-4">{renderLinkChildCard(false)}</div>;
  }

  const todayAtt = portfolio.attendance.find((a) => a.studentId === activeChild.studentId && a.date === todayIso);
  const attStats = calculateAttendancePercentage(portfolio.attendance, activeChild.studentId);
  const feeSummary = calculateStudentFeeSummary(activeChild, state.feeStructures, portfolio.feeTransactions);
  const childReceipts = portfolio.feeTransactions.filter((t) => t.studentId === activeChild.studentId);
  const childHomework = portfolio.homework.filter((h) => h.className === activeChild.className);
  const childResults = portfolio.examResults.filter((r) => r.studentId === activeChild.studentId);
  const consent = getEffectiveConsent(activeChild);
  const serviceWindowLive = isServiceWindowActive(consent);
  const familyNotifications = state.notifications.filter(
    (n) => n.guardianId === activeChild.guardianId && n.deliveryStatus !== 'suppressed'
  );

  const handleToggleBrowserPush = async () => {
    const currentlyEnabled = Boolean(activeChild.browserPushEnabled && consent.pushOptIn);
    if (currentlyEnabled) {
      updateGuardianPreferences(activeChild.guardianId, {
        browserPushEnabled: false,
        consentPatch: { pushOptIn: false },
      });
      return;
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm =
          Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
        if (perm === 'denied') {
          notify('error', 'Browser notifications are blocked in browser settings. Portal inbox remains active.');
          return;
        }
      } catch {
        // Fallback smoothly in environments where permission prompt is restricted
      }
    }

    updateGuardianPreferences(activeChild.guardianId, {
      browserPushEnabled: true,
      consentPatch: { pushOptIn: true },
    });
  };

  const handleOpenDocumentRef = (ref?: { type: 'fee_receipt' | 'report_card' | 'notice'; id: string }) => {
    if (!ref) return;
    if (ref.type === 'fee_receipt') {
      const tx = portfolio.feeTransactions.find((t) => t.receiptNumber === ref.id);
      if (tx) onPrint({ type: 'fee_receipt', tx, student: activeChild });
    } else if (ref.type === 'report_card') {
      const res = portfolio.examResults.find((r) => r.id === ref.id);
      if (res) onPrint({ type: 'report_card', result: res, student: activeChild });
    } else if (ref.type === 'notice') {
      const notice = portfolio.notices.find((n) => n.id === ref.id);
      if (notice) onPrint({ type: 'notice', notice });
    }
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    submitLeaveRequest({
      applicantType: 'student',
      applicantId: activeChild.studentId,
      applicantName: activeChild.fullName,
      classOrDept: `${activeChild.className}-${activeChild.section}`,
      fromDate: leaveDate,
      toDate: leaveDate,
      reason: leaveReason.trim(),
      submittedBy: activeChild.primaryGuardianName,
    });
    setLeaveReason('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Guardian Account Scope Notice & Multi-Child Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'अभिभावक पोर्टल · सुरक्षित पारिवारिक दृश्य' : 'Parent Portal · Strictly Scoped to Your Children Only'}
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              {language === 'hi' ? `नमस्ते, ${activeChild.primaryGuardianName}` : `Welcome, ${activeChild.primaryGuardianName}`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowLinkPanel((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1557C0] bg-[#EEF5FF] hover:bg-[#DCEBFF] rounded-lg transition-colors min-h-[36px]"
            >
              <Link2 className="w-3.5 h-3.5" />
              {language === 'hi' ? 'मोबाइल / छात्र ID से जोड़ें' : 'Link Child by Phone / ID'}
            </button>

            {activeRole !== 'guardian' && (
              <>
                <label htmlFor="guardian-preview-select" className="text-xs text-slate-500 whitespace-nowrap">Preview Family:</label>
                <select
                  id="guardian-preview-select"
                  value={activeGuardianId}
                  onChange={(e) => {
                    setActiveGuardianId(e.target.value);
                    const nextKids = state.students.filter((s) => s.guardianId === e.target.value);
                    setSelectedChildId(nextKids[0]?.studentId ?? '');
                  }}
                  className="w-full sm:w-auto max-w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  {guardianChoices.map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>

        {/* Multi-child selector */}
        {portfolio.children.length > 1 && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
            {portfolio.children.map((child) => (
              <button
                key={child.studentId}
                type="button"
                onClick={() => setSelectedChildId(child.studentId)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-colors min-h-[44px] ${
                  activeChild.studentId === child.studentId
                    ? 'bg-[#1557C0] text-white border-[#1557C0]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {child.fullName} ({child.className})
              </button>
            ))}
          </div>
        )}
      </div>

      {showLinkPanel && renderLinkChildCard(true)}

      {/* First Screen At-a-Glance Summary (Simple, Large Typography for Rural Parents) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">{language === 'hi' ? 'छात्र व कक्षा' : 'Student & Class'}</p>
          <p className="text-lg font-bold text-slate-900">{activeChild.fullName}</p>
          <p className="text-xs text-slate-600">
            {activeChild.className}-{activeChild.section} · Roll {activeChild.rollNumber} · <span className="font-mono-tabular">{activeChild.studentId}</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">{language === 'hi' ? 'आज की उपस्थिति' : "Today's Attendance"}</p>
          <p className="text-lg font-bold text-slate-900 capitalize">
            {todayAtt ? todayAtt.status.replace('_', ' ') : language === 'hi' ? 'अभी दर्ज नहीं' : 'Not marked yet'}
          </p>
          <p className="text-xs text-slate-600 font-mono-tabular">
            {language === 'hi' ? 'कुल उपस्थिति' : 'Overall'}: {attStats.percentage}% ({attStats.presentDays}/{attStats.totalDays} {language === 'hi' ? 'दिन' : 'days'})
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">
            {language === 'hi' ? `बकाया फ़ीस (${state.config.activeSession})` : `Pending Fees (${state.config.activeSession})`}
          </p>
          <p className={`text-lg font-bold font-mono-tabular ${feeSummary.outstandingBalance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {formatINR(feeSummary.outstandingBalance)}
          </p>
          <p className="text-xs text-slate-600 font-mono-tabular">
            {language === 'hi' ? 'सत्र जमा' : 'Session Paid'}: {formatINR(feeSummary.currentSessionPaid)}
            {feeSummary.previousSessionsArrears > 0
              ? ` · ${language === 'hi' ? 'पिछला बकाया' : 'Prior Arrears'}: ${formatINR(feeSummary.previousSessionsArrears)}`
              : ''}
          </p>
        </div>
      </div>

      {/* Homework & Latest Notices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#1557C0]" />
            {language === 'hi' ? 'हाल का होमवर्क (डायरी)' : 'Recent Homework & Diary'}
          </h3>
          {childHomework.length === 0 ? (
            <p className="text-sm text-slate-500">No homework assigned today.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {childHomework.map((hw) => (
                <div key={hw.id} className="py-3 space-y-1">
                  <p className="text-xs font-semibold text-[#1557C0]">{hw.subject} · Due {hw.dueDate}</p>
                  <p className="text-sm font-semibold text-slate-900">{hw.title}</p>
                  <p className="text-xs text-slate-600">{hw.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1557C0]" />
            {language === 'hi' ? 'ताज़ा स्कूल सूचनाएँ' : 'Latest School Notices'}
          </h3>
          <div className="divide-y divide-slate-100">
            {portfolio.notices.slice(0, 3).map((n) => (
              <div key={n.id} className="py-3 space-y-1">
                <p className="text-xs text-slate-500">{n.publishedAt}</p>
                <p className="text-sm font-semibold text-slate-900">{language === 'hi' ? n.titleHi || n.titleEn : n.titleEn}</p>
                <p className="text-xs text-slate-600">{language === 'hi' ? n.bodyHi || n.bodyEn : n.bodyEn}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fee Receipts, Published Results & Quick Leave Request */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#1557C0]" />
            {language === 'hi' ? 'फ़ीस रसीदें व परीक्षा परिणाम' : 'Receipts & Published Report Cards'}
          </h3>
          <div className="space-y-2">
            {childReceipts.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between text-xs border border-slate-200 rounded-lg px-3 py-2.5">
                <div>
                  <p className="font-semibold text-slate-900 font-mono-tabular">{tx.receiptNumber} · {formatINR(tx.amount)}</p>
                  <p className="text-slate-500">{tx.date} · {tx.feeHead}</p>
                </div>
                {tx.entryType === 'payment' && (
                  <button
                    type="button"
                    onClick={() => onPrint({ type: 'fee_receipt', tx, student: activeChild })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1557C0] hover:bg-sky-50 rounded-md"
                  >
                    <Printer className="w-3.5 h-3.5" /> {language === 'hi' ? 'रसीद' : 'Receipt'}
                  </button>
                )}
              </div>
            ))}
            {childResults.map((res) => (
              <div key={res.id} className="flex items-center justify-between text-xs border border-emerald-200 bg-emerald-50/40 rounded-lg px-3 py-2.5">
                <div>
                  <p className="font-semibold text-slate-900 flex items-center gap-1">
                    <FileCheck className="w-3.5 h-3.5 text-emerald-700" /> {res.examName}
                  </p>
                  <p className="text-slate-600 font-mono-tabular">Score: {res.percentage}% · Grade {res.grade}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onPrint({ type: 'report_card', result: res, student: activeChild })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-white border border-emerald-200 rounded-md hover:bg-emerald-50"
                >
                  <Printer className="w-3.5 h-3.5" /> {language === 'hi' ? 'रिपोर्ट कार्ड' : 'Report Card'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Simple Leave Application Form */}
        <form onSubmit={handleLeaveSubmit} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Send className="w-4 h-4 text-[#1557C0]" />
            {language === 'hi' ? 'अवकाश आवेदन भेजें' : 'Submit Leave Application'}
          </h3>
          <div>
            <label htmlFor="parent-leave-date" className="block text-xs font-medium text-slate-700 mb-1">
              {language === 'hi' ? 'अवकाश तिथि' : 'Leave Date'}
            </label>
            <input
              id="parent-leave-date"
              type="date"
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular min-h-[44px]"
            />
          </div>
          <div>
            <label htmlFor="parent-leave-reason" className="block text-xs font-medium text-slate-700 mb-1">Reason / कारण</label>
            <textarea
              id="parent-leave-reason"
              rows={2}
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              placeholder={language === 'hi' ? 'छुट्टी का कारण लिखें (जैसे बुखार / पारिवारिक कार्य)' : 'Reason for leave (e.g. fever or family event)'}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] min-h-[44px]"
          >
            {language === 'hi' ? 'आवेदन भेजें' : 'Send Leave Request to Class Teacher'}
          </button>
        </form>
      </div>

      {/* Portal Notification Inbox & Communication Preferences (No Mandatory App Install Required) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <BellRing className="w-4 h-4 text-[#1557C0]" />
              {language === 'hi' ? 'अभिभावक संदेश इनबॉक्स' : 'Portal Notification Inbox'}
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500">{familyNotifications.length} item(s)</span>
          </div>
          {familyNotifications.length === 0 ? (
            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'अभी कोई नया संदेश नहीं है।' : 'No recent portal alerts for your family.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {familyNotifications.slice(0, 5).map((job) => (
                <div key={job.id} className="py-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="uppercase font-mono-tabular font-semibold text-[#1557C0]">{job.channel}</span>
                    <span className="font-mono-tabular">{formatShortDate(job.createdAt)}</span>
                  </div>
                  <p className="text-slate-800 leading-relaxed">{job.message}</p>
                  {job.documentRef && (
                    <button
                      type="button"
                      onClick={() => handleOpenDocumentRef(job.documentRef)}
                      className="inline-flex items-center gap-1 text-[#1557C0] font-semibold hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {language === 'hi' ? 'डिजिटल दस्तावेज़ खोलें' : 'Open Digital Document'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              {language === 'hi' ? 'सूचना एवं सहमति प्राथमिकताएँ' : 'Alert & Consent Preferences'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'hi'
                ? 'ऐप इंस्टॉल करना अनिवार्य नहीं है — यह पोर्टल सीधे मोबाइल ब्राउज़र में चलता है।'
                : 'No app installation required — this portal works directly in your mobile browser. Enable free browser push to reduce school WhatsApp costs.'}
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100">
              <div>
                <p className="font-semibold text-slate-900">
                  {language === 'hi' ? 'मुफ़्त ब्राउज़र पुश अलर्ट (Browser Push)' : 'Free Browser Push Notifications'}
                </p>
                <p className="text-slate-500">
                  {language === 'hi' ? 'होमवर्क सार, सूचना व रसीद लिंक सीधे ब्राउज़र में पाएँ।' : 'Receive digests, notices & receipt links free in your browser.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleBrowserPush()}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap min-h-[36px] ${
                  activeChild.browserPushEnabled && consent.pushOptIn
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                    : 'bg-[#1557C0] text-white hover:bg-[#10459E]'
                }`}
              >
                {activeChild.browserPushEnabled && consent.pushOptIn
                  ? language === 'hi' ? 'चालू (Enabled)' : 'Enabled'
                  : language === 'hi' ? 'चालू करें' : 'Enable Free Push'}
              </button>
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-slate-700">
                <input
                  type="checkbox"
                  checked={consent.whatsappOptIn}
                  onChange={(e) =>
                    updateGuardianPreferences(activeChild.guardianId, {
                      consentPatch: { whatsappOptIn: e.target.checked },
                    })
                  }
                  className="rounded border-slate-300"
                />
                {language === 'hi' ? 'आवश्यक WhatsApp सूचनाएँ' : 'Essential WhatsApp Alerts'}
              </label>

              <label className="inline-flex items-center gap-2 text-slate-700">
                <input
                  type="checkbox"
                  checked={consent.smsOptIn}
                  onChange={(e) =>
                    updateGuardianPreferences(activeChild.guardianId, {
                      consentPatch: { smsOptIn: e.target.checked },
                    })
                  }
                  className="rounded border-slate-300"
                />
                {language === 'hi' ? 'ऑफ़लाइन SMS बैकअप' : 'Offline SMS Backup'}
              </label>
            </div>

            <div className="pt-2 border-t border-slate-100 text-slate-600 space-y-1">
              <p>
                <strong className="text-slate-800">{language === 'hi' ? 'प्राथमिक संपर्क:' : 'Primary Contact (Routine & Critical):'}</strong>{' '}
                {activeChild.primaryGuardianName} (<span className="font-mono-tabular">{activeChild.primaryPhone}</span>)
              </p>
              {activeChild.secondaryPhone && (
                <p>
                  <strong className="text-slate-800">{language === 'hi' ? 'द्वितीयक आपात संपर्क:' : 'Secondary Contact (Emergency Only):'}</strong>{' '}
                  {activeChild.secondaryGuardianName || 'Family'} (<span className="font-mono-tabular">{activeChild.secondaryPhone}</span>)
                </p>
              )}
              {serviceWindowLive && (
                <p className="text-emerald-700 font-medium">
                  {language === 'hi'
                    ? 'WhatsApp 24-घंटे की मुफ़्त स्व-सेवा विंडो सक्रिय है — फ़ीस, उपस्थिति या परिणाम पूछने पर ₹0 शुल्क।'
                    : 'WhatsApp 24h Free Self-Service Window active — query FEES, ATTENDANCE, HOMEWORK, RESULTS or NOTICES at ₹0.'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Purpose-Specific Consents, DPDP Rights & Grievance Officer */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0C6B58]" />
                {language === 'hi' ? 'मेरा डेटा, सहमति एवं गोपनीयता अधिकार' : 'My Data, Consents & Privacy Rights'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'hi'
                  ? 'उद्देश्य के अनुसार सहमति देखें या वापस लें। सत्यापित सहमति के बिना छात्र की तस्वीर प्रकाशित नहीं की जाती।'
                  : 'Review or withdraw consent per purpose. Student photos are never published without verifiable consent.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {(['photo_media_website', 'communications_whatsapp_sms', 'health_room_care', 'transport_tracking'] as ConsentPurpose[]).map((purpose) => {
              const latest = getLatestConsentForPurpose(state.consentRecords, activeChild.studentId, purpose);
              const isGranted = latest?.status === 'granted';
              return (
                <div key={purpose} className="rounded-lg border border-slate-200 p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {language === 'hi' ? CONSENT_PURPOSE_LABELS[purpose].hi : CONSENT_PURPOSE_LABELS[purpose].en}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {isGranted ? (language === 'hi' ? 'स्वीकृत' : 'Granted') : (language === 'hi' ? 'स्वीकृत नहीं / वापस ली गई' : 'Not granted / Withdrawn')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      store.upsertPurposeConsent({
                        studentId: activeChild.studentId,
                        purpose,
                        status: isGranted ? 'withdrawn' : 'granted',
                        verificationMethod: 'portal_google_verified',
                        guardianName: activeChild.primaryGuardianName,
                        notes: isGranted ? 'Withdrawn via Parent Portal' : 'Granted via Parent Portal',
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer ${
                      isGranted ? 'bg-rose-50 text-rose-700 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {isGranted ? (language === 'hi' ? 'वापस लें' : 'Withdraw') : (language === 'hi' ? 'सहमति दें' : 'Grant')}
                  </button>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = store.submitPrivacyRequest({
                requestType: dpdpReqType,
                studentId: activeChild.studentId,
                requesterName: activeChild.primaryGuardianName,
                requesterPhone: activeChild.primaryPhone,
                requesterEmail: activeChild.guardianEmail,
                description: dpdpReqText,
                verificationMethod: 'portal_google_verified',
              });
              if (res) setDpdpReqText('');
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100 text-xs"
          >
            <select
              value={dpdpReqType}
              onChange={(e) => setDpdpReqType(e.target.value as PrivacyRequestType)}
              className="rounded-lg border border-slate-300 px-3 py-2 bg-white"
            >
              {(Object.keys(PRIVACY_REQUEST_TYPE_LABELS) as PrivacyRequestType[]).map((t) => (
                <option key={t} value={t}>
                  {language === 'hi' ? PRIVACY_REQUEST_TYPE_LABELS[t].hi : PRIVACY_REQUEST_TYPE_LABELS[t].en}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              minLength={10}
              value={dpdpReqText}
              onChange={(e) => setDpdpReqText(e.target.value)}
              placeholder={language === 'hi' ? 'अपना अनुरोध लिखें (कम से कम 10 अक्षर)...' : 'Describe access, correction, erasure, or withdrawal request...'}
              className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#0F2744] hover:bg-[#173a64] text-white font-bold px-4 py-2 cursor-pointer"
            >
              {language === 'hi' ? 'अनुरोध भेजें' : 'Submit Request'}
            </button>
          </form>

          <p className="text-[11px] text-slate-600 bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-2">
            <strong>{language === 'hi' ? 'शिकायत अधिकारी:' : 'Grievance Officer:'}</strong> {grievanceOfficer.name} ·{' '}
            <a href={`mailto:${grievanceOfficer.email}`} className="underline">{grievanceOfficer.email}</a> · {grievanceOfficer.phone}
          </p>
        </div>
      </div>
    </div>
  );
}
