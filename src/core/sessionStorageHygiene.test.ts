import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearSchoolBrowserStorage,
  SCHOOL_AUTO_BATCH_GUARD_KEY,
  SCHOOL_OFFLINE_QUEUE_KEY,
  SCHOOL_SENSITIVE_STORAGE_KEYS,
  SCHOOL_STORAGE_KEY,
} from './sessionStorageHygiene';

test('clearSchoolBrowserStorage removes all school PII & offline sync keys while preserving non-sensitive UI keys', () => {
  const backing = new Map<string, string>([
    [SCHOOL_STORAGE_KEY, '{"students":[{"studentId":"STU-001"}]}'],
    [SCHOOL_OFFLINE_QUEUE_KEY, '[{"docId":"FEE-1"}]'],
    [SCHOOL_AUTO_BATCH_GUARD_KEY, '2026-12-18'],
    ['sxps_korba_landing_variant_v1', 'horizon_digital_campus'],
  ]);

  const fakeStorage = {
    removeItem: (key: string) => {
      backing.delete(key);
    },
  };

  const count = clearSchoolBrowserStorage(fakeStorage);
  assert.equal(count, SCHOOL_SENSITIVE_STORAGE_KEYS.length);
  assert.equal(backing.has(SCHOOL_STORAGE_KEY), false);
  assert.equal(backing.has(SCHOOL_OFFLINE_QUEUE_KEY), false);
  assert.equal(backing.has(SCHOOL_AUTO_BATCH_GUARD_KEY), false);
  assert.equal(backing.get('sxps_korba_landing_variant_v1'), 'horizon_digital_campus');
});

test('clearSchoolBrowserStorage handles null/undefined storage gracefully', () => {
  assert.equal(clearSchoolBrowserStorage(null), 0);
  assert.equal(clearSchoolBrowserStorage(undefined), 0);
});
