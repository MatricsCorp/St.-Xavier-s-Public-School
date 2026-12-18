import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPUS_BUILDING_ROOMS,
  CAMPUS_GROUND_LABELS,
  computeLitWindowsAtSeconds,
  filterCampusRoomsByQuery,
  HERO_WINDOW_REVEAL_ORDER,
  SAMPLE_UNMARKED_ROOM_IDS,
  SCHOOL_DAY_TIMELINE,
  SCHOOL_OS_FEE_GROUPS,
} from './schoolOsPreview';

test('CAMPUS_BUILDING_ROOMS models 50 classrooms with 46 lit and 4 sample dark windows', () => {
  assert.equal(CAMPUS_BUILDING_ROOMS.length, 50);
  const darkRooms = CAMPUS_BUILDING_ROOMS.filter((r) => !r.isMarkedByDefault);
  assert.equal(darkRooms.length, 4);
  assert.deepEqual(
    darkRooms.map((r) => r.id),
    [...SAMPLE_UNMARKED_ROOM_IDS]
  );
  assert.equal(HERO_WINDOW_REVEAL_ORDER.length, 46);
});

test('computeLitWindowsAtSeconds reveals 0 before 1.15s and all 46 by 6.0s', () => {
  assert.equal(computeLitWindowsAtSeconds(0.5).size, 0);
  const mid = computeLitWindowsAtSeconds(2.9);
  assert.ok(mid.size > 0 && mid.size < 46);
  assert.equal(computeLitWindowsAtSeconds(6.0).size, 46);
});

test('SCHOOL_DAY_TIMELINE, ground labels, fee bars, and room search match brief structure', () => {
  assert.equal(SCHOOL_DAY_TIMELINE.length, 5);
  assert.equal(SCHOOL_DAY_TIMELINE[0].timeLabel, '8:00');
  assert.equal(SCHOOL_DAY_TIMELINE[4].timeLabel, '2:00');
  assert.equal(CAMPUS_GROUND_LABELS.length, 5);
  assert.equal(SCHOOL_OS_FEE_GROUPS.length, 5);

  const matches = filterCampusRoomsByQuery(CAMPUS_BUILDING_ROOMS, 'Computer');
  assert.equal(matches.length, 2);
});
