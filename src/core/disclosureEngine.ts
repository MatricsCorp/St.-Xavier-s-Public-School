import { compareIsoAsc } from './dateUtils';
import type {
  BoardResultYearRecord,
  CommitteeMember,
  ExamResult,
  FeeStructure,
  GrievanceOfficerConfig,
  SchoolConfig,
  SchoolEvent,
  StaffMember,
  Student,
} from '../types/school';

export interface DisclosureClassEnrolmentRow {
  className: string;
  count: number;
}

export interface DisclosureTeacherSummary {
  totalActiveStaff: number;
  teachingStaffCount: number;
  pgtCount: number;
  tgtCount: number;
  prtAndFoundationalCount: number;
  nonTeachingAndHealthCount: number;
  teachers: {
    name: string;
    designation: string;
    department: string;
    qualification: string;
  }[];
}

export interface DisclosureFeeRow {
  className: string;
  admissionFee: number;
  tuitionAnnual: number;
  examFee: number;
  transportAnnual: number;
  installmentPlan: string;
}

export interface MandatoryPublicDisclosureData {
  generatedAt: string;
  sourceLabel: string;
  schoolName: string;
  schoolNameHi: string;
  location: string;
  locationHi: string;
  foundationName: string;
  cbseAffiliationNo: string;
  schoolCode: string;
  activeSession: string;
  principalName: string;
  email: string;
  phone: string;
  website: string;
  enrolmentByClass: DisclosureClassEnrolmentRow[];
  totalEnrolledStudents: number;
  teacherSummary: DisclosureTeacherSummary;
  feeSummary: DisclosureFeeRow[];
  academicCalendar: { date: string; titleEn: string; titleHi: string; kind: 'holiday' | 'event' }[];
  smcMembers: CommitteeMember[];
  ptaMembers: CommitteeMember[];
  boardResultsClass10: BoardResultYearRecord[];
  boardResultsClass12: BoardResultYearRecord[];
  grievanceOfficer: GrievanceOfficerConfig;
  photoConsentNoticeEn: string;
  photoConsentNoticeHi: string;
}

export const DEFAULT_GRIEVANCE_OFFICER: GrievanceOfficerConfig = {
  name: 'Principal / Designated Grievance Officer (Confirm Name)',
  designation: 'Grievance & DPDP Redressal Officer',
  email: 'grievance@stxavierskorba.com',
  phone: '+91 86020 00199',
  officeAddress: "St. Xavier's Public School, Ward No. 32, I.T.I. Rampur, Korba, Chhattisgarh 495677",
  responseTimeline: 'Acknowledgement within 48 hours; resolution within 30 days (DPDP Act, 2023).',
};

export const DEFAULT_SMC_MEMBERS: CommitteeMember[] = [
  { role: 'Chairperson (Ex-Officio)', name: 'Society Representative (Confirm Name)', affiliation: 'Korba Development Educational Society' },
  { role: 'Member Secretary', name: 'Principal', affiliation: "St. Xavier's Public School, Korba" },
  { role: 'Teacher Representative', name: 'Senior Faculty Member (Confirm Name)', affiliation: 'Academic Department' },
  { role: 'Parent Representative', name: 'Elected Parent Member (Confirm Name)', affiliation: 'Parent Body' },
  { role: 'Educationist / External Member', name: 'District Academic Nominee (Confirm Name)', affiliation: 'External Advisory' },
];

export const DEFAULT_PTA_MEMBERS: CommitteeMember[] = [
  { role: 'President (Ex-Officio)', name: 'Principal', affiliation: "St. Xavier's Public School, Korba" },
  { role: 'Vice President (Parent)', name: 'PTA Parent Vice President (Confirm Name)', affiliation: 'Parent Body' },
  { role: 'Secretary (Teacher)', name: 'Class Teacher Representative (Confirm Name)', affiliation: 'Faculty' },
  { role: 'Joint Secretary (Parent)', name: 'Parent Representative — Primary Wing (Confirm Name)', affiliation: 'Parent Body' },
  { role: 'Member (Parent)', name: 'Parent Representative — Senior Wing (Confirm Name)', affiliation: 'Parent Body' },
];

export const DEFAULT_BOARD_RESULTS_CLASS_10: BoardResultYearRecord[] = [
  { year: '2023-24', registered: 0, appeared: 0, passed: 0, passPercent: 0, verified: false, sourceNote: 'To be confirmed from official CBSE school ledger' },
  { year: '2024-25', registered: 0, appeared: 0, passed: 0, passPercent: 0, verified: false, sourceNote: 'To be confirmed from official CBSE school ledger' },
  { year: '2025-26', registered: 0, appeared: 0, passed: 0, passPercent: 0, verified: false, sourceNote: 'Auto-updates from published OS results or official CBSE record' },
];

export const DEFAULT_BOARD_RESULTS_CLASS_12: BoardResultYearRecord[] = [
  { year: '2023-24', registered: 0, appeared: 0, passed: 0, passPercent: 0, verified: false, sourceNote: 'To be confirmed from official CBSE school ledger' },
  { year: '2024-25', registered: 0, appeared: 0, passed: 0, passPercent: 0, verified: false, sourceNote: 'To be confirmed from official CBSE school ledger' },
  { year: '2025-26', registered: 0, appeared: 0, passed: 0, passPercent: 0, verified: false, sourceNote: 'Auto-updates from published OS results or official CBSE record' },
];

export const PHOTO_CONSENT_NOTICE_EN =
  'Sample imagery on this preview is illustrative. Before publishing any real student photograph, video, or name online or in printed publicity, St. Xavier’s Public School records verifiable, purpose-specific parent/guardian consent in School OS. Parents may withdraw consent at any time via the Parent Portal or Grievance Officer.';

export const PHOTO_CONSENT_NOTICE_HI =
  'इस पूर्वावलोकन में दिखाए गए चित्र प्रदर्शनात्मक हैं। किसी भी वास्तविक छात्र की तस्वीर, वीडियो या नाम ऑनलाइन अथवा प्रचार सामग्री में प्रकाशित करने से पहले, विद्यालय अभिभावक की सत्यापित व उद्देश्य-विशेष सहमति स्कूल OS में दर्ज करता है। अभिभावक कभी भी पोर्टल या शिकायत अधिकारी के माध्यम से सहमति वापस ले सकते हैं।';

function deriveLiveBoardResult(
  examResults: ExamResult[],
  targetClass: 'Class 10' | 'Class 12',
  session: string
): BoardResultYearRecord | null {
  const published = examResults.filter(
    (r) =>
      r.status === 'published' &&
      r.className.trim().toLowerCase() === targetClass.toLowerCase() &&
      r.session === session
  );
  if (published.length === 0) return null;
  const appeared = published.length;
  const passed = published.filter((r) => r.passed).length;
  const passPercent = Math.round((passed / appeared) * 1000) / 10;
  return {
    year: session,
    registered: appeared,
    appeared,
    passed,
    passPercent,
    verified: true,
    sourceNote: 'Live from published School OS exam records',
  };
}

function mergeThreeYearResults(
  configured: BoardResultYearRecord[] | undefined,
  defaults: BoardResultYearRecord[],
  liveCurrent: BoardResultYearRecord | null
): BoardResultYearRecord[] {
  const base = (configured && configured.length > 0 ? configured : defaults).map((r) => ({ ...r }));
  if (liveCurrent) {
    const existingIdx = base.findIndex((r) => r.year === liveCurrent.year);
    if (existingIdx >= 0) {
      base[existingIdx] = liveCurrent;
    } else {
      base.push(liveCurrent);
    }
  }
  return base.sort((a, b) => a.year.localeCompare(b.year)).slice(-3);
}

/**
 * Generates the live CBSE Mandatory Public Disclosure snapshot directly from School OS records.
 */
export function buildMandatoryDisclosureData(params: {
  config: SchoolConfig;
  students: Student[];
  staff: StaffMember[];
  feeStructures: FeeStructure[];
  examResults: ExamResult[];
  generatedAtIso?: string;
}): MandatoryPublicDisclosureData {
  const { config, students, staff, feeStructures, examResults } = params;
  const activeStatuses = new Set<Student['status']>(['active', 'admitted', 'promoted']);

  const classCounts = new Map<string, number>();
  for (const cls of config.classes) {
    classCounts.set(cls, 0);
  }
  let totalEnrolledStudents = 0;
  for (const s of students) {
    if (!activeStatuses.has(s.status)) continue;
    totalEnrolledStudents += 1;
    classCounts.set(s.className, (classCounts.get(s.className) ?? 0) + 1);
  }
  const enrolmentByClass: DisclosureClassEnrolmentRow[] = Array.from(classCounts.entries()).map(
    ([className, count]) => ({ className, count })
  );

  const activeStaff = staff.filter((m) => m.status !== 'resigned');
  const teachingMembers = activeStaff.filter(
    (m) => m.role === 'teacher' || m.role === 'class_teacher' || m.role === 'principal'
  );
  let pgtCount = 0;
  let tgtCount = 0;
  let prtAndFoundationalCount = 0;
  for (const t of teachingMembers) {
    const des = `${t.designation} ${t.department}`.toLowerCase();
    if (des.includes('pgt') || des.includes('senior') || des.includes('principal')) pgtCount += 1;
    else if (des.includes('tgt') || des.includes('middle') || des.includes('high')) tgtCount += 1;
    else prtAndFoundationalCount += 1;
  }

  const teacherSummary: DisclosureTeacherSummary = {
    totalActiveStaff: activeStaff.length,
    teachingStaffCount: teachingMembers.length,
    pgtCount,
    tgtCount,
    prtAndFoundationalCount,
    nonTeachingAndHealthCount: Math.max(0, activeStaff.length - teachingMembers.length),
    teachers: teachingMembers.map((m) => ({
      name: m.fullName,
      designation: m.designation,
      department: m.department,
      qualification: m.qualification,
    })),
  };

  const classOrder = new Map(config.classes.map((c, idx) => [c, idx]));
  const feeSummary: DisclosureFeeRow[] = [...feeStructures]
    .sort((a, b) => (classOrder.get(a.className) ?? 99) - (classOrder.get(b.className) ?? 99))
    .map((f) => ({
      className: f.className,
      admissionFee: f.admissionFee,
      tuitionAnnual: f.tuitionAnnual,
      examFee: f.examFee,
      transportAnnual: f.transportAnnual,
      installmentPlan: f.installmentPlan,
    }));

  const academicCalendar: MandatoryPublicDisclosureData['academicCalendar'] = [
    ...(config.holidays ?? []).map((h) => ({
      date: h.date,
      titleEn: h.nameEn,
      titleHi: h.nameHi,
      kind: 'holiday' as const,
    })),
    ...(config.events ?? []).map((ev: SchoolEvent) => ({
      date: ev.isoDate || ev.dateLabel,
      titleEn: ev.titleEn,
      titleHi: ev.titleHi,
      kind: 'event' as const,
    })),
  ].sort((a, b) => compareIsoAsc(a.date, b.date));

  const live10 = deriveLiveBoardResult(examResults, 'Class 10', config.activeSession);
  const live12 = deriveLiveBoardResult(examResults, 'Class 12', config.activeSession);

  return {
    generatedAt: params.generatedAtIso ?? new Date().toISOString(),
    sourceLabel: 'Generated live from School OS records',
    schoolName: config.schoolName,
    schoolNameHi: config.schoolNameHi,
    location: config.location,
    locationHi: config.locationHi,
    foundationName: config.foundationName,
    cbseAffiliationNo: config.cbseAffiliationNo || '3330048',
    schoolCode: config.schoolCode || '15245',
    activeSession: config.activeSession,
    principalName: config.principalName,
    email: config.email,
    phone: config.phone,
    website: config.website || 'https://www.stxavierskorba.com',
    enrolmentByClass,
    totalEnrolledStudents,
    teacherSummary,
    feeSummary,
    academicCalendar,
    smcMembers: config.smcMembers && config.smcMembers.length > 0 ? config.smcMembers : DEFAULT_SMC_MEMBERS,
    ptaMembers: config.ptaMembers && config.ptaMembers.length > 0 ? config.ptaMembers : DEFAULT_PTA_MEMBERS,
    boardResultsClass10: mergeThreeYearResults(config.boardResultsClass10, DEFAULT_BOARD_RESULTS_CLASS_10, live10),
    boardResultsClass12: mergeThreeYearResults(config.boardResultsClass12, DEFAULT_BOARD_RESULTS_CLASS_12, live12),
    grievanceOfficer: config.grievanceOfficer ?? {
      ...DEFAULT_GRIEVANCE_OFFICER,
      phone: config.phone || DEFAULT_GRIEVANCE_OFFICER.phone,
    },
    photoConsentNoticeEn: PHOTO_CONSENT_NOTICE_EN,
    photoConsentNoticeHi: PHOTO_CONSENT_NOTICE_HI,
  };
}
