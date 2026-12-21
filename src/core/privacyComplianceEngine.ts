import { compareIsoDesc, formatShortDate } from './dateUtils';
import type {
  ConsentPurpose,
  ParentVerificationMethod,
  PrivacyRequestRecord,
  PrivacyRequestStatus,
  PrivacyRequestType,
  PurposeConsentRecord,
  Student,
  UserRole,
} from '../types/school';

export const CONSENT_NOTICE_VERSION = 'DPDP-2026.1';

export const CONSENT_PURPOSE_LABELS: Record<ConsentPurpose, { en: string; hi: string; descriptionEn: string; descriptionHi: string }> = {
  admissions_processing: {
    en: 'Admission Enquiry & Enrolment',
    hi: 'प्रवेश पूछताछ एवं नामांकन',
    descriptionEn: 'Using submitted student and guardian details solely for admission counselling, verification, and enrolment.',
    descriptionHi: 'प्रदत्त छात्र व अभिभावक विवरण का उपयोग केवल प्रवेश परामर्श, सत्यापन व नामांकन हेतु।',
  },
  academic_records: {
    en: 'Academic Records & CBSE Compliance',
    hi: 'शैक्षणिक रिकॉर्ड एवं CBSE अनुपालन',
    descriptionEn: 'Maintaining attendance, marks, PEN/APAAR identifiers, and statutory CBSE Registration/LOC filings.',
    descriptionHi: 'उपस्थिति, अंक, PEN/APAAR पहचान एवं CBSE पंजीकरण/LOC रिकॉर्ड रखरखाव।',
  },
  communications_whatsapp_sms: {
    en: 'WhatsApp & SMS School Updates',
    hi: 'व्हाट्सऐप एवं SMS विद्यालय सूचनाएँ',
    descriptionEn: 'Sending attendance alerts, circulars, homework digests, and fee reminders via official messaging channels.',
    descriptionHi: 'उपस्थिति अलर्ट, परिपत्र, गृहकार्य सारांश व शुल्क अनुस्मारक आधिकारिक माध्यम से भेजना।',
  },
  photo_media_website: {
    en: 'Student Photos & Media Publication',
    hi: 'छात्र फ़ोटो एवं मीडिया प्रकाशन',
    descriptionEn: 'Publishing a child’s recognizable photo, video, or name on the school website, e-magazine, or official media.',
    descriptionHi: 'विद्यालय की वेबसाइट, ई-पत्रिका या आधिकारिक मीडिया पर छात्र का फ़ोटो, वीडियो या नाम प्रकाशित करना।',
  },
  health_room_care: {
    en: 'Health Room & First-Aid Care',
    hi: 'स्वास्थ्य कक्ष एवं प्राथमिक उपचार',
    descriptionEn: 'Storing allergies, medical conditions, and checkup logs strictly for Principal and health-room personnel.',
    descriptionHi: 'एलर्जी, चिकित्सा स्थिति एवं स्वास्थ्य जाँच रिकॉर्ड केवल प्रधानाचार्य व स्वास्थ्य कक्ष हेतु।',
  },
  transport_tracking: {
    en: 'School Bus & Pickup Safety',
    hi: 'स्कूल बस एवं पिकअप सुरक्षा',
    descriptionEn: 'Using route, stop, and authorized pickup contacts solely for student commute safety.',
    descriptionHi: 'केवल छात्र आवागमन सुरक्षा हेतु बस रूट, स्टॉप व अधिकृत पिकअप संपर्क।',
  },
};

export const VERIFICATION_METHOD_LABELS: Record<ParentVerificationMethod, { en: string; hi: string }> = {
  portal_google_verified: { en: 'Verified Google Guardian Account', hi: 'सत्यापित Google अभिभावक खाता' },
  verified_phone_otp: { en: 'Registered Mobile OTP', hi: 'पंजीकृत मोबाइल OTP' },
  in_person_id: { en: 'In-Person Photo ID at School Office', hi: 'कार्यालय में प्रत्यक्ष पहचान पत्र सत्यापन' },
  signed_paper_form: { en: 'Signed Physical Consent Form', hi: 'हस्ताक्षरित लिखित सहमति प्रपत्र' },
  digilocker_aadhaar_ekyc: { en: 'DigiLocker / Optional e-KYC', hi: 'डिजिलॉकर / वैकल्पिक ई-केवाईसी' },
};

export const PRIVACY_REQUEST_TYPE_LABELS: Record<PrivacyRequestType, { en: string; hi: string }> = {
  access: { en: 'Right to Know / Access Data', hi: 'जानकारी प्राप्त करने का अधिकार (Access)' },
  correction: { en: 'Correction / Update Data', hi: 'डेटा सुधार अनुरोध (Correction)' },
  erasure: { en: 'Erasure / Deletion Request', hi: 'डेटा हटाने का अनुरोध (Erasure)' },
  consent_withdrawal: { en: 'Withdrawal of Consent', hi: 'सहमति वापस लेने का अनुरोध (Withdrawal)' },
};

export const PRIVACY_REQUEST_STATUS_ORDER: PrivacyRequestStatus[] = [
  'received',
  'verifying',
  'in_progress',
  'fulfilled',
  'rejected',
];

const ALLOWED_REQUEST_TRANSITIONS: Record<PrivacyRequestStatus, PrivacyRequestStatus[]> = {
  received: ['verifying', 'in_progress', 'rejected'],
  verifying: ['in_progress', 'fulfilled', 'rejected'],
  in_progress: ['fulfilled', 'rejected'],
  fulfilled: [],
  rejected: [],
};

export function canTransitionPrivacyRequestStatus(
  from: PrivacyRequestStatus,
  to: PrivacyRequestStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_REQUEST_TRANSITIONS[from]?.includes(to) ?? false;
}

export function computePrivacyRequestDueDate(submittedIsoDate: string, slaDays = 30): string {
  const safeIso = formatShortDate(submittedIsoDate);
  const base = /^\d{4}-\d{2}-\d{2}$/.test(safeIso)
    ? new Date(`${safeIso}T00:00:00Z`)
    : new Date();
  if (Number.isNaN(base.getTime())) return safeIso || new Date().toISOString().slice(0, 10);
  base.setUTCDate(base.getUTCDate() + slaDays);
  return base.toISOString().slice(0, 10);
}

/**
 * Strictly restricts student health profile & checkup records to Principal, Super Admin, and Health Room staff.
 */
export function isHealthRecordAuthorized(role: UserRole): boolean {
  return role === 'super_admin' || role === 'principal' || role === 'health_staff';
}

export function isClassScopedTeacherRole(role: UserRole): boolean {
  return role === 'teacher' || role === 'class_teacher';
}

export function matchesAssignedClass(
  student: Pick<Student, 'className' | 'section'>,
  assignedClasses: readonly string[] | undefined
): boolean {
  if (!assignedClasses || assignedClasses.length === 0) return false;
  const full = `${student.className}-${student.section}`.trim().toLowerCase();
  const baseClass = student.className.trim().toLowerCase();
  return assignedClasses.some((entry) => {
    const norm = entry.trim().toLowerCase();
    return norm === full || norm === baseClass;
  });
}

/**
 * Filters students according to role and removes sensitive health records for unauthorized staff.
 */
export function scopeStudentsForRole(
  students: Student[],
  role: UserRole,
  options?: {
    assignedClasses?: readonly string[];
    guardianId?: string;
    guardianUid?: string;
    linkedStudentIds?: readonly string[];
  }
): Student[] {
  const allowHealth = isHealthRecordAuthorized(role);

  let visible = students;
  if (isClassScopedTeacherRole(role)) {
    visible = students.filter((s) => matchesAssignedClass(s, options?.assignedClasses));
  } else if (role === 'guardian' || role === 'student') {
    visible = students.filter((s) => {
      if (options?.guardianUid && s.guardianUid === options.guardianUid) return true;
      if (options?.linkedStudentIds?.includes(s.studentId)) return true;
      if (options?.guardianId && s.guardianId === options.guardianId) return true;
      return false;
    });
  }

  if (allowHealth) return visible;
  return visible.map((s) => {
    if (s.healthProfile === undefined && s.healthCheckups === undefined) return s;
    const { healthProfile: _hp, healthCheckups: _hc, ...rest } = s;
    return rest;
  });
}

export function validatePurposeConsentInput(input: {
  studentId: string;
  guardianName: string;
  purpose: ConsentPurpose;
  verificationMethod: ParentVerificationMethod;
  verifiedBy: string;
}): { ok: boolean; error?: string } {
  if (!input.studentId.trim()) return { ok: false, error: 'Select a valid student record.' };
  if (input.guardianName.trim().length < 2) return { ok: false, error: 'Parent/guardian name is required.' };
  if (!CONSENT_PURPOSE_LABELS[input.purpose]) return { ok: false, error: 'Select a valid consent purpose.' };
  if (!VERIFICATION_METHOD_LABELS[input.verificationMethod]) {
    return { ok: false, error: 'Select how the parent/guardian identity was verified.' };
  }
  if (input.verifiedBy.trim().length < 2) return { ok: false, error: 'Verifier name/ID is required.' };
  return { ok: true };
}

export function getLatestConsentForPurpose(
  records: PurposeConsentRecord[],
  studentId: string,
  purpose: ConsentPurpose
): PurposeConsentRecord | undefined {
  return records
    .filter((r) => r.studentId === studentId && r.purpose === purpose)
    .sort((a, b) => compareIsoDesc(a.updatedAt, b.updatedAt))[0];
}

export function hasVerifiablePhotoConsent(records: PurposeConsentRecord[], studentId: string): boolean {
  const latest = getLatestConsentForPurpose(records, studentId, 'photo_media_website');
  return Boolean(latest && latest.status === 'granted' && latest.verificationMethod);
}

export function validatePrivacyRequestInput(input: {
  requesterName: string;
  requesterPhone: string;
  requestType: PrivacyRequestType;
  description: string;
}): { ok: boolean; error?: string } {
  if (input.requesterName.trim().length < 2) return { ok: false, error: 'Parent/guardian name is required.' };
  if (input.requesterPhone.replace(/\D/g, '').length < 10) {
    return { ok: false, error: 'Enter a valid 10-digit contact number.' };
  }
  if (!PRIVACY_REQUEST_TYPE_LABELS[input.requestType]) return { ok: false, error: 'Choose a valid request type.' };
  if (input.description.trim().length < 10) {
    return { ok: false, error: 'Please describe the request in at least 10 characters.' };
  }
  return { ok: true };
}

export function isPrivacyRequestOverdue(req: PrivacyRequestRecord, todayIso: string): boolean {
  if (req.status === 'fulfilled' || req.status === 'rejected') return false;
  return formatShortDate(req.dueDate) < formatShortDate(todayIso);
}
