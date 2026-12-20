import assert from 'node:assert/strict';
import test from 'node:test';
import { buildMandatoryDisclosureData } from './disclosureEngine';
import { createInitialSchoolState } from '../data/seedData';

test('buildMandatoryDisclosureData derives live enrolment, staff, fees, calendar, and board results from OS state', () => {
  const state = createInitialSchoolState();
  const sampleClass10 = state.students.find((s) => s.studentId) ?? state.students[0];

  const disclosure = buildMandatoryDisclosureData({
    config: state.config,
    students: state.students,
    staff: state.staff,
    feeStructures: state.feeStructures,
    examResults: [
      {
        id: 'EX-10-1',
        examId: 'BOARD-2026',
        examName: 'Class 10 Board',
        session: state.config.activeSession,
        studentId: sampleClass10.studentId,
        guardianId: sampleClass10.guardianId,
        className: 'Class 10',
        section: 'A',
        marks: [],
        totalObtained: 440,
        totalMax: 500,
        percentage: 88,
        grade: 'A2',
        passed: true,
        attendancePercent: 95,
        teacherRemark: 'Well done',
        status: 'published',
        enteredBy: 'T1',
      },
      {
        id: 'EX-10-DRAFT',
        examId: 'BOARD-2026',
        examName: 'Class 10 Board',
        session: state.config.activeSession,
        studentId: 'DRAFT-1',
        guardianId: 'G-X',
        className: 'Class 10',
        section: 'A',
        marks: [],
        totalObtained: 100,
        totalMax: 500,
        percentage: 20,
        grade: 'E',
        passed: false,
        attendancePercent: 50,
        teacherRemark: 'Draft',
        status: 'draft',
        enteredBy: 'T1',
      },
    ],
  });

  const activeCount = state.students.filter((s) => s.status === 'active' || s.status === 'admitted' || s.status === 'promoted').length;
  assert.equal(disclosure.totalEnrolledStudents, activeCount);
  assert.ok(disclosure.teacherSummary.teachingStaffCount > 0);
  assert.ok(disclosure.feeSummary.length > 0);
  assert.ok(disclosure.smcMembers.length >= 3);
  assert.ok(disclosure.ptaMembers.length >= 3);
  assert.ok(disclosure.grievanceOfficer.email.length > 3);
  assert.equal(disclosure.boardResultsClass10.length, 3);
  // Only published result counts toward live board pass %
  const liveRow = disclosure.boardResultsClass10.find((r) => r.year === state.config.activeSession);
  assert.ok(liveRow);
  assert.equal(liveRow.appeared, 1);
  assert.equal(liveRow.passed, 1);
  assert.equal(liveRow.passPercent, 100);
});
