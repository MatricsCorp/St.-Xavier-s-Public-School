import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOnboardingPassSummary,
  maskPhoneNumber,
  matchStudentsForOnboarding,
  normalizeTenDigitPhone,
  parseOnboardingIdentifier,
} from './parentOnboardingEngine';
import type { Student } from '../types/school';

const baseStudentFields: Omit<
  Student,
  | 'studentId'
  | 'admissionNo'
  | 'fullName'
  | 'className'
  | 'section'
  | 'rollNumber'
  | 'dob'
  | 'gender'
  | 'guardianId'
  | 'fatherName'
  | 'motherName'
  | 'primaryGuardianName'
  | 'primaryPhone'
  | 'secondaryPhone'
> = {
  address: 'Korba',
  admissionDate: '2021-04-01',
  session: '2026-27',
  subjects: ['English', 'Maths'],
  status: 'active',
  relationship: 'Father',
  emergencyContact: '9826100999',
  whatsappAvailable: true,
  smsAvailable: true,
  internetAvailable: true,
  guardianTier: 'digital',
  preferredLanguage: 'en',
  preferredChannel: 'whatsapp',
  documents: {
    birthCertificate: true,
    previousRecords: true,
    transferCertificate: false,
    photographs: true,
  },
  concessionPercent: 0,
  promotionHistory: [],
};

const sampleStudents: Student[] = [
  {
    ...baseStudentFields,
    studentId: 'SXPS-2026-001',
    admissionNo: 'ADM-001',
    fullName: 'Aarav Sharma',
    className: 'Class 5',
    section: 'A',
    rollNumber: 1,
    dob: '2016-04-12',
    gender: 'Male',
    guardianId: 'GRD-001',
    fatherName: 'Rajesh Sharma',
    motherName: 'Sunita Sharma',
    primaryGuardianName: 'Rajesh Sharma',
    primaryPhone: '+91 9826100999',
    secondaryPhone: '9826100888',
  },
  {
    ...baseStudentFields,
    studentId: 'SXPS-2026-002',
    admissionNo: 'ADM-002',
    fullName: 'Diya Sharma',
    className: 'Class 2',
    section: 'B',
    rollNumber: 4,
    dob: '2019-09-02',
    gender: 'Female',
    guardianId: 'GRD-001',
    fatherName: 'Rajesh Sharma',
    motherName: 'Sunita Sharma',
    primaryGuardianName: 'Rajesh Sharma',
    primaryPhone: '9826100999',
  },
];

test('parseOnboardingIdentifier distinguishes Indian 10-digit phones and SXPS Student IDs', () => {
  assert.deepEqual(parseOnboardingIdentifier('+91 98261-00999'), {
    kind: 'phone',
    normalized: '9826100999',
  });
  assert.deepEqual(parseOnboardingIdentifier('09826100999'), {
    kind: 'phone',
    normalized: '9826100999',
  });
  assert.deepEqual(parseOnboardingIdentifier('sxps 2026 001'), {
    kind: 'student_id',
    normalized: 'SXPS-2026-001',
  });
  assert.equal(parseOnboardingIdentifier('12345').kind, 'invalid');
  assert.equal(normalizeTenDigitPhone('5123456789'), '');
});

test('matchStudentsForOnboarding links full sibling family only when identifier and DOB match', () => {
  const byPhone = matchStudentsForOnboarding(sampleStudents, '9826100999', '2016-04-12');
  assert.equal(byPhone.matched, true);
  assert.equal(byPhone.matchMethod, 'phone');
  assert.equal(byPhone.guardianId, 'GRD-001');
  assert.equal(byPhone.siblingStudents.length, 2);

  const byId = matchStudentsForOnboarding(sampleStudents, 'SXPS-2026-002', '2019-09-02');
  assert.equal(byId.matched, true);
  assert.equal(byId.matchMethod, 'student_id');
  assert.equal(byId.primaryStudent?.fullName, 'Diya Sharma');

  const wrongDob = matchStudentsForOnboarding(sampleStudents, '9826100999', '2016-04-13');
  assert.equal(wrongDob.matched, false);
  assert.equal(wrongDob.siblingStudents.length, 0);
});

test('maskPhoneNumber and buildOnboardingPassSummary hide middle digits safely', () => {
  assert.equal(maskPhoneNumber('9826100999'), '+91 ••••••0999');
  const pass = buildOnboardingPassSummary({
    schoolName: "St. Xavier's Public School, Korba",
    student: sampleStudents[0],
    onboardingUrl: 'https://school.example.com/?portal_doc=onboarding&token=abc',
    isHi: false,
  });
  assert.ok(pass.includes('SXPS-2026-001'));
  assert.ok(pass.includes('+91 ••••••0999'));
  assert.ok(!pass.includes('9826100999'));
});
