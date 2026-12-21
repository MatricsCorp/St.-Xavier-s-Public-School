import assert from 'node:assert/strict';
import test from 'node:test';
import {
  compareIsoAsc,
  compareIsoDesc,
  formatBillingMonthFromTimestamp,
  formatShortDate,
  formatShortDateTime,
  normalizeTimestampsDeep,
  toIsoString,
  toTimestampMs,
} from './dateUtils';

test('toIsoString and formatters safely handle strings, Dates, Firestore Timestamps, plain structs, and nulls', () => {
  const iso = '2026-12-20T10:30:45.000Z';
  const fakeTimestamp = { toDate: () => new Date(iso) };
  const plainTimestamp = { seconds: Math.floor(Date.parse(iso) / 1000), nanoseconds: 0 };

  assert.equal(toIsoString(iso), iso);
  assert.equal(toIsoString(new Date(iso)), iso);
  assert.equal(toIsoString(fakeTimestamp), iso);
  assert.equal(toIsoString(plainTimestamp), iso);
  assert.equal(toIsoString(null), '');
  assert.equal(toIsoString(undefined), '');
  assert.equal(toIsoString({}), '');

  assert.equal(formatShortDate(fakeTimestamp), '2026-12-20');
  assert.equal(formatShortDate(plainTimestamp), '2026-12-20');
  assert.equal(formatShortDate(undefined, '—'), '—');
  assert.equal(formatShortDateTime(fakeTimestamp, 16), '2026-12-20 10:30');
  assert.equal(formatShortDateTime(fakeTimestamp, 19), '2026-12-20 10:30:45');
  assert.equal(formatBillingMonthFromTimestamp(fakeTimestamp), '2026-12');
  assert.equal(toTimestampMs(fakeTimestamp), Date.parse(iso));
  assert.equal(toTimestampMs(undefined), 0);
});

test('normalizeTimestampsDeep recursively converts nested Timestamp objects while preserving primitives and arrays', () => {
  const iso = '2026-12-20T14:00:00.000Z';
  const doc = {
    id: 'NTF-1',
    createdAt: { toDate: () => new Date(iso) },
    nested: {
      updatedAt: { seconds: Math.floor(Date.parse(iso) / 1000), nanoseconds: 500_000_000 },
      note: 'Fee reminder',
      count: 3,
      flag: true,
    },
    history: [
      { sentAt: new Date(iso), channel: 'whatsapp' },
    ],
  };

  const normalized = normalizeTimestampsDeep(doc);
  assert.equal(typeof normalized.createdAt, 'string');
  assert.equal(normalized.createdAt, iso);
  assert.equal(normalized.nested.updatedAt, '2026-12-20T14:00:00.500Z');
  assert.equal(normalized.nested.note, 'Fee reminder');
  assert.equal(normalized.nested.count, 3);
  assert.equal(normalized.nested.flag, true);
  assert.equal(normalized.history[0].sentAt, iso);
});

test('compareIsoDesc and compareIsoAsc sort mixed string and Timestamp values without crashing', () => {
  const items = [
    { id: 'a', at: '2026-12-18T00:00:00Z' },
    { id: 'b', at: { toDate: () => new Date('2026-12-20T00:00:00Z') } },
    { id: 'c', at: undefined },
  ];
  assert.deepEqual(
    [...items].sort((x, y) => compareIsoDesc(x.at, y.at)).map((x) => x.id),
    ['b', 'a', 'c']
  );
  assert.deepEqual(
    [...items].sort((x, y) => compareIsoAsc(x.at, y.at)).map((x) => x.id),
    ['c', 'a', 'b']
  );
});
