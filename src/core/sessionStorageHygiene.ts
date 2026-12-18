export const SCHOOL_STORAGE_KEY = 'sxps_korba_os_state_v1';
export const SCHOOL_OFFLINE_QUEUE_KEY = 'sxps_korba_offline_sync_queue_v1';
export const SCHOOL_AUTO_BATCH_GUARD_KEY = 'sxps_korba_auto_comm_scheduler_v1';

export const SCHOOL_SENSITIVE_STORAGE_KEYS: readonly string[] = [
  SCHOOL_STORAGE_KEY,
  SCHOOL_OFFLINE_QUEUE_KEY,
  SCHOOL_AUTO_BATCH_GUARD_KEY,
];

export interface StorageLike {
  removeItem: (key: string) => void;
}

/**
 * Clears all cached school student/fee/staff state and offline sync queues
 * from browser storage when an office user or parent signs out, preventing
 * another user on a shared school computer from inspecting stale records.
 * Public UI preferences (such as selected landing page proposal) are preserved.
 */
export function clearSchoolBrowserStorage(storage: StorageLike | null | undefined): number {
  if (!storage || typeof storage.removeItem !== 'function') return 0;
  let removed = 0;
  for (const key of SCHOOL_SENSITIVE_STORAGE_KEYS) {
    try {
      storage.removeItem(key);
      removed += 1;
    } catch {
      // Ignore storage access errors in restricted browser modes
    }
  }
  return removed;
}
