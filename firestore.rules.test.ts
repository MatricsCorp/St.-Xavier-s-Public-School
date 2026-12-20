import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = fs.readFileSync('firestore.rules', 'utf8');
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));

test('firestore.rules starts with rules_version 2 and default-deny catch-all', () => {
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('all blueprint collections have explicit match blocks in firestore.rules', () => {
  const collectionNames = Object.keys(blueprint.firestore).map((p) => p.split('/')[1]);
  for (const col of collectionNames) {
    assert.ok(
      rules.includes(`match /${col}/`),
      `Missing security rule match block for collection /${col}`
    );
  }
});

test('verified email check and bootstrapped super admin are strictly enforced', () => {
  assert.ok(rules.includes('request.auth.token.email_verified == true'));
  assert.ok(rules.includes("request.auth.token.email == 'upendra.matrix@gmail.com'"));
});

test('financial transactions, foundation ledger, and audit logs are strictly immutable', () => {
  const feeSection = rules.slice(rules.indexOf('match /fee_transactions/'), rules.indexOf('match /exam_results/'));
  assert.match(feeSection, /allow update:\s*if false;/);
  assert.match(feeSection, /allow delete:\s*if false;/);

  const foundationSection = rules.slice(rules.indexOf('match /foundation_records/'), rules.indexOf('match /audit_logs/'));
  assert.match(foundationSection, /allow update:\s*if false;/);
  assert.match(foundationSection, /allow delete:\s*if false;/);

  const auditSection = rules.slice(rules.indexOf('match /audit_logs/'));
  assert.match(auditSection, /allow update:\s*if false;/);
  assert.match(auditSection, /allow delete:\s*if false;/);
});

test('guardian PII isolation and unpublished result guard exist on read and list', () => {
  const studentSection = rules.slice(rules.indexOf('match /students/'), rules.indexOf('match /admissions/'));
  assert.ok(studentSection.includes('existing().guardianUid == request.auth.uid'));
  assert.ok(studentSection.includes('resource.data.guardianUid == request.auth.uid'));

  const examSection = rules.slice(rules.indexOf('match /exam_results/'), rules.indexOf('match /homework/'));
  assert.ok(examSection.includes("existing().status == 'published'"));
  assert.ok(examSection.includes("resource.data.status == 'published'"));
});

test('deactivated users lose permissions via userIsActive() and public enquiries are write-only with DPDP consent', () => {
  assert.ok(rules.includes('function userIsActive()'));
  assert.ok(rules.includes('data.active == true'));
  const enquirySection = rules.slice(rules.indexOf('match /public_enquiries/'), rules.indexOf('match /newsletter_subscribers/'));
  assert.ok(enquirySection.includes('isValidPublicEnquiry(incoming())'));
  assert.ok(rules.includes('data.consentAccepted == true'));
});

test('SchoolConfig allowlists fact-check fields and guardian_claim_requests isolates requester identity', () => {
  assert.ok(rules.includes("'campusProfile'"));
  assert.ok(rules.includes("'governanceLeaders'"));
  assert.ok(rules.includes("'factCheckClaims'"));
  const claimSection = rules.slice(rules.indexOf('match /guardian_claim_requests/'), rules.indexOf('match /public_enquiries/'));
  assert.ok(claimSection.includes('existing().guardianUid == request.auth.uid'));
  assert.ok(claimSection.includes('resource.data.guardianUid == request.auth.uid'));
  assert.ok(claimSection.includes("incoming().status == 'pending'"));
});

test('teachers cannot edit healthProfile or relink guardianUid, are scoped to assigned classes, and health records are isolated', () => {
  const studentSection = rules.slice(rules.indexOf('match /students/'), rules.indexOf('match /student_health_records/'));
  assert.ok(!studentSection.includes("'healthProfile'"), 'healthProfile must be removed from students rules');
  assert.ok(!studentSection.includes("'healthCheckups'"), 'healthCheckups must be removed from students rules');
  assert.ok(studentSection.includes('isTeacherForStudent(existing())'));
  assert.ok(studentSection.includes('isTeacherForStudent(resource.data)'));
  assert.ok(studentSection.includes("isTeacherForStudent(existing()) && incoming().diff(existing()).affectedKeys().hasOnly(['rollNumber', 'section', 'observationNotes', 'achievements', 'updatedAt'])"));

  const healthSection = rules.slice(rules.indexOf('match /student_health_records/'), rules.indexOf('match /consent_records/'));
  assert.ok(healthSection.includes('allow get: if isSignedIn() && isValidId(studentId) && isHealthAuthorized();'));
  assert.ok(healthSection.includes('allow list: if isSignedIn() && isHealthAuthorized();'));
  assert.ok(healthSection.includes('allow delete: if false;'));

  const examSection = rules.slice(rules.indexOf('match /exam_results/'), rules.indexOf('match /homework/'));
  assert.ok(examSection.includes("'marks', 'totalObtained', 'totalMax', 'passed', 'teacherRemark'"));
  assert.ok(examSection.includes('isTeacherForStudent(existing())'));

  const notifSection = rules.slice(rules.indexOf('match /notifications/'), rules.indexOf('match /leave_requests/'));
  assert.ok(notifSection.includes('isNotificationStaff()'));
  assert.ok(!notifSection.includes('isSchoolEmployee()'));

  const leaveSection = rules.slice(rules.indexOf('match /leave_requests/'), rules.indexOf('match /staff/'));
  assert.ok(leaveSection.includes('isValidLeaveRequest(incoming())'));
  assert.ok(leaveSection.includes('resource.data.submittedBy == request.auth.uid'));
  assert.ok(leaveSection.includes("incoming().status == 'pending'"));
});

test('purpose-specific consents, DPDP privacy requests, and public disclosure rules are enforced', () => {
  const consentSection = rules.slice(rules.indexOf('match /consent_records/'), rules.indexOf('match /privacy_requests/'));
  assert.ok(consentSection.includes('isValidConsentRecord(incoming())'));
  assert.ok(consentSection.includes("incoming().verificationMethod == 'portal_google_verified'"));
  assert.ok(consentSection.includes('allow delete: if false;'));

  const privacySection = rules.slice(rules.indexOf('match /privacy_requests/'), rules.indexOf('match /admissions/'));
  assert.ok(privacySection.includes('isValidPrivacyRequest(incoming())'));
  assert.ok(privacySection.includes("incoming().status == 'received'"));
  assert.ok(privacySection.includes('allow delete: if false;'));

  const disclosureSection = rules.slice(rules.indexOf('match /public_disclosure/'), rules.indexOf('match /users/'));
  assert.ok(disclosureSection.includes('allow get: if isValidId(docId);'));
  assert.ok(disclosureSection.includes('allow list: if false;'));
  assert.ok(disclosureSection.includes('isLeadership()'));

  const enquiryValidation = rules.slice(rules.indexOf('function isValidPublicEnquiry'), rules.indexOf('function isValidAttendance'));
  assert.ok(enquiryValidation.includes("'consentPurposes'"));
  assert.ok(enquiryValidation.includes("'consentNoticeVersion'"));
  assert.ok(enquiryValidation.includes("'consentUpdatesOptIn'"));
});
