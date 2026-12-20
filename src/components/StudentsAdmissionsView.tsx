import { useMemo, useState } from 'react';
import { Award, Check, CheckCircle2, Clock, Copy, FileSpreadsheet, FileText, Link2, Printer, RotateCcw, Search, Upload, UserCheck, UserPlus, X, XCircle } from 'lucide-react';
import { getTodayIST } from '../core/dateUtils';
import { buildOnboardingPassSummary } from '../core/parentOnboardingEngine';
import { isClassScopedTeacherRole } from '../core/privacyComplianceEngine';
import { calculateAttendancePercentage, calculateStudentFeeSummary, findGuardianByPhone, formatINR } from '../core/schoolEngine';
import { detectAttendanceRisk } from '../core/studentProfileEngine';
import type { SchoolStore } from '../state/useSchoolStore';
import type { GuardianChannel, Language, Student } from '../types/school';
import { ApaarCompliancePanel } from './ApaarCompliancePanel';
import type { PrintablePayload } from './PrintableDocumentModal';
import { StudentProfile360View } from './StudentProfile360View';

function formatClaimDate(val: unknown): string {
  if (typeof val === 'string') return val.slice(0, 10);
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return '';
}

interface Props {
  store: SchoolStore;
  globalSearch: string;
  onPrint: (doc: PrintablePayload) => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  openProfile360Id?: string | null;
  profile360Tab?: string;
  onOpenProfile360?: (studentId: string) => void;
  onSelectProfile360?: (studentId: string) => void;
  onProfile360TabChange?: (tab: string) => void;
  onCloseProfile360?: () => void;
}

const SAMPLE_CSV_TEMPLATE = `Full Name,Class,Section,Father Name,Mother Name,Mobile,DOB,Gender,Address
Rohan Verma,Class 4,A,Mahesh Verma,Kamala Verma,9000000888,2017-06-15,Male,I.T.I. Rampur Korba Chhattisgarh`;

export function StudentsAdmissionsView({
  store,
  globalSearch,
  onPrint,
  activeTab,
  onTabChange,
  openProfile360Id: controlledProfile360Id,
  profile360Tab,
  onOpenProfile360,
  onSelectProfile360,
  onProfile360TabChange,
  onCloseProfile360,
}: Props) {
  const {
    state,
    language,
    can,
    submitAdmissionApplication,
    approveAndEnrollAdmission,
    promoteStudentById,
    importStudentsFromCsv,
    clearSampleDataStartClean,
    loadSamplePreviewData,
    updateStudentTransferCertificateDetails,
    signPortalDocumentUrl,
    reviewGuardianClaimRequest,
    notify,
  } = store;
  const [localTab, setLocalTab] = useState<'directory' | 'admissions' | 'apaar'>('directory');
  const tab: 'directory' | 'admissions' | 'apaar' =
    activeTab === 'admissions' || activeTab === 'directory' || activeTab === 'apaar' ? activeTab : localTab;
  const setTab = (next: 'directory' | 'admissions' | 'apaar') => {
    setLocalTab(next);
    onTabChange?.(next);
  };
  const visibleStudents = store.scopedStudents;
  const isTeacherScoped = isClassScopedTeacherRole(store.activeRole);
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [localSearch, setLocalSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(visibleStudents[0]?.studentId ?? null);
  const [localOpenProfile360Id, setLocalOpenProfile360Id] = useState<string | null>(null);
  const openProfile360Id = controlledProfile360Id !== undefined ? controlledProfile360Id : localOpenProfile360Id;

  // CSV Import & Start Clean controls (B5)
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV_TEMPLATE);
  const [csvResultMsg, setCsvResultMsg] = useState<{ importedCount: number; errors: string[] } | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Transfer Certificate modal state (B14)
  const [tcModalStudent, setTcModalStudent] = useState<Student | null>(null);
  const [tcLeavingDate, setTcLeavingDate] = useState(getTodayIST());
  const [tcReason, setTcReason] = useState('Parent transfer / Higher studies');
  const [tcConduct, setTcConduct] = useState('Good');
  const [tcFeeClearance, setTcFeeClearance] = useState<'Cleared' | 'Pending Dues Waived' | 'Dues Outstanding'>('Cleared');

  // Family Onboarding Pass & Claim Request review state
  const [onboardingPassPreview, setOnboardingPassPreview] = useState<{ studentId: string; summary: string } | null>(null);
  const [onboardingPassBusy, setOnboardingPassBusy] = useState(false);
  const [claimStudentOverrides, setClaimStudentOverrides] = useState<Record<string, string>>({});

  const handleOpenProfile = (id: string) => {
    setSelectedStudentId(id);
    if (onOpenProfile360) onOpenProfile360(id);
    else setLocalOpenProfile360Id(id);
  };
  const handleCloseProfile = () => {
    if (onCloseProfile360) onCloseProfile360();
    else setLocalOpenProfile360Id(null);
  };
  const handleSelectProfile = (id: string) => {
    setSelectedStudentId(id);
    if (onSelectProfile360) onSelectProfile360(id);
    else setLocalOpenProfile360Id(id);
  };

  // Assisted Admission Form State (B9: blank DOB & unchecked doc checklists by default)
  const [studentName, setStudentName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Not Specified'>('Male');
  const [applyingClass, setApplyingClass] = useState('Class 4');
  const [sectionPreference, setSectionPreference] = useState('A');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [address, setAddress] = useState('I.T.I. Rampur, Korba, Chhattisgarh');
  const [whatsappAvailable, setWhatsappAvailable] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>('hi');
  const [preferredChannel, setPreferredChannel] = useState<GuardianChannel>('whatsapp');
  const [birthCert, setBirthCert] = useState(false);
  const [prevRecords, setPrevRecords] = useState(false);
  const [photos, setPhotos] = useState(false);
  const [formError, setFormError] = useState('');

  // Promotion controls
  const [promoteToClass, setPromoteToClass] = useState('Class 6');
  const [promoteSession, setPromoteSession] = useState(state.config.activeSession || '2027-28');

  // B10: Live sibling detection on mobile number entry
  const matchedSibling = useMemo(
    () => findGuardianByPhone(state.students, primaryPhone),
    [state.students, primaryPhone]
  );

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase();
  const filteredStudents = visibleStudents.filter((s) => {
    if (classFilter !== 'ALL' && s.className !== classFilter) return false;
    if (!combinedQuery) return true;
    return (
      s.fullName.toLowerCase().includes(combinedQuery) ||
      s.studentId.toLowerCase().includes(combinedQuery) ||
      s.className.toLowerCase().includes(combinedQuery) ||
      s.primaryGuardianName.toLowerCase().includes(combinedQuery) ||
      s.primaryPhone.includes(combinedQuery)
    );
  });

  const selectedStudent: Student | undefined =
    visibleStudents.find((s) => s.studentId === selectedStudentId) ?? filteredStudents[0];

  const handleAdmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentName.trim().length < 2) {
      setFormError('Please enter student full name (at least 2 characters).');
      return;
    }
    if (!dob) {
      setFormError('Please select the student Date of Birth.');
      return;
    }
    if (fatherName.trim().length < 2 && motherName.trim().length < 2) {
      setFormError('Please enter Father or Mother/Guardian name.');
      return;
    }
    if (!/^[0-9+\-\s]{8,15}$/.test(primaryPhone.trim())) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setFormError('');
    submitAdmissionApplication({
      entryMode: 'staff_assisted',
      studentName: studentName.trim(),
      dob,
      gender,
      applyingClass,
      sectionPreference,
      fatherName: fatherName.trim() || 'Not Provided',
      motherName: motherName.trim() || 'Not Provided',
      primaryPhone: primaryPhone.trim(),
      address: address.trim() || 'I.T.I. Rampur, Korba, Chhattisgarh',
      whatsappAvailable,
      preferredLanguage,
      preferredChannel,
      documentsChecked: {
        birthCertificate: birthCert,
        previousRecords: prevRecords,
        transferCertificate: false,
        photographs: photos,
      },
      admissionFeePaid: false,
    });
    setStudentName('');
    setDob('');
    setFatherName('');
    setMotherName('');
    setPrimaryPhone('');
    setBirthCert(false);
    setPrevRecords(false);
    setPhotos(false);
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsvText(reader.result);
    };
    reader.readAsText(file);
  };

  const handleImportCsv = () => {
    const res = importStudentsFromCsv(csvText);
    setCsvResultMsg(res);
  };

  const openTcModalForStudent = (st: Student) => {
    const fee = calculateStudentFeeSummary(st, state.feeStructures, state.feeTransactions);
    setTcModalStudent(st);
    setTcLeavingDate(st.tcDetails?.leavingDate || getTodayIST());
    setTcReason(st.tcDetails?.leavingReason || 'Parent transfer / Higher studies');
    setTcConduct(st.tcDetails?.conduct || 'Good');
    setTcFeeClearance(
      st.tcDetails?.feeClearanceStatus ?? (fee.outstandingBalance > 0 ? 'Dues Outstanding' : 'Cleared')
    );
  };

  const handleConfirmTcPrint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tcModalStudent) return;
    const tcPayload = {
      leavingDate: tcLeavingDate,
      leavingReason: tcReason.trim() || 'Parent request',
      conduct: tcConduct.trim() || 'Good',
      feeClearanceStatus: tcFeeClearance,
      lastClassStudied: `${tcModalStudent.className}-${tcModalStudent.section}`,
    };
    updateStudentTransferCertificateDetails(tcModalStudent.studentId, tcPayload);
    onPrint({
      type: 'certificate',
      certKind: 'Transfer Certificate',
      student: { ...tcModalStudent, tcDetails: { ...tcModalStudent.tcDetails, ...tcPayload } },
    });
    setTcModalStudent(null);
  };

  const handleGenerateOnboardingPass = async (st: Student) => {
    setOnboardingPassBusy(true);
    try {
      const signedPath = await signPortalDocumentUrl('onboarding', st.studentId, st.guardianId);
      const absoluteUrl =
        signedPath.startsWith('http') || typeof window === 'undefined'
          ? signedPath
          : `${window.location.origin}${signedPath.startsWith('/') ? '' : '/'}${signedPath}`;
      const summary = buildOnboardingPassSummary({
        schoolName: language === 'hi' ? state.config.schoolNameHi : state.config.schoolName,
        student: st,
        onboardingUrl: absoluteUrl,
        isHi: language === 'hi',
      });
      setOnboardingPassPreview({ studentId: st.studentId, summary });
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary);
        notify('success', language === 'hi' ? 'अभिभावक प्रवेश पास कॉपी हो गया।' : 'Signed onboarding pass copied to clipboard.');
      } else {
        notify('info', language === 'hi' ? 'अभिभावक प्रवेश पास नीचे तैयार है।' : 'Signed onboarding pass ready below.');
      }
    } finally {
      setOnboardingPassBusy(false);
    }
  };

  const pendingClaimsCount = (state.guardianClaimRequests ?? []).filter((c) => c.status === 'pending').length;

  const openProfileStudent = openProfile360Id
    ? visibleStudents.find((s) => s.studentId === openProfile360Id)
    : undefined;

  if (openProfileStudent) {
    return (
      <StudentProfile360View
        store={store}
        student={openProfileStudent}
        activeTab={profile360Tab}
        onTabChange={onProfile360TabChange}
        onBack={handleCloseProfile}
        onSelectStudent={handleSelectProfile}
        onPrint={onPrint}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Segmented Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap max-w-full items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('directory')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'directory' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'hi' ? `छात्र निर्देशिका (${visibleStudents.length})` : `Student Directory (${visibleStudents.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('admissions')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'admissions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'hi'
              ? `प्रवेश एवं पूछताछ (${state.admissions.filter((a) => a.stage !== 'enrolled').length}${pendingClaimsCount > 0 ? ` · ${pendingClaimsCount} पोर्टल अनुरोध` : ''})`
              : `Admissions Pipeline (${state.admissions.filter((a) => a.stage !== 'enrolled').length}${pendingClaimsCount > 0 ? ` · ${pendingClaimsCount} Link Req` : ''})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('apaar')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'apaar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'hi' ? 'APAAR एवं CBSE LOC' : 'APAAR & CBSE LOC'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {can('manage_admissions') && (
            <button
              type="button"
              onClick={() => {
                setCsvResultMsg(null);
                setCsvModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1557C0] bg-white border border-[#CFE0FB] rounded-lg hover:bg-sky-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {language === 'hi' ? 'CSV से छात्र आयात' : 'Import Students (CSV)'}
            </button>
          )}
          {can('manage_settings') && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {language === 'hi' ? 'साफ़ शुरुआत (डेमो हटाएँ)' : 'Start Clean'}
            </button>
          )}
          {state.students.length === 0 && can('manage_settings') && (
            <button
              type="button"
              onClick={loadSamplePreviewData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200"
            >
              {language === 'hi' ? 'नमूना डेटा लोड करें' : 'Load Sample Preview'}
            </button>
          )}
        </div>
      </div>

      {confirmClearOpen && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-amber-950">
              {language === 'hi' ? 'क्या सभी डेमो/सैंपल रिकॉर्ड साफ़ करके शून्य से शुरू करें?' : 'Clear all sample records and start with a clean register?'}
            </p>
            <p className="text-amber-900/80">
              {language === 'hi'
                ? 'आपकी कक्षा संरचना, ग्रेडिंग नियम और स्कूल सेटिंग्स सुरक्षित रहेंगी। आप CSV या नए प्रवेश से वास्तविक छात्र जोड़ सकेंगे।'
                : 'Your class list, fee structures, and school settings will be preserved while sample students/ledgers are cleared.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                clearSampleDataStartClean();
                setConfirmClearOpen(false);
              }}
              className="px-3.5 py-2 font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg"
            >
              {language === 'hi' ? 'हाँ, साफ़ करें' : 'Confirm Clean Start'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearOpen(false)}
              className="px-3 py-2 font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {isTeacherScoped && (
        <div className="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-sky-900 font-medium">
          {language === 'hi'
            ? 'शिक्षक दृश्य: आपको केवल आपकी आवंटित कक्षाओं के छात्र रिकॉर्ड दिखाए जा रहे हैं। स्वास्थ्य रिकॉर्ड प्रधानाचार्य एवं स्वास्थ्य कक्ष तक सीमित हैं।'
            : 'Teacher view: showing only students in your assigned classes. Health records are restricted to the Principal and Health Room.'}
        </div>
      )}

      {tab === 'apaar' ? (
        <ApaarCompliancePanel store={store} students={visibleStudents} />
      ) : tab === 'directory' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Student List Table */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  aria-label="Filter students by name, ID, or phone"
                  placeholder="Filter by name, SXPS ID, guardian, phone..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1557C0]/30 focus:border-[#1557C0]"
                />
              </div>
              <select
                aria-label="Filter by class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
              >
                <option value="ALL">All Classes</option>
                {state.config.classes.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Student & ID</th>
                    <th className="px-4 py-3 font-semibold">Class</th>
                    <th className="px-4 py-3 font-semibold">Guardian & Channel</th>
                    <th className="px-4 py-3 font-semibold text-right">Attendance & Due</th>
                    <th className="px-4 py-3 font-semibold text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No students found matching your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s) => {
                      const fee = calculateStudentFeeSummary(s, state.feeStructures, state.feeTransactions);
                      const risk = detectAttendanceRisk(state.attendance, s.studentId);
                      const isSelected = selectedStudent?.studentId === s.studentId;
                      return (
                        <tr
                          key={s.studentId}
                          onClick={() => setSelectedStudentId(s.studentId)}
                          className={`cursor-pointer transition-colors ${isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'}`}
                        >
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">{s.fullName}</p>
                            <p className="text-xs text-slate-500 font-mono-tabular">{s.studentId} · Roll {s.rollNumber}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                            {s.className}-{s.section}
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-slate-800">{s.primaryGuardianName}</p>
                            <p className="text-xs text-slate-500">
                              <span className="font-mono-tabular">{s.primaryPhone}</span> · {s.preferredChannel.toUpperCase()} ({s.preferredLanguage.toUpperCase()})
                            </p>
                          </td>
                          <td className="px-4 py-3 text-right font-mono-tabular">
                            <p className={risk.atRisk ? 'text-red-700 font-semibold text-xs' : 'text-slate-700 text-xs'}>
                              Att: {risk.percentage}%{risk.atRisk ? ' !' : ''}
                            </p>
                            <p className={fee.outstandingBalance > 0 ? 'text-amber-700 font-semibold text-xs' : 'text-emerald-700 font-medium text-xs'}>
                              {formatINR(fee.outstandingBalance)}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenProfile(s.studentId);
                              }}
                              className="px-3 py-1.5 text-xs font-semibold text-[#1557C0] border border-[#1557C0]/30 hover:bg-sky-50 rounded-lg transition-colors whitespace-nowrap"
                            >
                              {language === 'hi' ? '360° प्रोफ़ाइल' : '360° Profile'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student 360 Profile & Promotion Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            {selectedStudent ? (
              <>
                <div className="border-b border-slate-200 pb-4 space-y-2">
                  <div>
                    <p className="text-xs font-mono-tabular text-slate-500">
                      {selectedStudent.studentId} · Adm {selectedStudent.admissionNo}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">{selectedStudent.fullName}</h3>
                    <p className="text-xs text-slate-600">
                      {selectedStudent.className}-{selectedStudent.section} · Session {selectedStudent.session} · Status: {selectedStudent.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenProfile(selectedStudent.studentId)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1557C0] hover:bg-[#10459E] rounded-lg transition-colors"
                  >
                    <UserCheck className="w-4 h-4" />
                    {language === 'hi' ? 'संपूर्ण 360° छात्र प्रोफ़ाइल खोलें' : 'Open Full 360° Student Profile'}
                  </button>
                </div>

                {(() => {
                  const att = calculateAttendancePercentage(state.attendance, selectedStudent.studentId);
                  const fee = calculateStudentFeeSummary(selectedStudent, state.feeStructures, state.feeTransactions);
                  return (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <p className="text-slate-500">Attendance</p>
                        <p className="text-base font-bold font-mono-tabular text-slate-900">{att.percentage}%</p>
                        <p className="text-slate-500">{att.presentDays}/{att.totalDays} days</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <p className="text-slate-500">Fee Due</p>
                        <p className="text-base font-bold font-mono-tabular text-amber-700">{formatINR(fee.outstandingBalance)}</p>
                        <p className="text-slate-500">Paid {formatINR(fee.totalPaid)}</p>
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-2 text-xs text-slate-700">
                  <p><span className="text-slate-500">Parents: </span>{selectedStudent.fatherName} & {selectedStudent.motherName}</p>
                  <p><span className="text-slate-500">Contact: </span><span className="font-mono-tabular">{selectedStudent.primaryPhone}</span> ({selectedStudent.guardianTier.replace('_', ' ')})</p>
                  <p><span className="text-slate-500">Address: </span>{selectedStudent.address}</p>
                  {selectedStudent.scholarshipTag && (
                    <p className="text-[#1557C0] font-medium">Concession: {selectedStudent.scholarshipTag} ({selectedStudent.concessionPercent}%)</p>
                  )}
                  {selectedStudent.accessibilityNotes && (
                    <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">{selectedStudent.accessibilityNotes}</p>
                  )}
                </div>

                {/* Printable Documents for this Student */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <p className="text-xs font-semibold text-slate-600">Standardized Printable Documents</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onPrint({ type: 'student_id', student: selectedStudent })}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" /> Student ID Card
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrint({ type: 'certificate', certKind: 'Bonafide Certificate', student: selectedStudent })}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" /> Bonafide
                    </button>
                    <button
                      type="button"
                      onClick={() => openTcModalForStudent(selectedStudent)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors"
                    >
                      <Award className="w-3.5 h-3.5" /> Transfer Cert (TC)
                    </button>
                    <button
                      type="button"
                      disabled={onboardingPassBusy}
                      onClick={() => void handleGenerateOnboardingPass(selectedStudent)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#EEF5FF] hover:bg-[#DCEBFF] text-[#1557C0] rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Link2 className="w-3.5 h-3.5" /> {onboardingPassBusy ? 'Signing…' : 'Onboarding Pass'}
                    </button>
                  </div>
                  {onboardingPassPreview?.studentId === selectedStudent.studentId && (
                    <div className="mt-2 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2 text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700">Parent Onboarding Pass (HMAC-Signed)</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(onboardingPassPreview.summary);
                              notify('success', 'Copied onboarding pass.');
                            }}
                            className="inline-flex items-center gap-1 text-[#1557C0] font-semibold hover:underline"
                          >
                            <Copy className="w-3 h-3" /> Copy
                          </button>
                          <button
                            type="button"
                            onClick={() => setOnboardingPassPreview(null)}
                            className="text-slate-500 hover:text-slate-800"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono-tabular text-slate-700 leading-relaxed break-all">
                        {onboardingPassPreview.summary}
                      </pre>
                    </div>
                  )}
                </div>

                {/* Authorized Class Promotion (Preserving Permanent Student ID) */}
                {can('promote_students') && (
                  <div className="space-y-2 pt-3 border-t border-slate-200">
                    <p className="text-xs font-semibold text-slate-700">Promote to Next Academic Session</p>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        aria-label="Target session for promotion"
                        value={promoteSession}
                        onChange={(e) => setPromoteSession(e.target.value)}
                        className="px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="2027-28">2027-28</option>
                        <option value="2028-29">2028-29</option>
                      </select>
                      <select
                        aria-label="Target class for promotion"
                        value={promoteToClass}
                        onChange={(e) => setPromoteToClass(e.target.value)}
                        className="px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        {state.config.classes.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => promoteStudentById(selectedStudent.studentId, promoteSession, promoteToClass, selectedStudent.section)}
                      className="w-full py-2 text-xs font-semibold text-[#1557C0] border border-[#1557C0]/30 rounded-lg hover:bg-sky-50 transition-colors"
                    >
                      Promote Keeping ID {selectedStudent.studentId}
                    </button>
                    {selectedStudent.promotionHistory.length > 0 && (
                      <p className="text-[11px] text-slate-500">
                        History: {selectedStudent.promotionHistory.map((h) => `${h.fromClass} → ${h.toClass} (${h.toSession})`).join('; ')}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-500">Select a student to inspect profile and documents.</p>
            )}
          </div>
        </div>
      ) : (
        /* Assisted Offline + Online Admissions Workflow */
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <form onSubmit={handleAdmissionSubmit} className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <UserPlus className="w-4 h-4 text-[#1557C0]" />
              <h3 className="text-base font-semibold text-slate-900">
                {language === 'hi' ? 'स्टाफ़-सहायक नया प्रवेश फ़ॉर्म' : 'Assisted New Admission Form'}
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Staff may complete this form for guardians who do not use smartphones or internet.
            </p>

            {formError && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</p>}

            <div className="space-y-3">
              <div>
                <label htmlFor="adm-student-name" className="block text-xs font-medium text-slate-700 mb-1">Student Full Name *</label>
                <input
                  id="adm-student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Rohan Verma"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-dob" className="block text-xs font-medium text-slate-700 mb-1">Date of Birth *</label>
                  <input
                    id="adm-dob"
                    type="date"
                    max={getTodayIST()}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="adm-gender" className="block text-xs font-medium text-slate-700 mb-1">Gender</label>
                  <select id="adm-gender" value={gender} onChange={(e) => setGender(e.target.value as typeof gender)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Not Specified">Not Specified</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-class" className="block text-xs font-medium text-slate-700 mb-1">Applying Class *</label>
                  <select id="adm-class" value={applyingClass} onChange={(e) => setApplyingClass(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    {state.config.classes.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="adm-sec" className="block text-xs font-medium text-slate-700 mb-1">Section</label>
                  <select id="adm-sec" value={sectionPreference} onChange={(e) => setSectionPreference(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    {state.config.sections.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-father" className="block text-xs font-medium text-slate-700 mb-1">Father / Guardian Name *</label>
                  <input id="adm-father" type="text" value={fatherName} onChange={(e) => setFatherName(e.target.value)} placeholder="e.g. Mahesh Verma" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" required />
                </div>
                <div>
                  <label htmlFor="adm-mother" className="block text-xs font-medium text-slate-700 mb-1">Mother Name</label>
                  <input id="adm-mother" type="text" value={motherName} onChange={(e) => setMotherName(e.target.value)} placeholder="e.g. Kamala Verma" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-phone" className="block text-xs font-medium text-slate-700 mb-1">Mobile Number *</label>
                  <input id="adm-phone" type="tel" value={primaryPhone} onChange={(e) => setPrimaryPhone(e.target.value)} placeholder="9000000888" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular" required />
                </div>
                <div>
                  <label htmlFor="adm-channel" className="block text-xs font-medium text-slate-700 mb-1">Preferred Channel</label>
                  <select id="adm-channel" value={preferredChannel} onChange={(e) => setPreferredChannel(e.target.value as GuardianChannel)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    <option value="whatsapp">WhatsApp (Basic Smartphone)</option>
                    <option value="sms">SMS (Feature Phone)</option>
                    <option value="call">Phone Call + Print (Non-Digital)</option>
                    <option value="app">Parent Portal App</option>
                  </select>
                </div>
              </div>
              {matchedSibling && (
                <div className="text-xs bg-sky-50 border border-sky-200 text-sky-900 rounded-lg px-3 py-2">
                  {language === 'hi'
                    ? `परिवार मिलान मिला (${matchedSibling.guardianId}): ${matchedSibling.matchedStudentName} से स्वतः भाई-बहन के रूप में जुड़ जाएगा।`
                    : `Existing family match found (${matchedSibling.guardianId}): will auto-link as sibling of ${matchedSibling.matchedStudentName}.`}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-lang" className="block text-xs font-medium text-slate-700 mb-1">Guardian Language</label>
                  <select id="adm-lang" value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value as Language)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="adm-addr" className="block text-xs font-medium text-slate-700 mb-1">Village / Ward Address</label>
                  <input id="adm-addr" type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
              </div>

              <div className="pt-2 space-y-1.5 text-xs text-slate-700">
                <p className="font-medium text-slate-700">Document Checklist (Verified at Office)</p>
                <div className="flex flex-wrap gap-4">
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={whatsappAvailable} onChange={(e) => setWhatsappAvailable(e.target.checked)} /> WhatsApp Available</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={birthCert} onChange={(e) => setBirthCert(e.target.checked)} /> Birth Certificate</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={prevRecords} onChange={(e) => setPrevRecords(e.target.checked)} /> Previous School Record</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={photos} onChange={(e) => setPhotos(e.target.checked)} /> 2 Photographs</label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!can('manage_admissions')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] disabled:opacity-50 transition-colors"
            >
              Submit Admission Application
            </button>
          </form>

          {/* Applications Register & Guardian Portal Link Requests */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Parent Portal Link Requests</h3>
                  <p className="text-xs text-slate-500">
                    Guardians who signed in via Phone or Student ID when self-match needed office verification.
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-slate-500">
                  {pendingClaimsCount} pending
                </span>
              </div>
              {(state.guardianClaimRequests ?? []).length === 0 ? (
                <p className="px-5 py-4 text-xs text-slate-500">No pending parent portal link requests.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {(state.guardianClaimRequests ?? []).map((claim) => (
                    <div key={claim.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-slate-500">
                          <span className="font-semibold text-slate-900 text-sm">{claim.guardianName}</span>
                          <span>({claim.guardianEmail})</span>
                          {formatClaimDate(claim.createdAt) && (
                            <span className="font-mono-tabular">{formatClaimDate(claim.createdAt)}</span>
                          )}
                        </div>
                        <p className="text-slate-700 font-mono-tabular">
                          {claim.identifierKind === 'phone' ? 'Mobile' : 'Student ID'}: {claim.identifierMasked} · DOB {claim.dob}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {claim.status === 'pending' ? (
                          <>
                            <select
                              aria-label={`Select student for ${claim.guardianName}`}
                              value={claimStudentOverrides[claim.id] ?? ''}
                              onChange={(e) =>
                                setClaimStudentOverrides((prev) => ({ ...prev, [claim.id]: e.target.value }))
                              }
                              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white max-w-[200px]"
                            >
                              <option value="">Auto-match record</option>
                              {state.students.map((st) => (
                                <option key={st.studentId} value={st.studentId}>
                                  {st.fullName} ({st.studentId})
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={!can('manage_admissions')}
                              onClick={() =>
                                void reviewGuardianClaimRequest(
                                  claim.id,
                                  'approved',
                                  claimStudentOverrides[claim.id] || undefined
                                )
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve &amp; Link
                            </button>
                            <button
                              type="button"
                              disabled={!can('manage_admissions')}
                              onClick={() => void reviewGuardianClaimRequest(claim.id, 'rejected')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              claim.status === 'approved' ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {claim.status === 'approved' ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                                {claim.matchedStudentId ? ` (${claim.matchedStudentId})` : ''}
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5" /> Rejected
                              </>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-base font-semibold text-slate-900">Admission Register &amp; Approval Queue</h3>
                <p className="text-xs text-slate-500">Approving generates a Permanent Student ID and allocates Class &amp; Roll Number automatically.</p>
              </div>
              <div className="divide-y divide-slate-100">
                {state.admissions.map((app) => (
                  <div key={app.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular font-semibold text-slate-800">{app.applicationNo}</span>
                        <span aria-hidden="true">·</span>
                        <span>{app.applyingClass}-{app.sectionPreference}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{app.stage}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">{app.studentName}</p>
                      <p className="text-xs text-slate-600">
                        Guardian: {app.fatherName} · <span className="font-mono-tabular">{app.primaryPhone}</span> · {app.preferredChannel.toUpperCase()} ({app.preferredLanguage.toUpperCase()})
                      </p>
                    </div>
                    <div className="shrink-0">
                      {app.stage === 'enrolled' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 font-mono-tabular">
                          <CheckCircle2 className="w-4 h-4" /> Enrolled: {app.enrolledStudentId}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!can('manage_admissions')}
                          onClick={() => approveAndEnrollAdmission(app.id)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                        >
                          Approve &amp; Enroll Student
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* B5: Bulk CSV Import Modal */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#1557C0]" />
                {language === 'hi' ? 'CSV / Excel से थोक छात्र आयात' : 'Bulk Student Import (CSV / TSV)'}
              </h3>
              <button
                type="button"
                aria-label="Close CSV import dialog"
                onClick={() => setCsvModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Columns: <span className="font-mono-tabular">Full Name, Class, Section, Father Name, Mother Name, Mobile, DOB, Gender, Address</span>. Families sharing a mobile number link automatically.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-[#1557C0] bg-[#EEF5FF] hover:bg-[#DCEBFF] rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload .CSV File
                <input type="file" accept=".csv,.tsv,.txt" onChange={handleCsvFileUpload} className="hidden" />
              </label>
              <span className="text-xs text-slate-500">or paste rows below:</span>
            </div>
            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono-tabular border border-slate-200 rounded-lg"
              aria-label="CSV rows input"
            />
            {csvResultMsg && (
              <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                <p className="font-semibold text-emerald-700">Imported {csvResultMsg.importedCount} student record(s).</p>
                {csvResultMsg.errors.length > 0 && (
                  <p className="text-red-700">Warnings: {csvResultMsg.errors.slice(0, 4).join(' | ')}</p>
                )}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleImportCsv}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E]"
              >
                Import Rows
              </button>
            </div>
          </div>
        </div>
      )}

      {/* B14: Transfer Certificate Details Editor Modal */}
      {tcModalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmTcPrint}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#1557C0]" /> Transfer Certificate Details
              </h3>
              <button
                type="button"
                aria-label="Close TC dialog"
                onClick={() => setTcModalStudent(null)}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Student: <strong>{tcModalStudent.fullName}</strong> ({tcModalStudent.studentId})
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="tc-leaving-date" className="block font-medium text-slate-700 mb-1">Date of Leaving *</label>
                <input
                  id="tc-leaving-date"
                  type="date"
                  value={tcLeavingDate}
                  onChange={(e) => setTcLeavingDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  required
                />
              </div>
              <div>
                <label htmlFor="tc-reason" className="block font-medium text-slate-700 mb-1">Reason for Leaving *</label>
                <input
                  id="tc-reason"
                  type="text"
                  value={tcReason}
                  onChange={(e) => setTcReason(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="tc-conduct" className="block font-medium text-slate-700 mb-1">Conduct &amp; Character</label>
                  <input
                    id="tc-conduct"
                    type="text"
                    value={tcConduct}
                    onChange={(e) => setTcConduct(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="tc-fee-status" className="block font-medium text-slate-700 mb-1">Fee Clearance</label>
                  <select
                    id="tc-fee-status"
                    value={tcFeeClearance}
                    onChange={(e) => setTcFeeClearance(e.target.value as 'Cleared' | 'Pending Dues Waived' | 'Dues Outstanding')}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Cleared">Cleared (No Dues)</option>
                    <option value="Dues Outstanding">Dues Outstanding</option>
                    <option value="Pending Dues Waived">Pending Dues Waived</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTcModalStudent(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E]"
              >
                <Printer className="w-3.5 h-3.5" /> Save &amp; Print TC
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
