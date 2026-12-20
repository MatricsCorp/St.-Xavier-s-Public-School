import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canTransitionPrivacyRequestStatus,
  computePrivacyRequestDueDate,
  hasVerifiablePhotoConsent,
  isHealthRecordAuthorized,
  scopeStudentsForRole,
  validatePrivacyRequestInput,
  validatePurposeConsentInput,
} from './privacyComplianceEngine';
import type { PurposeConsentRecord, Student } from '../types/school';

const baseStudent = (id: string, className: string, section = 'A'): Student => ({
  studentId: id,
  admissionNo: `ADM-${id}`,
  fullName: `Student ${id}`,
  dob: '2014-05-01',
  gender: 'Female',
  address: 'Korba',
  admissionDate: '2022-04-01',
  session: '2026-27',
  className,
  section,
  rollNumber: 1,
  subjects: ['Hindi'],
  status: 'active',
  guardianId: `GRD-${id}`,
  fatherName: 'Parent',
  motherName: 'Mother',
  primaryGuardianName: 'Parent',
  relationship: 'Father',
  primaryPhone: '9826100100',
  emergencyContact: '9826100100',
  whatsappAvailable: true,
  smsAvailable: true,
  internetAvailable: true,
  guardianTier: 'digital',
  preferredLanguage: 'en',
  preferredChannel: 'app',
  documents: { birthCertificate: true, previousRecords: true, transferCertificate: false, photographs: true },
  concessionPercent: 0,
  promotionHistory: [],
  healthProfile: { allergies: 'Peanuts' },
  healthCheckups: [{ id: 'H1', date: '2026-08-01', heightCm: 140, weightKg: 35, visionStatus: '6/6', dentalStatus: 'Good' }],
});

test('isHealthRecordAuthorized allows only super_admin, principal, and health_staff', () => {
  assert.equal(isHealthRecordAuthorized('super_admin'), true);
  assert.equal(isHealthRecordAuthorized('principal'), true);
  assert.equal(isHealthRecordAuthorized('health_staff'), true);
  assert.equal(isHealthRecordAuthorized('teacher'), false);
  assert.equal(isHealthRecordAuthorized('class_teacher'), false);
  assert.equal(isHealthRecordAuthorized('office_staff'), false);
  assert.equal(isHealthRecordAuthorized('school_admin'), false);
  assert.equal(isHealthRecordAuthorized('accountant'), false);
  assert.equal(isHealthRecordAuthorized('guardian'), false);
});

test('scopeStudentsForRole restricts teachers to assigned classes and strips health records', () => {
  const list = [baseStudent('1', 'Class 5', 'A'), baseStudent('2', 'Class 9', 'B')];

  const teacherScoped = scopeStudentsForRole(list, 'class_teacher', { assignedClasses: ['Class 5-A'] });
  assert.equal(teacherScoped.length, 1);
  assert.equal(teacherScoped[0].studentId, '1');
  assert.equal(teacherScoped[0].healthProfile, undefined);
  assert.equal(teacherScoped[0].healthCheckups, undefined);

  const principalScoped = scopeStudentsForRole(list, 'principal');
  assert.equal(principalScoped.length, 2);
  assert.equal(principalScoped[0].healthProfile?.allergies, 'Peanuts');

  const nurseScoped = scopeStudentsForRole(list, 'health_staff');
  assert.equal(nurseScoped.length, 2);
  assert.equal(nurseScoped[1].healthCheckups?.length, 1);
});

test('purpose-specific consent and photo verification enforce latest status', () => {
  const records: PurposeConsentRecord[] = [
    {
      id: 'C1',
      studentId: '1',
      studentName: 'Student 1',
      guardianId: 'GRD-1',
      guardianName: 'Parent',
      purpose: 'photo_media_website',
      status: 'granted',
      noticeVersion: 'DPDP-2026.1',
      verificationMethod: 'in_person_id',
      verifiedBy: 'Principal',
      verifiedAt: '2026-04-10T10:00:00Z',
      updatedAt: '2026-04-10T10:00:00Z',
    },
    {
      id: 'C2',
      studentId: '1',
      studentName: 'Student 1',
      guardianId: 'GRD-1',
      guardianName: 'Parent',
      purpose: 'photo_media_website',
      status: 'withdrawn',
      noticeVersion: 'DPDP-2026.1',
      verificationMethod: 'portal_google_verified',
      verifiedBy: 'Parent Self-Service',
      verifiedAt: '2026-08-01T10:00:00Z',
      updatedAt: '2026-08-01T10:00:00Z',
    },
  ];

  assert.equal(hasVerifiablePhotoConsent(records, '1'), false);
  assert.equal(
    validatePurposeConsentInput({
      studentId: '1',
      guardianName: 'Parent',
      purpose: 'photo_media_website',
      verificationMethod: 'signed_paper_form',
      verifiedBy: 'Office Admin',
    }).ok,
    true
  );
});

test('privacy request validation, due date SLA, and status transitions work cleanly', () => {
  assert.equal(
    validatePrivacyRequestInput({
      requesterName: 'Ramesh Sahu',
      requesterPhone: '9826100101',
      requestType: 'erasure',
      description: 'Please remove old enquiry phone number.',
    }).ok,
    true
  );
  assert.equal(
    validatePrivacyRequestInput({
      requesterName: 'R',
      requesterPhone: '123',
      requestType: 'access',
      description: 'short',
    }).ok,
    false
  );
  assert.equal(computePrivacyRequestDueDate('2026-12-01', 30), '2026-12-31');
  assert.equal(canTransitionPrivacyRequestStatus('received', 'verifying'), true);
  assert.equal(canTransitionPrivacyRequestStatus('fulfilled', 'in_progress'), false);
});
