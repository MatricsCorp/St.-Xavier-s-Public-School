import type { Student } from '../types/school';

export const CBSE_BOARD_CLASSES = ['Class 9', 'Class 10', 'Class 11', 'Class 12'] as const;
export type CbseBoardClass = (typeof CBSE_BOARD_CLASSES)[number];

export interface ApaarClassGroup {
  className: CbseBoardClass;
  totalEligible: number;
  withApaarCount: number;
  missingApaarStudents: Student[];
}

export interface ApaarComplianceReport {
  groups: ApaarClassGroup[];
  totalEligible: number;
  totalWithApaar: number;
  totalMissing: number;
  completionPercent: number;
}

const ACTIVE_STUDENT_STATUSES = new Set<Student['status']>(['admitted', 'active', 'promoted']);

function normalizeBoardClass(className: string): CbseBoardClass | null {
  const cleaned = className.trim().toLowerCase().replace(/\s+/g, ' ');
  if (cleaned === 'class 9' || cleaned === 'ix' || cleaned === 'class ix' || cleaned === '9') return 'Class 9';
  if (cleaned === 'class 10' || cleaned === 'x' || cleaned === 'class x' || cleaned === '10') return 'Class 10';
  if (cleaned === 'class 11' || cleaned === 'xi' || cleaned === 'class xi' || cleaned === '11') return 'Class 11';
  if (cleaned === 'class 12' || cleaned === 'xii' || cleaned === 'class xii' || cleaned === '12') return 'Class 12';
  return null;
}

export function isValidApaarId(value: string | undefined | null): boolean {
  if (!value) return false;
  const digits = value.replace(/[\s-]/g, '');
  // APAAR / ABC ID is a 12-digit numeric identifier
  return /^\d{12}$/.test(digits);
}

/**
 * Computes a class-wise compliance report for Class 9–12 students missing a valid APAAR ID.
 * Required for CBSE registration (Class 9/11) and List of Candidates / LOC (Class 10/12) from 2026-27.
 */
export function buildClassWiseMissingApaarReport(students: Student[]): ApaarComplianceReport {
  const buckets = new Map<CbseBoardClass, { eligible: Student[]; missing: Student[] }>();
  for (const cls of CBSE_BOARD_CLASSES) {
    buckets.set(cls, { eligible: [], missing: [] });
  }

  for (const student of students) {
    if (!ACTIVE_STUDENT_STATUSES.has(student.status)) continue;
    const boardClass = normalizeBoardClass(student.className);
    if (!boardClass) continue;
    const bucket = buckets.get(boardClass)!;
    bucket.eligible.push(student);
    if (!isValidApaarId(student.apaarId)) {
      bucket.missing.push(student);
    }
  }

  let totalEligible = 0;
  let totalMissing = 0;

  const groups: ApaarClassGroup[] = CBSE_BOARD_CLASSES.map((className) => {
    const bucket = buckets.get(className)!;
    bucket.missing.sort((a, b) => {
      const secCmp = a.section.localeCompare(b.section);
      if (secCmp !== 0) return secCmp;
      return a.rollNumber - b.rollNumber || a.fullName.localeCompare(b.fullName);
    });
    const eligibleCount = bucket.eligible.length;
    const missingCount = bucket.missing.length;
    totalEligible += eligibleCount;
    totalMissing += missingCount;
    return {
      className,
      totalEligible: eligibleCount,
      withApaarCount: eligibleCount - missingCount,
      missingApaarStudents: bucket.missing,
    };
  });

  const totalWithApaar = totalEligible - totalMissing;
  const completionPercent = totalEligible === 0 ? 100 : Math.round((totalWithApaar / totalEligible) * 100);

  return {
    groups,
    totalEligible,
    totalWithApaar,
    totalMissing,
    completionPercent,
  };
}

/**
 * Escapes CSV cell values and neutralizes spreadsheet formula injection (CWE-1236).
 */
export function escapeCsvCell(raw: unknown): string {
  const str = String(raw ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export interface CbseLocExportOptions {
  schoolCode?: string;
  cbseAffiliationNo?: string;
  session: string;
  filterClasses?: CbseBoardClass[];
  includeOnlyMissingApaar?: boolean;
}

export const CBSE_LOC_HEADERS: readonly string[] = [
  'S.No.',
  'Academic Session',
  'Affiliation No',
  'School Code',
  'Submission Type',
  'Class',
  'Section',
  'Roll No',
  'Admission No',
  'Student ID',
  'Candidate Name',
  'Date of Birth (DD-MM-YYYY)',
  'Gender',
  'Mother Name',
  'Father / Guardian Name',
  'PEN (UDISE+)',
  'APAAR ID (12-Digit)',
  'Medium',
  'Subjects',
  'APAAR Status',
];

function formatDobForCbse(isoDob: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDob.trim());
  if (!m) return isoDob;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/**
 * Builds a CSV payload aligned to CBSE Class 9/11 Registration and Class 10/12 LOC formats.
 */
export function generateCbseLocRegistrationCsv(
  students: Student[],
  options: CbseLocExportOptions
): { csv: string; rowCount: number; missingApaarCount: number } {
  const allowedClasses = new Set<CbseBoardClass>(options.filterClasses ?? CBSE_BOARD_CLASSES);

  const rows = students
    .filter((s) => {
      if (!ACTIVE_STUDENT_STATUSES.has(s.status)) return false;
      const cls = normalizeBoardClass(s.className);
      if (!cls || !allowedClasses.has(cls)) return false;
      if (options.includeOnlyMissingApaar && isValidApaarId(s.apaarId)) return false;
      return true;
    })
    .sort((a, b) => {
      const ca = normalizeBoardClass(a.className) ?? a.className;
      const cb = normalizeBoardClass(b.className) ?? b.className;
      const classCmp = CBSE_BOARD_CLASSES.indexOf(ca as CbseBoardClass) - CBSE_BOARD_CLASSES.indexOf(cb as CbseBoardClass);
      if (classCmp !== 0) return classCmp;
      const secCmp = a.section.localeCompare(b.section);
      if (secCmp !== 0) return secCmp;
      return a.rollNumber - b.rollNumber || a.fullName.localeCompare(b.fullName);
    });

  let missingApaarCount = 0;
  const lines: string[] = [CBSE_LOC_HEADERS.map(escapeCsvCell).join(',')];

  rows.forEach((s, index) => {
    const boardClass = normalizeBoardClass(s.className) ?? s.className;
    const validApaar = isValidApaarId(s.apaarId);
    if (!validApaar) missingApaarCount += 1;
    const submissionType = boardClass === 'Class 10' || boardClass === 'Class 12' ? 'LOC' : 'Registration';
    const subjectsList = (s.subjects ?? []).join('; ');

    lines.push(
      [
        index + 1,
        options.session,
        options.cbseAffiliationNo || '3330048',
        options.schoolCode || '15245',
        submissionType,
        boardClass,
        s.section,
        s.rollNumber,
        s.admissionNo,
        s.studentId,
        s.fullName.toUpperCase(),
        formatDobForCbse(s.dob),
        s.gender,
        s.motherName.toUpperCase(),
        s.fatherName.toUpperCase(),
        s.penId || '',
        s.apaarId ? s.apaarId.replace(/[\s-]/g, '') : '',
        s.medium || 'English',
        subjectsList,
        validApaar ? 'READY' : 'MISSING_APAAR',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  return {
    csv: `\uFEFF${lines.join('\r\n')}`,
    rowCount: rows.length,
    missingApaarCount,
  };
}
