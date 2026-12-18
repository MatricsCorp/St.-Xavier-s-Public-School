import test from 'node:test';
import assert from 'node:assert/strict';
import {
  confirmAllClaims,
  createInitialFactCheckClaims,
  DEFAULT_CAMPUS_PROFILE,
  FACT_CHECK_CLAIM_DEFINITIONS,
  getEffectiveCampusFacts,
  getEffectiveLeaders,
  sanitizeCampusProfile,
  summarizeFactCheckStatus,
  toggleClaimConfirmation,
} from './factCheckEngine';
import type { SchoolConfig } from '../types/school';

const baseConfig: Pick<
  SchoolConfig,
  | 'campusProfile'
  | 'governanceLeaders'
  | 'factCheckClaims'
  | 'cbseAffiliationNo'
  | 'schoolCode'
  | 'foundationName'
  | 'principalName'
> = {
  cbseAffiliationNo: '3330048',
  schoolCode: '15245',
  foundationName: 'Smt. Babli Jha Foundation',
  principalName: 'Rita Mukherjee',
  campusProfile: undefined,
  governanceLeaders: undefined,
  factCheckClaims: undefined,
};

test('getEffectiveCampusFacts falls back to defaults and respects overrides cleanly', () => {
  const defaults = getEffectiveCampusFacts(baseConfig);
  assert.equal(defaults.campusAreaSqm, DEFAULT_CAMPUS_PROFILE.campusAreaSqm);
  assert.equal(defaults.classroomsCount, '62');
  assert.equal(defaults.cbseAffiliationNo, '3330048');

  const updated = getEffectiveCampusFacts({
    ...baseConfig,
    campusProfile: {
      ...DEFAULT_CAMPUS_PROFILE,
      classroomsCount: '64',
      campusAreaSqm: '13,100',
      showFeeDisclaimerNote: false,
    },
  });
  assert.equal(updated.classroomsCount, '64');
  assert.equal(updated.campusAreaSqm, '13,100');
  assert.equal(updated.showFeeDisclaimerNote, false);
});

test('getEffectiveLeaders keeps 4 leadership roles and syncs principal fallback', () => {
  const leaders = getEffectiveLeaders({
    governanceLeaders: undefined,
    principalName: 'Dr. Kavita Sharma',
  });
  assert.equal(leaders.length, 4);
  const principal = leaders.find((l) => l.id === 'principal');
  assert.equal(principal?.name, 'Dr. Kavita Sharma');
});

test('toggleClaimConfirmation and confirmAllClaims update summary counts deterministically', () => {
  const initial = createInitialFactCheckClaims();
  const s0 = summarizeFactCheckStatus({ factCheckClaims: initial });
  assert.equal(s0.total, FACT_CHECK_CLAIM_DEFINITIONS.length);
  assert.equal(s0.confirmedCount, 0);
  assert.equal(s0.isFullyVerified, false);

  const c1 = toggleClaimConfirmation(initial, 'campus_area', true, 'Pranjal Jha', '2026-12-18T08:00:00Z');
  const s1 = summarizeFactCheckStatus({ factCheckClaims: c1 });
  assert.equal(s1.confirmedCount, 1);
  assert.equal(s1.claims.find((c) => c.id === 'campus_area')?.confirmedBy, 'Pranjal Jha');

  const c2 = toggleClaimConfirmation(c1, 'campus_area', false, 'Pranjal Jha');
  assert.equal(summarizeFactCheckStatus({ factCheckClaims: c2 }).confirmedCount, 0);

  const all = confirmAllClaims(c2, 'Rita Mukherjee', '2026-12-18T09:00:00Z');
  const sAll = summarizeFactCheckStatus({ factCheckClaims: all });
  assert.equal(sAll.confirmedCount, FACT_CHECK_CLAIM_DEFINITIONS.length);
  assert.equal(sAll.pendingCount, 0);
  assert.equal(sAll.isFullyVerified, true);
  assert.equal(sAll.percent, 100);
});

test('sanitizeCampusProfile bounds lengths and cleans whitespace', () => {
  const sanitized = sanitizeCampusProfile({
    campusAreaSqm: '   12,909   ',
    classroomsCount: '62',
    founderMemorialName: 'X'.repeat(200),
  });
  assert.equal(sanitized.campusAreaSqm, '12,909');
  assert.equal(sanitized.founderMemorialName.length, 80);
});
