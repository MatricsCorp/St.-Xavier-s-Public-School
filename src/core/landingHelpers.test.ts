import test from 'node:test';
import assert from 'node:assert/strict';
import {
  expandAcademicSessionRange,
  formatCircularAudience,
  formatEnrollmentBanner,
  getVisibleCarouselTrio,
  validateNewsletterEmail,
  wrapCarouselIndex,
} from './landingHelpers';

test('validateNewsletterEmail rejects empty and invalid addresses', () => {
  const empty = validateNewsletterEmail('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.errorEn && empty.errorHi);

  const malformed = validateNewsletterEmail('parent-at-korba');
  assert.equal(malformed.valid, false);

  const missingTld = validateNewsletterEmail('parent@school');
  assert.equal(missingTld.valid, false);
});

test('validateNewsletterEmail accepts and normalizes valid emails', () => {
  const ok = validateNewsletterEmail('  Ramesh.Sahu@Example.ORG  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'ramesh.sahu@example.org');
  assert.equal(ok.errorEn, undefined);
});

test('wrapCarouselIndex wraps cleanly in both directions', () => {
  assert.equal(wrapCarouselIndex(0, -1, 4), 3);
  assert.equal(wrapCarouselIndex(3, 1, 4), 0);
  assert.equal(wrapCarouselIndex(1, 2, 4), 3);
  assert.equal(wrapCarouselIndex(0, -5, 4), 3);
  assert.equal(wrapCarouselIndex(0, 1, 0), 0);
});

test('getVisibleCarouselTrio returns [prev, active, next] items', () => {
  const items = ['A', 'B', 'C', 'D'];
  assert.deepEqual(getVisibleCarouselTrio(items, 0), ['D', 'A', 'B']);
  assert.deepEqual(getVisibleCarouselTrio(items, 2), ['B', 'C', 'D']);
  assert.deepEqual(getVisibleCarouselTrio([], 0), []);
});

test('expandAcademicSessionRange and formatEnrollmentBanner expand short sessions', () => {
  assert.equal(expandAcademicSessionRange('2026-27'), '2026 – 2027');
  assert.equal(expandAcademicSessionRange('2027-28'), '2027 – 2028');
  assert.equal(expandAcademicSessionRange('2027'), '2027');

  assert.equal(
    formatEnrollmentBanner('2026-27', 'en'),
    'Admissions Open 2026 – 2027 · Nursery – Class IX & XI (CBSE Senior Secondary)'
  );
  assert.match(formatEnrollmentBanner('2026-27', 'hi'), /2026 – 2027/);
});

test('formatCircularAudience maps internal codes into bilingual parent labels', () => {
  assert.equal(formatCircularAudience('all', 'en'), 'All Families');
  assert.equal(formatCircularAudience('guardians', 'en'), 'Parents & Guardians');
  assert.equal(formatCircularAudience('guardians', 'hi'), 'अभिभावकगण');
  assert.equal(formatCircularAudience('staff', 'en'), 'Faculty & Staff');
});
