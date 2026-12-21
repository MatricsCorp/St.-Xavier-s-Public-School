import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { compareIsoDesc, formatShortDateTime } from '../core/dateUtils';
import {
  buildMandatoryDisclosureData,
  DEFAULT_GRIEVANCE_OFFICER,
} from '../core/disclosureEngine';
import {
  CONSENT_PURPOSE_LABELS,
  hasVerifiablePhotoConsent,
  isPrivacyRequestOverdue,
  PRIVACY_REQUEST_STATUS_ORDER,
  PRIVACY_REQUEST_TYPE_LABELS,
  VERIFICATION_METHOD_LABELS,
} from '../core/privacyComplianceEngine';
import { escapeCsvCell } from '../core/apaarLocEngine';
import { getTodayIST } from '../core/dateUtils';
import type {
  BoardResultYearRecord,
  ConsentPurpose,
  GrievanceOfficerConfig,
  ParentVerificationMethod,
  PrivacyRequestStatus,
  PrivacyRequestType,
} from '../types/school';
import type { SchoolStore } from '../state/useSchoolStore';
import { MandatoryPublicDisclosureView } from './MandatoryPublicDisclosureView';

export type PrivacyComplianceTab = 'consents' | 'requests' | 'disclosure' | 'audit';

interface PrivacyComplianceViewProps {
  store: SchoolStore;
  activeTab: PrivacyComplianceTab;
  onTabChange: (tab: PrivacyComplianceTab) => void;
}

export const PrivacyComplianceView: React.FC<PrivacyComplianceViewProps> = ({
  store,
  activeTab,
  onTabChange,
}) => {
  const hi = store.language === 'hi';
  const todayIST = getTodayIST();
  const canManage = store.can('manage_privacy_compliance') || store.can('manage_admissions');
  const canViewAudit = store.can('view_audit_logs');
  const canPublishDisclosure = store.can('manage_privacy_compliance') || store.can('manage_settings');

  // Consent form state
  const [cStudentId, setCStudentId] = useState(store.scopedStudents[0]?.studentId ?? '');
  const [cPurpose, setCPurpose] = useState<ConsentPurpose>('photo_media_website');
  const [cStatus, setCStatus] = useState<'granted' | 'withdrawn'>('granted');
  const [cMethod, setCMethod] = useState<ParentVerificationMethod>('in_person_id');
  const [cNotes, setCNotes] = useState('');
  const [consentPurposeFilter, setConsentPurposeFilter] = useState<'all' | ConsentPurpose>('all');

  // Privacy Request intake state
  const [rType, setRType] = useState<PrivacyRequestType>('access');
  const [rStudentId, setRStudentId] = useState('');
  const [rName, setRName] = useState('');
  const [rPhone, setRPhone] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rMethod, setRMethod] = useState<ParentVerificationMethod>('verified_phone_otp');
  const [resolutionDrafts, setResolutionDrafts] = useState<Record<string, string>>({});

  // Disclosure editor state
  const [grievanceDraft, setGrievanceDraft] = useState<GrievanceOfficerConfig>(
    store.state.config.grievanceOfficer ?? DEFAULT_GRIEVANCE_OFFICER
  );
  const [results10Draft, setResults10Draft] = useState<BoardResultYearRecord[]>(
    store.state.config.boardResultsClass10 ?? []
  );
  const [results12Draft, setResults12Draft] = useState<BoardResultYearRecord[]>(
    store.state.config.boardResultsClass12 ?? []
  );
  const [showDisclosurePreview, setShowDisclosurePreview] = useState(false);

  const liveDisclosure = useMemo(
    () =>
      buildMandatoryDisclosureData({
        config: store.state.config,
        students: store.state.students,
        staff: store.state.staff,
        feeStructures: store.state.feeStructures,
        examResults: store.state.examResults,
      }),
    [store.state.config, store.state.students, store.state.staff, store.state.feeStructures, store.state.examResults]
  );

  const filteredConsents = useMemo(() => {
    const base = [...store.state.consentRecords].sort((a, b) => compareIsoDesc(a.updatedAt, b.updatedAt));
    if (consentPurposeFilter === 'all') return base;
    return base.filter((c) => c.purpose === consentPurposeFilter);
  }, [store.state.consentRecords, consentPurposeFilter]);

  const photoConsentReadyCount = useMemo(
    () => store.scopedStudents.filter((s) => hasVerifiablePhotoConsent(store.state.consentRecords, s.studentId)).length,
    [store.scopedStudents, store.state.consentRecords]
  );

  const handleSaveConsent = (e: React.FormEvent) => {
    e.preventDefault();
    const res = store.upsertPurposeConsent({
      studentId: cStudentId,
      purpose: cPurpose,
      status: cStatus,
      verificationMethod: cMethod,
      notes: cNotes,
    });
    if (res) setCNotes('');
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const res = store.submitPrivacyRequest({
      requestType: rType,
      studentId: rStudentId || undefined,
      requesterName: rName,
      requesterPhone: rPhone,
      description: rDesc,
      verificationMethod: rMethod,
    });
    if (res) {
      setRName('');
      setRPhone('');
      setRDesc('');
    }
  };

  const handleSaveDisclosureConfig = () => {
    store.updateSchoolConfig({
      grievanceOfficer: grievanceDraft,
      boardResultsClass10: results10Draft,
      boardResultsClass12: results12Draft,
    });
  };

  const handleExportAuditCsv = () => {
    const header = ['ID', 'Timestamp', 'Actor', 'Role', 'Module', 'Action', 'Entity', 'Summary'].join(',');
    const rows = store.state.auditLogs.map((a) =>
      [a.id, a.timestamp, a.actorName, a.actorRole, a.module, a.action, a.entityId, a.summary]
        .map(escapeCsvCell)
        .join(',')
    );
    const blob = new Blob([`\uFEFF${header}\r\n${rows.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `school-os-audit-log-${todayIST}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const updateBoardRow = (
    list: BoardResultYearRecord[],
    setList: React.Dispatch<React.SetStateAction<BoardResultYearRecord[]>>,
    index: number,
    patch: Partial<BoardResultYearRecord>
  ) => {
    setList(
      list.map((row, idx) => {
        if (idx !== index) return row;
        const next = { ...row, ...patch };
        if (next.appeared > 0) {
          next.passPercent = Math.round((next.passed / next.appeared) * 1000) / 10;
        }
        return next;
      })
    );
  };

  const tabs: { id: PrivacyComplianceTab; label: string; show: boolean }[] = [
    { id: 'consents', label: hi ? 'उद्देश्य-विशेष सहमति' : 'Consent Records', show: true },
    { id: 'requests', label: hi ? 'अभिभावक अनुरोध (DPDP)' : 'Parent Requests', show: true },
    { id: 'disclosure', label: hi ? 'अनिवार्य प्रकटीकरण' : 'Public Disclosure', show: true },
    { id: 'audit', label: hi ? 'सर्वर परिवर्तन लॉग' : 'Server Change Log', show: canViewAudit },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F2744] flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#0C6B58]" />
            {hi ? 'गोपनीयता, सहमति एवं CBSE प्रकटीकरण' : 'Privacy, Consent & Disclosure'}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {hi
              ? 'उद्देश्य-विशेष सत्यापित अभिभावक सहमति, DPDP अनुरोध निवारण, CBSE सार्वजनिक प्रकटीकरण और सर्वर ऑडिट लॉग।'
              : 'Purpose-specific verifiable parental consent, DPDP rights workflow, live CBSE disclosure publishing, and server-side audit logs.'}
          </p>
        </div>
        <div className="text-xs bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-700 font-medium">
          {hi ? 'फ़ोटो सहमति सत्यापित:' : 'Verified Photo Consent:'}{' '}
          <strong className="text-[#0C6B58]">
            {photoConsentReadyCount} / {store.scopedStudents.length}
          </strong>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {tabs
          .filter((t) => t.show)
          .map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#0F2744] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
      </div>

      {/* TAB 1: Purpose-Specific Consent Records */}
      {activeTab === 'consents' && (
        <div className="space-y-5">
          {canManage && (
            <form onSubmit={handleSaveConsent} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#0F2744] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#0C6B58]" />
                {hi ? 'नई सत्यापित सहमति / वापसी दर्ज करें' : 'Record Verifiable Consent or Withdrawal'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{hi ? 'छात्र' : 'Student'}</span>
                  <select
                    value={cStudentId}
                    onChange={(e) => setCStudentId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  >
                    {store.scopedStudents.map((s) => (
                      <option key={s.studentId} value={s.studentId}>
                        {s.fullName} ({s.className}-{s.section})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{hi ? 'उद्देश्य' : 'Purpose'}</span>
                  <select
                    value={cPurpose}
                    onChange={(e) => setCPurpose(e.target.value as ConsentPurpose)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  >
                    {(Object.keys(CONSENT_PURPOSE_LABELS) as ConsentPurpose[]).map((p) => (
                      <option key={p} value={p}>
                        {hi ? CONSENT_PURPOSE_LABELS[p].hi : CONSENT_PURPOSE_LABELS[p].en}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{hi ? 'स्थिति' : 'Status'}</span>
                  <select
                    value={cStatus}
                    onChange={(e) => setCStatus(e.target.value as 'granted' | 'withdrawn')}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  >
                    <option value="granted">{hi ? 'स्वीकृत (Granted)' : 'Granted'}</option>
                    <option value="withdrawn">{hi ? 'वापस लिया (Withdrawn)' : 'Withdrawn'}</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{hi ? 'सत्यापन माध्यम' : 'Verification Method'}</span>
                  <select
                    value={cMethod}
                    onChange={(e) => setCMethod(e.target.value as ParentVerificationMethod)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  >
                    {(Object.keys(VERIFICATION_METHOD_LABELS) as ParentVerificationMethod[]).map((m) => (
                      <option key={m} value={m}>
                        {hi ? VERIFICATION_METHOD_LABELS[m].hi : VERIFICATION_METHOD_LABELS[m].en}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                <label className="flex-1 space-y-1 text-xs">
                  <span className="font-semibold text-slate-600">{hi ? 'संदर्भ टिप्पणी (प्रपत्र क्रमांक / सत्यापन विवरण)' : 'Verification Reference / Notes'}</span>
                  <input
                    type="text"
                    value={cNotes}
                    onChange={(e) => setCNotes(e.target.value)}
                    placeholder="e.g., Signed Form #1042 verified against parent ID at office desk"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </label>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0C6B58] hover:bg-[#095344] text-white text-xs font-bold transition cursor-pointer"
                >
                  {hi ? 'सहमति रिकॉर्ड सहेजें' : 'Save Consent Record'}
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-800">
              {hi ? `सहमति रजिस्टर (${filteredConsents.length})` : `Consent Registry (${filteredConsents.length})`}
            </h3>
            <select
              value={consentPurposeFilter}
              onChange={(e) => setConsentPurposeFilter(e.target.value as 'all' | ConsentPurpose)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs bg-white"
            >
              <option value="all">{hi ? 'सभी उद्देश्य' : 'All purposes'}</option>
              {(Object.keys(CONSENT_PURPOSE_LABELS) as ConsentPurpose[]).map((p) => (
                <option key={p} value={p}>
                  {hi ? CONSENT_PURPOSE_LABELS[p].hi : CONSENT_PURPOSE_LABELS[p].en}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{hi ? 'छात्र / अभिभावक' : 'Student / Guardian'}</th>
                    <th className="px-4 py-3 font-semibold">{hi ? 'उद्देश्य' : 'Purpose'}</th>
                    <th className="px-4 py-3 font-semibold">{hi ? 'स्थिति' : 'Status'}</th>
                    <th className="px-4 py-3 font-semibold">{hi ? 'सत्यापन माध्यम' : 'Verification Method'}</th>
                    <th className="px-4 py-3 font-semibold">{hi ? 'समय / नोटिस' : 'Timestamp / Notice'}</th>
                    <th className="px-4 py-3 font-semibold">{hi ? 'सत्यापनकर्ता' : 'Verified By'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredConsents.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{c.studentName}</div>
                        <div className="text-[11px] text-slate-500">{c.guardianName} · {c.studentId}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {hi ? CONSENT_PURPOSE_LABELS[c.purpose]?.hi : CONSENT_PURPOSE_LABELS[c.purpose]?.en}
                      </td>
                      <td className="px-4 py-3">
                        {c.status === 'granted' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Granted
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-bold">
                            <AlertTriangle className="w-3.5 h-3.5" /> Withdrawn
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {hi ? VERIFICATION_METHOD_LABELS[c.verificationMethod]?.hi : VERIFICATION_METHOD_LABELS[c.verificationMethod]?.en}
                        {c.notes && <div className="text-[11px] text-slate-500 mt-0.5">{c.notes}</div>}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                        <div>{formatShortDateTime(c.updatedAt, 16)}</div>
                        <div className="text-slate-400">{c.noticeVersion}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{c.verifiedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Parent Requests (DPDP Rights) */}
      {activeTab === 'requests' && (
        <div className="space-y-5">
          <form onSubmit={handleCreateRequest} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#0F2744] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#0C6B58]" />
              {hi ? 'नया अभिभावक अधिकार अनुरोध दर्ज करें (30-दिवसीय SLA)' : 'Log Parent Privacy Request (30-day SLA)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">{hi ? 'अनुरोध प्रकार' : 'Request Type'}</span>
                <select value={rType} onChange={(e) => setRType(e.target.value as PrivacyRequestType)} className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white">
                  {(Object.keys(PRIVACY_REQUEST_TYPE_LABELS) as PrivacyRequestType[]).map((t) => (
                    <option key={t} value={t}>
                      {hi ? PRIVACY_REQUEST_TYPE_LABELS[t].hi : PRIVACY_REQUEST_TYPE_LABELS[t].en}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">{hi ? 'संबंधित छात्र (वैकल्पिक)' : 'Student (optional)'}</span>
                <select value={rStudentId} onChange={(e) => setRStudentId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white">
                  <option value="">—</option>
                  {store.scopedStudents.map((s) => (
                    <option key={s.studentId} value={s.studentId}>{s.fullName} ({s.className})</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">{hi ? 'अभिभावक का नाम' : 'Requester Name'}</span>
                <input required type="text" value={rName} onChange={(e) => setRName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="Parent / Guardian Name" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">{hi ? 'फ़ोन नंबर' : 'Phone Number'}</span>
                <input required type="tel" value={rPhone} onChange={(e) => setRPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="10-digit mobile" />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <label className="sm:col-span-3 space-y-1">
                <span className="font-semibold text-slate-600">{hi ? 'अनुरोध विवरण' : 'Request Details'}</span>
                <input required type="text" value={rDesc} onChange={(e) => setRDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="Describe data to access, correct, erase, or consent to withdraw..." />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">{hi ? 'सत्यापन माध्यम' : 'Identity Verification'}</span>
                <select value={rMethod} onChange={(e) => setRMethod(e.target.value as ParentVerificationMethod)} className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white">
                  {(Object.keys(VERIFICATION_METHOD_LABELS) as ParentVerificationMethod[]).map((m) => (
                    <option key={m} value={m}>{VERIFICATION_METHOD_LABELS[m].en}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#0F2744] hover:bg-[#173a64] text-white text-xs font-bold cursor-pointer">
                {hi ? 'अनुरोध पंजीकृत करें' : 'Register Request'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {store.state.privacyRequests.map((req) => {
              const overdue = isPrivacyRequestOverdue(req, todayIST);
              return (
                <div key={req.id} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0F2744]">{req.id}</span>
                        <span className="text-xs font-semibold text-[#0C6B58]">
                          {hi ? PRIVACY_REQUEST_TYPE_LABELS[req.requestType]?.hi : PRIVACY_REQUEST_TYPE_LABELS[req.requestType]?.en}
                        </span>
                        {overdue && (
                          <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                            Overdue
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        <strong>{req.requesterName}</strong> ({req.requesterPhone})
                        {req.studentName ? ` · Student: ${req.studentName}` : ''} · Due: <strong>{req.dueDate}</strong>
                      </p>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-700 w-fit">
                      {req.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                    {req.description}
                  </p>
                  {req.resolutionSummary && (
                    <p className="text-xs text-emerald-900 bg-emerald-50 rounded-xl px-3 py-2 border border-emerald-100">
                      <strong>Resolution:</strong> {req.resolutionSummary}
                    </p>
                  )}
                  {canManage && req.status !== 'fulfilled' && req.status !== 'rejected' && (
                    <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center pt-1">
                      <input
                        type="text"
                        value={resolutionDrafts[req.id] ?? ''}
                        onChange={(e) => setResolutionDrafts((p) => ({ ...p, [req.id]: e.target.value }))}
                        placeholder="Resolution note or verification reference..."
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {PRIVACY_REQUEST_STATUS_ORDER.filter((s) => s !== req.status && s !== 'received').map((nextStatus: PrivacyRequestStatus) => (
                          <button
                            key={nextStatus}
                            type="button"
                            onClick={() =>
                              store.updatePrivacyRequestStatus(req.id, {
                                status: nextStatus,
                                resolutionSummary: resolutionDrafts[req.id],
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-[#0F2744] hover:text-white text-[11px] font-semibold transition cursor-pointer"
                          >
                            {nextStatus.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Public Disclosure Management & Live Publish */}
      {activeTab === 'disclosure' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-[#0F2744] flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#0C6B58]" />
                {hi ? 'वेबसाइट के लिए लाइव CBSE प्रकटीकरण प्रकाशन' : 'Publish Mandatory Public Disclosure to Website'}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {hi
                  ? `नामांकन (${liveDisclosure.totalEnrolledStudents}), शिक्षक (${liveDisclosure.teacherSummary.teachingStaffCount}), शुल्क और कैलेंडर सीधे स्कूल OS से बनते हैं।`
                  : `Enrolment (${liveDisclosure.totalEnrolledStudents}), teaching staff (${liveDisclosure.teacherSummary.teachingStaffCount}), fee schedule, and academic calendar pull straight from School OS.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowDisclosurePreview((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {showDisclosurePreview ? (hi ? 'पूर्वावलोकन छिपाएँ' : 'Hide Preview') : hi ? 'पूर्वावलोकन देखें' : 'Preview Page'}
              </button>
              {canPublishDisclosure && (
                <button
                  type="button"
                  onClick={() => void store.publishMandatoryDisclosure()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0C6B58] hover:bg-[#095344] text-white text-xs font-bold cursor-pointer"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  {hi ? 'वेबसाइट पर प्रकाशित करें' : 'Publish Live to Website'}
                </button>
              )}
            </div>
          </div>

          {canPublishDisclosure && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <h4 className="md:col-span-2 font-bold text-[#0F2744] text-sm">
                  {hi ? 'शिकायत अधिकारी (Grievance Officer) संपर्क विवरण' : 'Designated Grievance Officer Details'}
                </h4>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">Name</span>
                  <input value={grievanceDraft.name} onChange={(e) => setGrievanceDraft({ ...grievanceDraft, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">Designation</span>
                  <input value={grievanceDraft.designation} onChange={(e) => setGrievanceDraft({ ...grievanceDraft, designation: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">Email</span>
                  <input value={grievanceDraft.email} onChange={(e) => setGrievanceDraft({ ...grievanceDraft, email: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">Phone</span>
                  <input value={grievanceDraft.phone} onChange={(e) => setGrievanceDraft({ ...grievanceDraft, phone: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
                {[
                  { title: 'Class 10 Board Results (3 Years)', list: results10Draft, setList: setResults10Draft },
                  { title: 'Class 12 Board Results (3 Years)', list: results12Draft, setList: setResults12Draft },
                ].map((blk) => (
                  <div key={blk.title} className="space-y-2">
                    <h4 className="font-bold text-xs text-[#0F2744] uppercase tracking-wider">{blk.title}</h4>
                    {blk.list.map((row, idx) => (
                      <div key={row.year} className="grid grid-cols-5 gap-2 items-center text-xs">
                        <span className="font-semibold text-slate-800">{row.year}</span>
                        <input
                          type="number"
                          min={0}
                          value={row.appeared}
                          onChange={(e) => updateBoardRow(blk.list, blk.setList, idx, { appeared: Number(e.target.value) || 0, registered: Number(e.target.value) || 0, verified: true })}
                          placeholder="Appeared"
                          className="rounded-lg border border-slate-300 px-2 py-1"
                        />
                        <input
                          type="number"
                          min={0}
                          value={row.passed}
                          onChange={(e) => updateBoardRow(blk.list, blk.setList, idx, { passed: Number(e.target.value) || 0, verified: true })}
                          placeholder="Passed"
                          className="rounded-lg border border-slate-300 px-2 py-1"
                        />
                        <span className="font-bold text-[#0C6B58] tabular-nums">{row.verified ? `${row.passPercent}%` : '—'}</span>
                        <label className="inline-flex items-center gap-1 text-[11px]">
                          <input
                            type="checkbox"
                            checked={row.verified}
                            onChange={(e) => updateBoardRow(blk.list, blk.setList, idx, { verified: e.target.checked })}
                          />
                          OK
                        </label>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveDisclosureConfig}
                  className="px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-[#173a64] text-white text-xs font-bold cursor-pointer"
                >
                  {hi ? 'कॉन्फ़िगरेशन सहेजें' : 'Save Disclosure Details'}
                </button>
              </div>
            </div>
          )}

          {showDisclosurePreview && (
            <MandatoryPublicDisclosureView data={liveDisclosure} language={store.language} mode="embedded" />
          )}
        </div>
      )}

      {/* TAB 4: Server-Persisted Audit / Change Log */}
      {activeTab === 'audit' && canViewAudit && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#0F2744]">
                {hi ? 'सर्वर-सहेजा परिवर्तन लॉग (Firestore audit_logs)' : 'Server-Persisted Change Log (Firestore audit_logs)'}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {hi
                  ? 'प्रत्येक संशोधन सर्वर पर अपरिवर्तनीय रूप से दर्ज होता है; इसे संपादित या हटाया नहीं जा सकता।'
                  : 'Every sensitive change writes to append-only Firestore audit_logs (updates and deletes blocked by security rules).'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void store.refreshServerAuditLogs()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {hi ? 'सर्वर से रीफ़्रेश करें' : 'Refresh from Server'}
              </button>
              <button
                type="button"
                onClick={handleExportAuditCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F2744] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Timestamp</th>
                    <th className="px-4 py-3 font-semibold">Actor</th>
                    <th className="px-4 py-3 font-semibold">Module / Action</th>
                    <th className="px-4 py-3 font-semibold">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {store.state.auditLogs.slice(0, 100).map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {formatShortDateTime(log.timestamp, 19)}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">{log.actorName}</div>
                        <div className="text-[11px] text-slate-500">{log.actorRole}</div>
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="font-semibold text-[#0F2744]">{log.module}</span>
                        <div className="text-[11px] font-mono text-slate-500">{log.action}</div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
