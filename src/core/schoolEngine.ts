import type {
  AttendanceRecord,
  ExamResult,
  FeeStructure,
  FeeTransaction,
  GradingRule,
  GuardianChannel,
  Language,
  NotificationJob,
  Permission,
  SchoolConfig,
  SchoolState,
  Student,
  SubjectMark,
  TimetableSlot,
  UserRole,
} from '../types/school';
import { getTodayIST, inferAcademicSessionFromDate } from './dateUtils';

export type SeniorSecondaryStream =
  | 'Science (Maths)'
  | 'Science (Biology)'
  | 'Commerce'
  | 'Humanities';

export const SENIOR_SECONDARY_STREAM_LIST: SeniorSecondaryStream[] = [
  'Science (Maths)',
  'Science (Biology)',
  'Commerce',
  'Humanities',
];

export const SENIOR_SECONDARY_STREAMS: Record<SeniorSecondaryStream, string[]> = {
  'Science (Maths)': ['English Core', 'Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'Physical Education'],
  'Science (Biology)': ['English Core', 'Physics', 'Chemistry', 'Biology', 'Psychology', 'Physical Education'],
  Commerce: ['English Core', 'Accountancy', 'Business Studies', 'Economics', 'Entrepreneurship', 'Applied Mathematics'],
  Humanities: ['English Core', 'History', 'Political Science', 'Legal Studies', 'Psychology', 'Economics', 'Kathak / Painting'],
};

const SENIOR_SECONDARY_ALL_SUBJECTS = Array.from(
  new Set(Object.values(SENIOR_SECONDARY_STREAMS).flat())
);

export const DEFAULT_CLASS_SUBJECTS: Record<string, string[]> = {
  Nursery: ['Hindi Rhymes', 'English Phonics', 'Number Work', 'Drawing & Activity'],
  LKG: ['Hindi', 'English', 'Number Work', 'Drawing & Oral'],
  UKG: ['Hindi', 'English', 'Mathematics', 'Environmental Awareness'],
  'Class 1': ['Hindi', 'English', 'Mathematics', 'Environmental Studies'],
  'Class 2': ['Hindi', 'English', 'Mathematics', 'Environmental Studies'],
  'Class 3': ['Hindi', 'English', 'Mathematics', 'Environmental Studies', 'Computer Awareness'],
  'Class 4': ['Hindi', 'English', 'Mathematics', 'Environmental Studies', 'Computer Awareness'],
  'Class 5': ['Hindi', 'English', 'Mathematics', 'Environmental Studies', 'Computer Awareness'],
  'Class 6': ['Hindi', 'English', 'Mathematics', 'Science', 'Social Science', 'Sanskrit', 'Computer Science'],
  'Class 7': ['Hindi', 'English', 'Mathematics', 'Science', 'Social Science', 'Sanskrit', 'Computer Science'],
  'Class 8': ['Hindi', 'English', 'Mathematics', 'Science', 'Social Science', 'Sanskrit', 'Computer Science'],
  'Class 9': ['English Core', 'Hindi Course A/B', 'Mathematics', 'Science', 'Social Science', 'Computer Applications'],
  'Class 10': ['English Core', 'Hindi Course A/B', 'Mathematics', 'Science', 'Social Science', 'Computer Applications'],
  'Class 11': [...SENIOR_SECONDARY_ALL_SUBJECTS],
  'Class 12': [...SENIOR_SECONDARY_ALL_SUBJECTS],
};

export function isSeniorSecondaryClass(className: string): boolean {
  return className === 'Class 11' || className === 'Class 12';
}

export function getSubjectsForClass(
  className: string,
  config?: Pick<SchoolConfig, 'classSubjects'>,
  stream?: SeniorSecondaryStream
): string[] {
  if (isSeniorSecondaryClass(className) && stream) {
    return SENIOR_SECONDARY_STREAMS[stream];
  }
  const configured = config?.classSubjects?.[className];
  if (configured && configured.length > 0) return configured;
  return DEFAULT_CLASS_SUBJECTS[className] ?? ['Hindi', 'English', 'Mathematics', 'Environmental Studies'];
}

export const ALL_PERMISSIONS: Permission[] = [
  'view_dashboard',
  'manage_settings',
  'manage_roles',
  'view_students',
  'manage_admissions',
  'promote_students',
  'mark_attendance',
  'correct_attendance',
  'manage_academics',
  'collect_fees',
  'reverse_fees',
  'manage_expenses',
  'enter_marks',
  'approve_results',
  'manage_notices',
  'manage_communications',
  'view_parent_portal',
  'manage_staff_hr',
  'manage_library',
  'manage_transport',
  'manage_inventory',
  'manage_visitors',
  'manage_foundation',
  'use_ai_assistant',
  'view_audit_logs',
  'view_health_records',
  'edit_health_records',
  'manage_privacy_compliance',
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [...ALL_PERMISSIONS],
  principal: [
    'view_dashboard',
    'manage_settings',
    'view_students',
    'manage_admissions',
    'promote_students',
    'mark_attendance',
    'correct_attendance',
    'manage_academics',
    'collect_fees',
    'reverse_fees',
    'manage_expenses',
    'enter_marks',
    'approve_results',
    'manage_notices',
    'manage_communications',
    'manage_staff_hr',
    'manage_inventory',
    'manage_visitors',
    'manage_foundation',
    'use_ai_assistant',
    'view_audit_logs',
    'view_health_records',
    'edit_health_records',
    'manage_privacy_compliance',
  ],
  school_admin: [
    'view_dashboard',
    'view_students',
    'manage_admissions',
    'promote_students',
    'correct_attendance',
    'manage_academics',
    'manage_notices',
    'manage_communications',
    'manage_inventory',
    'manage_visitors',
    'use_ai_assistant',
    'view_audit_logs',
    'manage_privacy_compliance',
  ],
  accountant: [
    'view_dashboard',
    'view_students',
    'collect_fees',
    'reverse_fees',
    'manage_expenses',
    'manage_communications',
    'manage_foundation',
    'use_ai_assistant',
  ],
  teacher: [
    'view_dashboard',
    'view_students',
    'mark_attendance',
    'manage_academics',
    'enter_marks',
    'manage_communications',
    'use_ai_assistant',
  ],
  class_teacher: [
    'view_dashboard',
    'view_students',
    'mark_attendance',
    'manage_academics',
    'enter_marks',
    'manage_communications',
    'use_ai_assistant',
  ],
  office_staff: [
    'view_dashboard',
    'view_students',
    'manage_admissions',
    'manage_notices',
    'manage_communications',
    'manage_visitors',
    'manage_inventory',
    'use_ai_assistant',
  ],
  health_staff: ['view_dashboard', 'view_students', 'view_health_records', 'edit_health_records'],
  librarian: ['view_dashboard', 'view_students', 'manage_library'],
  transport_manager: ['view_dashboard', 'view_students', 'manage_transport'],
  guardian: ['view_parent_portal'],
  student: ['view_parent_portal'],
};

export function hasPermission(
  role: UserRole,
  permission: Permission,
  matrix: Record<UserRole, Permission[]> = DEFAULT_ROLE_PERMISSIONS
): boolean {
  const perms = matrix[role] ?? [];
  return perms.includes(permission);
}

function randomEntropyTag(length = 3): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function generatePermanentStudentId(session: string, existingIds: string[]): string {
  const year = session.split('-')[0] || getTodayIST().slice(0, 4);
  const prefix = `SXPS-${year}-`;
  let maxSeq = 0;
  for (const id of existingIds) {
    if (id.startsWith(prefix)) {
      const n = Number.parseInt(id.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  }
  let candidate = `${prefix}${String(maxSeq + 1).padStart(4, '0')}-${randomEntropyTag(3)}`;
  const existingSet = new Set(existingIds);
  while (existingSet.has(candidate)) {
    candidate = `${prefix}${String(maxSeq + 1).padStart(4, '0')}-${randomEntropyTag(4)}`;
  }
  return candidate;
}

export function generateReceiptNumber(session: string, existingReceipts: string[], prefixCode = 'RCP'): string {
  const year = session.split('-')[0] || getTodayIST().slice(0, 4);
  const prefix = `${prefixCode}-${year}-`;
  let maxSeq = 0;
  for (const r of existingReceipts) {
    if (r.startsWith(prefix)) {
      const n = Number.parseInt(r.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  }
  let candidate = `${prefix}${String(maxSeq + 1).padStart(4, '0')}-${randomEntropyTag(3)}`;
  const existingSet = new Set(existingReceipts);
  while (existingSet.has(candidate)) {
    candidate = `${prefix}${String(maxSeq + 1).padStart(4, '0')}-${randomEntropyTag(4)}`;
  }
  return candidate;
}

export function generateUniqueDocCode(prefixCode: string, existingIds: string[] = []): string {
  const year = getTodayIST().slice(0, 4);
  const base = `${prefixCode}-${year}-`;
  let maxSeq = 0;
  for (const id of existingIds) {
    if (id.startsWith(base)) {
      const n = Number.parseInt(id.slice(base.length), 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  }
  let candidate = `${base}${String(maxSeq + 1).padStart(3, '0')}-${randomEntropyTag(3)}`;
  const existingSet = new Set(existingIds);
  while (existingSet.has(candidate)) {
    candidate = `${base}${String(maxSeq + 1).padStart(3, '0')}-${randomEntropyTag(4)}`;
  }
  return candidate;
}

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export function findGuardianByPhone(
  students: Student[],
  phoneInput: string
): { guardianId: string; guardianUid?: string; matchedStudentName: string } | null {
  const normalized = normalizeIndianPhone(phoneInput);
  if (normalized.length < 10) return null;
  const matched = students.find((s) => normalizeIndianPhone(s.primaryPhone) === normalized);
  if (!matched) return null;
  return {
    guardianId: matched.guardianId,
    guardianUid: matched.guardianUid,
    matchedStudentName: matched.fullName,
  };
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseStudentsCsv(
  rawText: string,
  session: string,
  existingStudents: Student[],
  config?: Pick<SchoolConfig, 'classSubjects'>
): { imported: Student[]; errors: string[] } {
  const cleaned = rawText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return { imported: [], errors: ['CSV input is empty.'] };
  }
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { imported: [], errors: ['Please include a header row and at least one student row.'] };
  }

  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const headers = parseCsvLine(lines[0], delimiter).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const colIndex = (...names: string[]) => headers.findIndex((h) => names.includes(h));

  const idxName = colIndex('fullname', 'studentname', 'name');
  const idxClass = colIndex('class', 'classname');
  const idxSection = colIndex('section', 'sec');
  const idxDob = colIndex('dob', 'dateofbirth', 'birthdate');
  const idxGender = colIndex('gender');
  const idxFather = colIndex('fathername', 'father');
  const idxMother = colIndex('mothername', 'mother');
  const idxPhone = colIndex('phone', 'primaryphone', 'mobile', 'mobileno');
  const idxAddress = colIndex('address');
  const idxRoll = colIndex('roll', 'rollno', 'rollnumber');
  const idxLang = colIndex('language', 'preferredlanguage');
  const idxWhatsapp = colIndex('whatsapp', 'whatsappavailable');

  if (idxName === -1 || idxClass === -1 || idxPhone === -1) {
    return {
      imported: [],
      errors: ['Required columns missing. Ensure headers include: FullName, Class, Phone (and recommended: DOB, Section, FatherName, MotherName, Address).'],
    };
  }

  const imported: Student[] = [];
  const errors: string[] = [];
  const allStudentsSoFar = [...existingStudents];
  const today = getTodayIST();

  for (let rowIdx = 1; rowIdx < lines.length; rowIdx += 1) {
    const cols = parseCsvLine(lines[rowIdx], delimiter);
    const fullName = cols[idxName]?.trim() || '';
    const className = cols[idxClass]?.trim() || '';
    const primaryPhone = normalizeIndianPhone(cols[idxPhone] || '');
    const dob = idxDob >= 0 ? cols[idxDob]?.trim() || '' : '';

    if (fullName.length < 2) {
      errors.push(`Row ${rowIdx + 1}: Missing or too short student name.`);
      continue;
    }
    if (!className) {
      errors.push(`Row ${rowIdx + 1} (${fullName}): Class is required.`);
      continue;
    }
    if (primaryPhone.length < 10) {
      errors.push(`Row ${rowIdx + 1} (${fullName}): Valid 10-digit mobile number is required.`);
      continue;
    }
    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      errors.push(`Row ${rowIdx + 1} (${fullName}): Valid Date of Birth (YYYY-MM-DD) is required.`);
      continue;
    }

    const section = idxSection >= 0 && cols[idxSection]?.trim() ? cols[idxSection].trim() : 'A';
    const rawGender = idxGender >= 0 ? cols[idxGender]?.trim().toLowerCase() : '';
    const gender: Student['gender'] =
      rawGender === 'male' || rawGender === 'm'
        ? 'Male'
        : rawGender === 'female' || rawGender === 'f'
          ? 'Female'
          : rawGender === 'other'
            ? 'Other'
            : 'Not Specified';

    const fatherName = (idxFather >= 0 && cols[idxFather]?.trim()) || 'Guardian';
    const motherName = (idxMother >= 0 && cols[idxMother]?.trim()) || 'Not Recorded';
    const address = (idxAddress >= 0 && cols[idxAddress]?.trim()) || 'I.T.I. Rampur, Korba, CG';
    const rollParsed = idxRoll >= 0 ? Number.parseInt(cols[idxRoll] || '', 10) : Number.NaN;
    const classStudentsCount = allStudentsSoFar.filter((s) => s.className === className && s.section === section).length;
    const rollNumber = !Number.isNaN(rollParsed) && rollParsed > 0 ? rollParsed : classStudentsCount + 1;

    const existingGuardian = findGuardianByPhone(allStudentsSoFar, primaryPhone);
    const guardianId = existingGuardian?.guardianId ?? generateUniqueDocCode('GRD', allStudentsSoFar.map((s) => s.guardianId));
    const studentId = generatePermanentStudentId(session, allStudentsSoFar.map((s) => s.studentId));
    const admissionNo = generateUniqueDocCode('ADM', allStudentsSoFar.map((s) => s.admissionNo));
    const langVal = idxLang >= 0 && cols[idxLang]?.trim().toLowerCase() === 'en' ? 'en' : 'hi';
    const waRaw = idxWhatsapp >= 0 ? cols[idxWhatsapp]?.trim().toLowerCase() : 'yes';
    const whatsappAvailable = waRaw !== 'no' && waRaw !== 'false' && waRaw !== '0';

    const newStudent: Student = {
      studentId,
      admissionNo,
      fullName,
      dob,
      gender,
      address,
      admissionDate: today,
      session,
      className,
      section,
      rollNumber,
      subjects: getSubjectsForClass(className, config),
      status: 'active',
      guardianId,
      guardianUid: existingGuardian?.guardianUid,
      fatherName,
      motherName,
      primaryGuardianName: fatherName !== 'Guardian' ? fatherName : motherName,
      relationship: 'Parent',
      primaryPhone,
      emergencyContact: primaryPhone,
      whatsappAvailable,
      smsAvailable: true,
      internetAvailable: whatsappAvailable,
      guardianTier: whatsappAvailable ? 'whatsapp_basic' : 'non_digital',
      preferredLanguage: langVal,
      preferredChannel: whatsappAvailable ? 'whatsapp' : 'sms',
      documents: {
        birthCertificate: false,
        previousRecords: false,
        transferCertificate: false,
        photographs: false,
      },
      concessionPercent: existingGuardian ? 10 : 0,
      scholarshipTag: existingGuardian ? 'Sibling Concession (Review)' : undefined,
      promotionHistory: [],
    };

    allStudentsSoFar.push(newStudent);
    imported.push(newStudent);
  }

  return { imported, errors };
}

export function makeAttendanceId(studentId: string, date: string): string {
  return `${studentId}_${date}`;
}

export function upsertAttendancePreventingDuplicates(
  existing: AttendanceRecord[],
  incoming: AttendanceRecord,
  allowCorrection: boolean
): { records: AttendanceRecord[]; status: 'created' | 'corrected' | 'duplicate_blocked' } {
  const deterministicId = makeAttendanceId(incoming.studentId, incoming.date);
  const idx = existing.findIndex((r) => r.id === deterministicId || (r.studentId === incoming.studentId && r.date === incoming.date));
  if (idx === -1) {
    return {
      records: [{ ...incoming, id: deterministicId }, ...existing],
      status: 'created',
    };
  }
  if (!allowCorrection) {
    return { records: existing, status: 'duplicate_blocked' };
  }
  const updated = [...existing];
  updated[idx] = {
    ...existing[idx],
    status: incoming.status,
    remarks: incoming.remarks,
    correctedBy: incoming.markedBy,
    correctedAt: incoming.markedAt,
    synced: incoming.synced,
  };
  return { records: updated, status: 'corrected' };
}

export function calculateAttendancePercentage(
  records: AttendanceRecord[],
  studentId: string
): { totalDays: number; presentDays: number; absentDays: number; percentage: number } {
  const studentRecs = records.filter((r) => r.studentId === studentId);
  if (studentRecs.length === 0) {
    return { totalDays: 0, presentDays: 0, absentDays: 0, percentage: 100 };
  }
  let presentWeight = 0;
  let absentDays = 0;
  for (const r of studentRecs) {
    if (r.status === 'present' || r.status === 'late') presentWeight += 1;
    else if (r.status === 'half_day') presentWeight += 0.5;
    else if (r.status === 'absent') absentDays += 1;
  }
  return {
    totalDays: studentRecs.length,
    presentDays: Math.round(presentWeight * 10) / 10,
    absentDays,
    percentage: Math.round((presentWeight / studentRecs.length) * 1000) / 10,
  };
}

export function calculateStudentFeeSummary(
  student: Student,
  feeStructures: FeeStructure[],
  transactions: FeeTransaction[]
): {
  grossAnnualFee: number;
  concessionAmount: number;
  currentSessionNetPayable: number;
  previousSessionsArrears: number;
  netPayable: number;
  currentSessionPaid: number;
  totalPaid: number;
  totalReversed: number;
  outstandingBalance: number;
} {
  const findStructure = (className: string, session: string) =>
    feeStructures.find((f) => f.className === className && f.session === session) ??
    feeStructures.find((f) => f.className === className);

  const computeNetForClassSession = (className: string, session: string) => {
    const st = findStructure(className, session);
    const base = st ? st.tuitionAnnual + st.examFee : 0;
    const transport = st && student.transportRouteId ? st.transportAnnual : 0;
    const gross = base + transport;
    const concession = Math.round((gross * Math.min(Math.max(student.concessionPercent, 0), 100)) / 100);
    return {
      gross,
      concession,
      net: Math.max(0, gross - concession),
    };
  };

  const currentFee = computeNetForClassSession(student.className, student.session);
  const studentTxs = transactions.filter((t) => t.studentId === student.studentId);

  const txSessionOf = (tx: FeeTransaction) => tx.session || inferAcademicSessionFromDate(tx.date);

  let currentSessionPaid = 0;
  let currentSessionReversed = 0;
  let priorSessionsPaid = 0;
  let priorSessionsReversed = 0;

  for (const tx of studentTxs) {
    const txSession = txSessionOf(tx);
    const isPrior = txSession !== student.session;
    if (tx.entryType === 'payment' || tx.entryType === 'waiver') {
      if (isPrior) priorSessionsPaid += tx.amount;
      else currentSessionPaid += tx.amount;
    } else if (tx.entryType === 'reversal' || tx.entryType === 'adjustment') {
      if (isPrior) {
        priorSessionsPaid += tx.amount;
        if (tx.amount < 0) priorSessionsReversed += Math.abs(tx.amount);
      } else {
        currentSessionPaid += tx.amount;
        if (tx.amount < 0) currentSessionReversed += Math.abs(tx.amount);
      }
    }
  }

  // Carry forward unpaid balances from prior academic sessions recorded in promotionHistory
  let previousSessionsExpectedNet = 0;
  const seenPriorSessions = new Set<string>();
  for (const promo of student.promotionHistory ?? []) {
    if (promo.fromSession && promo.fromSession !== student.session && !seenPriorSessions.has(promo.fromSession)) {
      seenPriorSessions.add(promo.fromSession);
      const fromClass = promo.fromClass.split('-')[0].trim() || student.className;
      previousSessionsExpectedNet += computeNetForClassSession(fromClass, promo.fromSession).net;
    }
  }

  const previousSessionsArrears = Math.max(0, previousSessionsExpectedNet - Math.max(0, priorSessionsPaid));
  const netPayable = currentFee.net + previousSessionsArrears;
  const currentPaidSafe = Math.max(0, currentSessionPaid);
  const outstandingBalance = Math.max(0, netPayable - currentPaidSafe);

  return {
    grossAnnualFee: currentFee.gross,
    concessionAmount: currentFee.concession,
    currentSessionNetPayable: currentFee.net,
    previousSessionsArrears,
    netPayable,
    currentSessionPaid: currentPaidSafe,
    totalPaid: currentPaidSafe,
    totalReversed: currentSessionReversed + priorSessionsReversed,
    outstandingBalance,
  };
}

export function createImmutableReversal(
  originalTx: FeeTransaction,
  reason: string,
  actorName: string,
  session: string,
  existingReceipts: string[]
): FeeTransaction {
  if (originalTx.entryType !== 'payment') {
    throw new Error('Only confirmed payment receipts can be reversed.');
  }
  const receiptNumber = generateReceiptNumber(session, existingReceipts, 'REV');
  return {
    id: receiptNumber,
    receiptNumber,
    studentId: originalTx.studentId,
    guardianId: originalTx.guardianId,
    session: originalTx.session || session,
    entryType: 'reversal',
    amount: -Math.abs(originalTx.amount),
    paymentMode: 'adjustment',
    feeHead: `Reversal of ${originalTx.receiptNumber} (${originalTx.feeHead})`,
    date: getTodayIST(),
    receivedBy: actorName,
    notes: reason.trim() || 'Authorized reversal entry',
    reversedReceiptNumber: originalTx.receiptNumber,
  };
}

export function evaluateExamMarks(
  marks: SubjectMark[],
  gradingRules: GradingRule[]
): {
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
  passed: boolean;
} {
  if (marks.length === 0) {
    return { totalObtained: 0, totalMax: 0, percentage: 0, grade: 'N/A', passed: false };
  }
  let totalObtained = 0;
  let totalMax = 0;
  let passed = true;

  for (const m of marks) {
    const score = (m.obtainedMarks || 0) + (m.internalMarks || 0);
    totalObtained += score;
    totalMax += m.maxMarks;
    if (score < m.passingMarks) {
      passed = false;
    }
  }

  const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;
  const sortedRules = [...gradingRules].sort((a, b) => b.minPercentage - a.minPercentage);
  const matched = sortedRules.find((r) => percentage >= r.minPercentage) ?? sortedRules[sortedRules.length - 1];
  const grade = passed ? (matched?.grade ?? 'E') : 'E';

  return { totalObtained, totalMax, percentage, grade, passed };
}

export function detectTimetableConflicts(slots: TimetableSlot[]): string[] {
  const conflicts: string[] = [];
  const teacherMap = new Map<string, TimetableSlot>();
  const classMap = new Map<string, TimetableSlot>();

  for (const s of slots) {
    const teacherKey = `${s.day}|${s.period}|${s.teacherName.toLowerCase()}`;
    const classKey = `${s.day}|${s.period}|${s.className}-${s.section}`;
    const prevTeacher = teacherMap.get(teacherKey);
    if (prevTeacher) {
      conflicts.push(
        `Teacher conflict: ${s.teacherName} is scheduled on ${s.day} Period ${s.period} for both ${prevTeacher.className}-${prevTeacher.section} and ${s.className}-${s.section}.`
      );
    } else {
      teacherMap.set(teacherKey, s);
    }

    const prevClass = classMap.get(classKey);
    if (prevClass) {
      conflicts.push(
        `Class conflict: ${s.className}-${s.section} has overlapping subjects (${prevClass.subject} & ${s.subject}) on ${s.day} Period ${s.period}.`
      );
    } else {
      classMap.set(classKey, s);
    }
  }
  return conflicts;
}

export function resolveGuardianChannel(student: Student): GuardianChannel {
  if (student.preferredChannel === 'whatsapp' && student.whatsappAvailable) return 'whatsapp';
  if (student.preferredChannel === 'app' && student.internetAvailable) return 'app';
  if (student.preferredChannel === 'sms' && student.smsAvailable) return 'sms';
  if (student.preferredChannel === 'call') return 'call';
  if (student.preferredChannel === 'print') return 'print';
  if (student.whatsappAvailable) return 'whatsapp';
  if (student.smsAvailable) return 'sms';
  return 'call';
}

export function createAutomatedNotification(
  existingJobs: NotificationJob[],
  params: {
    eventType: NotificationJob['eventType'];
    student: Student;
    idempotencyKey: string;
    messageHi: string;
    messageEn: string;
  }
): { job: NotificationJob | null; duplicatePrevented: boolean } {
  if (existingJobs.some((j) => j.idempotencyKey === params.idempotencyKey)) {
    return { job: null, duplicatePrevented: true };
  }
  const channel = resolveGuardianChannel(params.student);
  const lang: Language = params.student.preferredLanguage;
  const message = lang === 'hi' ? params.messageHi : params.messageEn;

  const job: NotificationJob = {
    id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    idempotencyKey: params.idempotencyKey,
    eventType: params.eventType,
    studentId: params.student.studentId,
    studentName: params.student.fullName,
    guardianName: params.student.primaryGuardianName,
    guardianPhone: params.student.primaryPhone,
    channel: channel === 'app' ? 'in_app' : channel,
    language: lang,
    message,
    deliveryStatus: channel === 'call' ? 'manual_followup' : 'queued',
    providerMode: channel === 'call' || channel === 'print' || channel === 'app' ? 'local' : 'test_mode',
    createdAt: new Date().toISOString(),
    retryCount: 0,
  };
  return { job, duplicatePrevented: false };
}

export function promoteStudentPreservingIdentity(
  student: Student,
  nextSession: string,
  nextClass: string,
  nextSection: string,
  approvedBy: string
): Student {
  return {
    ...student,
    // Permanent Student ID is strictly preserved across sessions
    studentId: student.studentId,
    session: nextSession,
    className: nextClass,
    section: nextSection,
    subjects: getSubjectsForClass(nextClass),
    status: 'active',
    promotionHistory: [
      ...student.promotionHistory,
      {
        fromSession: student.session,
        toSession: nextSession,
        fromClass: `${student.className}-${student.section}`,
        toClass: `${nextClass}-${nextSection}`,
        promotedAt: getTodayIST(),
        approvedBy,
      },
    ],
  };
}

export function getGuardianScopedPortfolio(guardianId: string, state: SchoolState) {
  const children = state.students.filter((s) => s.guardianId === guardianId);
  const childIds = new Set(children.map((c) => c.studentId));
  const childClasses = new Set(children.map((c) => c.className));

  return {
    children,
    attendance: state.attendance.filter((a) => childIds.has(a.studentId)),
    feeTransactions: state.feeTransactions.filter((t) => childIds.has(t.studentId)),
    // Guardians only see PUBLISHED exam results
    examResults: state.examResults.filter((r) => childIds.has(r.studentId) && r.status === 'published'),
    homework: state.homework.filter((h) => childClasses.has(h.className)),
    notices: state.notices.filter(
      (n) => n.audience === 'all' || n.audience === 'guardians' || (n.audience === 'class' && n.targetClass && childClasses.has(n.targetClass))
    ),
    leaveRequests: state.leaveRequests.filter((l) => l.applicantType === 'student' && childIds.has(l.applicantId)),
  };
}

export function summarizeSchoolMetrics(state: SchoolState, todayDate: string) {
  const activeStudents = state.students.filter((s) => s.status === 'active' || s.status === 'admitted');
  const todayAttendance = state.attendance.filter((a) => a.date === todayDate);
  const presentToday = todayAttendance.filter((a) => a.status === 'present' || a.status === 'late').length;
  const absentToday = todayAttendance.filter((a) => a.status === 'absent').length;

  let totalFeesCollected = 0;
  let totalOutstandingFees = 0;
  const collectionByMode: Record<string, number> = { cash: 0, upi: 0, bank_transfer: 0, online: 0 };

  for (const tx of state.feeTransactions) {
    if (tx.entryType === 'payment' || tx.entryType === 'reversal' || tx.entryType === 'adjustment') {
      totalFeesCollected += tx.amount;
      if (tx.paymentMode in collectionByMode && tx.entryType === 'payment') {
        collectionByMode[tx.paymentMode] += tx.amount;
      }
    }
  }

  for (const s of activeStudents) {
    totalOutstandingFees += calculateStudentFeeSummary(s, state.feeStructures, state.feeTransactions).outstandingBalance;
  }

  const totalExpenses = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  const foundationDonations = state.foundationRecords
    .filter((f) => f.recordType === 'donation')
    .reduce((sum, f) => sum + f.amount, 0);
  const foundationDisbursed = state.foundationRecords
    .filter((f) => f.recordType !== 'donation')
    .reduce((sum, f) => sum + f.amount, 0);

  const lowAttendanceStudents = activeStudents.filter(
    (s) => calculateAttendancePercentage(state.attendance, s.studentId).percentage < 75
  );

  return {
    totalEnrolled: activeStudents.length,
    presentToday,
    absentToday,
    attendanceMarkedToday: todayAttendance.length,
    lowAttendanceCount: lowAttendanceStudents.length,
    lowAttendanceStudents: lowAttendanceStudents.map((s) => ({ studentId: s.studentId, fullName: s.fullName, className: s.className })),
    totalFeesCollected,
    totalOutstandingFees,
    collectionByMode,
    totalExpenses,
    schoolNetCashPosition: totalFeesCollected - totalExpenses,
    pendingAdmissions: state.admissions.filter((a) => a.stage !== 'enrolled').length,
    pendingLeaves: state.leaveRequests.filter((l) => l.status === 'pending').length,
    failedOrFollowupNotifications: state.notifications.filter(
      (n) => n.deliveryStatus === 'failed' || n.deliveryStatus === 'retry_required' || n.deliveryStatus === 'manual_followup'
    ).length,
    staffTotal: state.staff.length,
    staffPresent: state.staff.filter((s) => s.todayAttendance === 'present').length,
    staffUnmarked: state.staff.filter((s) => s.todayAttendance === 'unmarked').length,
    // Strictly separated Foundation totals
    foundationDonations,
    foundationDisbursed,
    foundationBalance: foundationDonations - foundationDisbursed,
  };
}

export function formatINR(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}₹${Math.abs(Math.round(amount)).toLocaleString('en-IN')}`;
}
