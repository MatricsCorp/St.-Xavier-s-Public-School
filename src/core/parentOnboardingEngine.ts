import type { Student } from '../types/school';

export type OnboardingIdentifierKind = 'phone' | 'student_id' | 'invalid';

export interface ParsedOnboardingIdentifier {
  kind: OnboardingIdentifierKind;
  normalized: string;
  errorEn?: string;
  errorHi?: string;
}

export interface OnboardingMatchResult {
  matched: boolean;
  guardianId?: string;
  primaryStudent?: Student;
  siblingStudents: Student[];
  matchMethod?: 'phone' | 'student_id';
  reasonEn?: string;
  reasonHi?: string;
}

export function normalizeTenDigitPhone(raw: string | undefined): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return digits;
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return digits.slice(1);
  }
  return '';
}

export function parseOnboardingIdentifier(raw: string): ParsedOnboardingIdentifier {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      kind: 'invalid',
      normalized: '',
      errorEn: 'Enter your registered 10-digit mobile number or Student ID (e.g. SXPS-2026-001).',
      errorHi: 'अपना पंजीकृत 10 अंकों का मोबाइल नंबर या विद्यार्थी ID (जैसे SXPS-2026-001) दर्ज करें।',
    };
  }

  // Student ID format: starts with SXPS (with optional dashes)
  const compactUpper = trimmed.toUpperCase().replace(/\s+/g, '-');
  if (/^SXPS[-A-Z0-9]{3,20}$/.test(compactUpper)) {
    const normalizedId = compactUpper.startsWith('SXPS-')
      ? compactUpper
      : `SXPS-${compactUpper.slice(4).replace(/^-+/, '')}`;
    return {
      kind: 'student_id',
      normalized: normalizedId,
    };
  }

  const phoneTen = normalizeTenDigitPhone(trimmed);
  if (phoneTen) {
    return {
      kind: 'phone',
      normalized: phoneTen,
    };
  }

  return {
    kind: 'invalid',
    normalized: '',
    errorEn: 'Please enter a valid 10-digit mobile number (starting with 6–9) or Student ID (e.g. SXPS-2026-001).',
    errorHi: 'कृपया सही 10 अंकों का मोबाइल नंबर (6–9 से शुरू) या विद्यार्थी ID (जैसे SXPS-2026-001) दर्ज करें।',
  };
}

export function matchStudentsForOnboarding(
  students: Student[],
  identifierRaw: string,
  dobRaw: string
): OnboardingMatchResult {
  const parsed = parseOnboardingIdentifier(identifierRaw);
  if (parsed.kind === 'invalid') {
    return {
      matched: false,
      siblingStudents: [],
      reasonEn: parsed.errorEn,
      reasonHi: parsed.errorHi,
    };
  }

  const dob = dobRaw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return {
      matched: false,
      siblingStudents: [],
      reasonEn: 'Please enter the student’s exact Date of Birth.',
      reasonHi: 'कृपया विद्यार्थी की सही जन्मतिथि (Date of Birth) दर्ज करें।',
    };
  }

  const directMatches = students.filter((student) => {
    if (student.dob !== dob) return false;
    if (parsed.kind === 'student_id') {
      return student.studentId.trim().toUpperCase() === parsed.normalized;
    }
    const p1 = normalizeTenDigitPhone(student.primaryPhone);
    const p2 = normalizeTenDigitPhone(student.secondaryPhone);
    return p1 === parsed.normalized || p2 === parsed.normalized;
  });

  if (directMatches.length === 0) {
    return {
      matched: false,
      siblingStudents: [],
      reasonEn:
        'No student record matched that mobile number / Student ID and Date of Birth combination. Verify spelling or submit a linking request to the school office.',
      reasonHi:
        'इस मोबाइल नंबर / विद्यार्थी ID और जन्मतिथि से कोई रिकॉर्ड मेल नहीं खाया। कृपया विवरण जांचें या विद्यालय कार्यालय को लिंकिंग अनुरोध भेजें।',
    };
  }

  const primaryStudent = directMatches[0];
  const guardianId = primaryStudent.guardianId;
  const siblingStudents = students.filter(
    (s) => s.guardianId === guardianId || directMatches.some((m) => m.studentId === s.studentId)
  );

  return {
    matched: true,
    guardianId,
    primaryStudent,
    siblingStudents,
    matchMethod: parsed.kind,
  };
}

export function maskPhoneNumber(raw: string | undefined): string {
  const ten = normalizeTenDigitPhone(raw);
  if (!ten) return 'Not on file';
  return `+91 ••••••${ten.slice(-4)}`;
}

export function buildOnboardingPassSummary(params: {
  schoolName: string;
  student: Student;
  onboardingUrl: string;
  isHi: boolean;
}): string {
  const { schoolName, student, onboardingUrl, isHi } = params;
  const maskedPhone = maskPhoneNumber(student.primaryPhone);
  if (isHi) {
    return [
      `${schoolName} — अभिभावक पोर्टल प्रवेश पास`,
      `विद्यार्थी: ${student.fullName} (${student.className} ${student.section})`,
      `विद्यार्थी ID: ${student.studentId}`,
      `पंजीकृत मोबाइल: ${maskedPhone}`,
      `पोर्टल लिंक (Google से साइन इन के बाद यही ID व जन्मतिथि से बच्चे की प्रोफ़ाइल जुड़ जाएगी):`,
      onboardingUrl,
    ].join('\n');
  }
  return [
    `${schoolName} — Parent Portal Onboarding Pass`,
    `Student: ${student.fullName} (${student.className} ${student.section})`,
    `Student ID: ${student.studentId}`,
    `Registered Mobile: ${maskedPhone}`,
    `Verified Onboarding Link (sign in with Google & confirm DOB to link your child):`,
    onboardingUrl,
  ].join('\n');
}
