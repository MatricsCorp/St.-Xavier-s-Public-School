import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildClassWiseMissingApaarReport,
  generateCbseLocRegistrationCsv,
  isValidApaarId,
} from './apaarLocEngine';
import type { Student } from '../types/school';

function makeStudent(overrides: Partial<Student>): Student {
  return {
    studentId: 'SXPS-2026-0001',
    admissionNo: 'ADM-001',
    fullName: 'Aarav Patel',
    dob: '2010-04-12',
    gender: 'Male',
    address: 'Korba',
    admissionDate: '2020-04-01',
    session: '2026-27',
    className: 'Class 10',
    section: 'A',
    rollNumber: 1,
    subjects: ['English Core', 'Mathematics', 'Science'],
    status: 'active',
    guardianId: 'GRD-1',
    fatherName: 'Rajesh Patel',
    motherName: 'Meena Patel',
    primaryGuardianName: 'Rajesh Patel',
    relationship: 'Father',
    primaryPhone: '9826000001',
    emergencyContact: '9826000001',
    whatsappAvailable: true,
    smsAvailable: true,
    internetAvailable: true,
    guardianTier: 'digital',
    preferredLanguage: 'en',
    preferredChannel: 'whatsapp',
    documents: { birthCertificate: true, previousRecords: true, transferCertificate: false, photographs: true },
    concessionPercent: 0,
    promotionHistory: [],
    ...overrides,
  };
}

test('isValidApaarId validates 12-digit numeric identifiers', () => {
  assert.equal(isValidApaarId('123456789012'), true);
  assert.equal(isValidApaarId('1234-5678-9012'), true);
  assert.equal(isValidApaarId('12345'), false);
  assert.equal(isValidApaarId('ABC456789012'), false);
  assert.equal(isValidApaarId(''), false);
});

test('buildClassWiseMissingApaarReport groups only active Class 9–12 students missing APAAR', () => {
  const students = [
    makeStudent({ studentId: 'S5', className: 'Class 5', apaarId: '' }),
    makeStudent({ studentId: 'S9-OK', className: 'Class 9', apaarId: '111122223333' }),
    makeStudent({ studentId: 'S9-MISS', className: 'Class 9', apaarId: '' }),
    makeStudent({ studentId: 'S10-MISS', className: 'Class 10', apaarId: '999' }),
    makeStudent({ studentId: 'S11-GONE', className: 'Class 11', status: 'withdrawn', apaarId: '' }),
    makeStudent({ studentId: 'S12-MISS', className: 'Class 12', section: 'B', apaarId: undefined }),
  ];

  const report = buildClassWiseMissingApaarReport(students);
  assert.equal(report.totalEligible, 4);
  assert.equal(report.totalWithApaar, 1);
  assert.equal(report.totalMissing, 3);
  assert.equal(report.completionPercent, 25);

  const c9 = report.groups.find((g) => g.className === 'Class 9')!;
  assert.equal(c9.missingApaarStudents.map((s) => s.studentId).join(','), 'S9-MISS');

  const c11 = report.groups.find((g) => g.className === 'Class 11')!;
  assert.equal(c11.totalEligible, 0);
});

test('generateCbseLocRegistrationCsv emits CBSE headers, neutralizes formulas, and flags missing APAAR', () => {
  const students = [
    makeStudent({
      studentId: 'S10-1',
      className: 'Class 10',
      fullName: '=HYPERLINK("bad")',
      dob: '2010-08-21',
      penId: 'PEN-100',
      apaarId: '',
    }),
    makeStudent({
      studentId: 'S9-1',
      className: 'Class 9',
      fullName: 'Neha Verma',
      dob: '2011-02-05',
      apaarId: '123456789012',
    }),
  ];

  const out = generateCbseLocRegistrationCsv(students, {
    session: '2026-27',
    cbseAffiliationNo: '3330048',
    schoolCode: '15072',
  });

  assert.equal(out.rowCount, 2);
  assert.equal(out.missingApaarCount, 1);
  assert.ok(out.csv.includes('Submission Type'));
  assert.ok(out.csv.includes('Registration'));
  assert.ok(out.csv.includes('LOC'));
  assert.ok(out.csv.includes('05-02-2011'));
  assert.ok(out.csv.includes('MISSING_APAAR'));
  assert.ok(out.csv.includes("'=HYPERLINK"));
});
