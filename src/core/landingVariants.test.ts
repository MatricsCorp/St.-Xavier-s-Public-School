import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LANDING_VARIANT_ID,
  formatVariantCopy,
  getLandingVariantSpec,
  LANDING_VARIANT_LIST,
  parseVariantFromSearch,
  resolveLandingVariantId,
} from './landingVariants';

test('LANDING_VARIANT_LIST exposes three distinct theme, layout, and content variants with Campus in Motion as 02', () => {
  assert.equal(LANDING_VARIANT_LIST.length, 3);
  assert.equal(LANDING_VARIANT_LIST[1].id, 'campus_in_motion');
  assert.equal(LANDING_VARIANT_LIST[1].code, '02');
  assert.equal(LANDING_VARIANT_LIST[1].nameEn, 'Campus in Motion');

  const ids = new Set(LANDING_VARIANT_LIST.map((v) => v.id));
  const layouts = new Set(LANDING_VARIANT_LIST.map((v) => v.layoutStyle));
  const headlines = new Set(LANDING_VARIANT_LIST.map((v) => `${v.hero.headlineLine1En} ${v.hero.headlineAccentEn}`));

  assert.equal(ids.size, 3);
  assert.equal(layouts.size, 3);
  assert.equal(headlines.size, 3);
});

test('resolveLandingVariantId resolves exact IDs, short aliases, and falls back safely', () => {
  assert.equal(resolveLandingVariantId('campus_in_motion'), 'campus_in_motion');
  assert.equal(resolveLandingVariantId('horizon_digital_campus'), 'horizon_digital_campus');
  assert.equal(resolveLandingVariantId('2'), 'campus_in_motion');
  assert.equal(resolveLandingVariantId('motion'), 'campus_in_motion');
  assert.equal(resolveLandingVariantId('steam'), 'horizon_digital_campus');
  assert.equal(resolveLandingVariantId('unknown-theme'), DEFAULT_LANDING_VARIANT_ID);
  assert.equal(resolveLandingVariantId(null), DEFAULT_LANDING_VARIANT_ID);
});

test('parseVariantFromSearch extracts ?variant= from URL query strings accurately', () => {
  assert.equal(parseVariantFromSearch('?variant=campus_in_motion'), 'campus_in_motion');
  assert.equal(parseVariantFromSearch('variant=horizon'), 'horizon_digital_campus');
  assert.equal(parseVariantFromSearch('?foo=bar'), null);
  assert.equal(parseVariantFromSearch(''), null);
});

test('getLandingVariantSpec and formatVariantCopy interpolate academic session cleanly', () => {
  const motion = getLandingVariantSpec('motion');
  assert.equal(motion.themeTone, 'motion');
  assert.equal(motion.hero.headlineLine1En, 'Built for curious');
  assert.equal(formatVariantCopy(motion.admissionsSection.kickerEn, '2026-27'), 'Admissions Open 2026-27 · Nursery – Class IX & Class XI');

  const campus = getLandingVariantSpec('campus_canvas');
  assert.equal(
    formatVariantCopy(campus.hero.kickerEn, '2026-27'),
    'Admissions Open 2026 – 2027 · Nursery – Class IX & XI (CBSE Senior Secondary)'
  );
});
