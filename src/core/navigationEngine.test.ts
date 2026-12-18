import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areRoutesEqual,
  createInitialRoute,
  detectSwipeEdge,
  evaluateEdgeSwipeMove,
  getBackButtonLabel,
  getFallbackParentRoute,
  parseHashToRoute,
  serializeRouteToHash,
  type AppRouteState,
} from './navigationEngine';

test('serializeRouteToHash and parseHashToRoute round-trip landing, workspace sections, tabs, student 360, and modals', () => {
  const cases: AppRouteState[] = [
    createInitialRoute({ showLanding: true }),
    { surface: 'landing', section: 'dashboard', overlay: 'virtual_tour', stackIndex: 1 },
    { surface: 'workspace', section: 'dashboard', overlay: null, stackIndex: 1 },
    { surface: 'workspace', section: 'students', subTab: 'admissions', overlay: null, stackIndex: 2 },
    {
      surface: 'workspace',
      section: 'students',
      subTab: 'directory',
      studentId: 'SXPS-2026-0001',
      studentTab: 'fees',
      overlay: null,
      stackIndex: 3,
    },
    {
      surface: 'workspace',
      section: 'communications',
      subTab: 'manual_share',
      overlay: 'manual_share',
      stackIndex: 4,
    },
    {
      surface: 'workspace',
      section: 'fees',
      subTab: 'expenses',
      overlay: 'print_doc',
      stackIndex: 5,
    },
  ];

  for (const original of cases) {
    const hash = serializeRouteToHash(original);
    const parsed = parseHashToRoute(hash, original.stackIndex);
    assert.ok(parsed, `Expected hash ${hash} to parse`);
    assert.equal(
      areRoutesEqual(original, parsed),
      true,
      `Round-trip mismatch for ${hash}: ${JSON.stringify(original)} vs ${JSON.stringify(parsed)}`
    );
  }
});

test('parseHashToRoute treats landing anchor hashes safely as landing surface', () => {
  const parsed = parseHashToRoute('#admissions', 0);
  assert.ok(parsed);
  assert.equal(parsed.surface, 'landing');
  assert.equal(parsed.overlay, null);
});

test('parseHashToRoute falls back gracefully on unknown sections', () => {
  const parsed = parseHashToRoute('#/nonexistent-route?tab=foo&modal=bad', 0);
  assert.ok(parsed);
  assert.equal(parsed.surface, 'landing');
  assert.equal(parsed.overlay, null);
});

test('getFallbackParentRoute unwinds modal -> student tab -> directory -> dashboard -> landing', () => {
  const step1: AppRouteState = {
    surface: 'workspace',
    section: 'students',
    subTab: 'directory',
    studentId: 'SXPS-2026-0001',
    studentTab: 'attendance',
    overlay: 'print_doc',
    stackIndex: 5,
  };

  const step2 = getFallbackParentRoute(step1);
  assert.ok(step2);
  assert.equal(step2.overlay, null);
  assert.equal(step2.studentTab, 'attendance');

  const step3 = getFallbackParentRoute(step2);
  assert.ok(step3);
  assert.equal(step3.studentTab, 'overview');
  assert.equal(step3.studentId, 'SXPS-2026-0001');

  const step4 = getFallbackParentRoute(step3);
  assert.ok(step4);
  assert.equal(step4.studentId, undefined);
  assert.equal(step4.section, 'students');

  const step5 = getFallbackParentRoute(step4);
  assert.ok(step5);
  assert.equal(step5.section, 'dashboard');
  assert.equal(step5.surface, 'workspace');

  const step6 = getFallbackParentRoute(step5);
  assert.ok(step6);
  assert.equal(step6.surface, 'landing');

  const step7 = getFallbackParentRoute(step6);
  assert.equal(step7, null);
});

test('getBackButtonLabel formats bilingual previous page labels', () => {
  const landing = createInitialRoute({ showLanding: true });
  assert.equal(getBackButtonLabel(landing, 'en'), 'Back to School Website');
  assert.equal(getBackButtonLabel(landing, 'hi'), 'स्कूल वेबसाइट पर वापस जाएँ');

  const fees: AppRouteState = { surface: 'workspace', section: 'fees', subTab: 'collection', overlay: null, stackIndex: 2 };
  assert.equal(getBackButtonLabel(fees, 'en'), 'Back to Fees & Accounting');
  assert.equal(getBackButtonLabel(fees, 'hi'), 'फ़ीस एवं लेखा पर वापस जाएँ');
});

test('detectSwipeEdge recognizes both left and right Android screen edges and ignores middle touches', () => {
  assert.equal(detectSwipeEdge(8, 390), 'left');
  assert.equal(detectSwipeEdge(30, 390), 'left');
  assert.equal(detectSwipeEdge(195, 390), null);
  assert.equal(detectSwipeEdge(360, 390), 'right');
  assert.equal(detectSwipeEdge(388, 390), 'right');
});

test('evaluateEdgeSwipeMove triggers on left-edge and right-edge inward drags and cancels on vertical scroll', () => {
  // Left edge inward drag past threshold
  const leftPass = evaluateEdgeSwipeMove({
    edge: 'left',
    startX: 10,
    startY: 300,
    currentX: 90,
    currentY: 308,
    elapsedMs: 220,
  });
  assert.equal(leftPass.status, 'dragging');
  assert.equal(leftPass.shouldTrigger, true);
  assert.equal(leftPass.progress, 1);

  // Right edge inward drag past threshold (Android right-corner back gesture)
  const rightPass = evaluateEdgeSwipeMove({
    edge: 'right',
    startX: 382,
    startY: 420,
    currentX: 300,
    currentY: 416,
    elapsedMs: 210,
  });
  assert.equal(rightPass.status, 'dragging');
  assert.equal(rightPass.shouldTrigger, true);
  assert.equal(rightPass.progress, 1);

  // Fast flick from left edge
  const quickFlick = evaluateEdgeSwipeMove({
    edge: 'left',
    startX: 6,
    startY: 300,
    currentX: 54,
    currentY: 302,
    elapsedMs: 70,
  });
  assert.equal(quickFlick.shouldTrigger, true);

  // Vertical scroll near edge cancels gesture cleanly
  const verticalScroll = evaluateEdgeSwipeMove({
    edge: 'left',
    startX: 12,
    startY: 200,
    currentX: 28,
    currentY: 290,
    elapsedMs: 180,
  });
  assert.equal(verticalScroll.status, 'cancelled');
  assert.equal(verticalScroll.shouldTrigger, false);

  // Short drag does not trigger
  const shortDrag = evaluateEdgeSwipeMove({
    edge: 'left',
    startX: 10,
    startY: 300,
    currentX: 35,
    currentY: 300,
    elapsedMs: 300,
  });
  assert.equal(shortDrag.status, 'dragging');
  assert.equal(shortDrag.shouldTrigger, false);
});
