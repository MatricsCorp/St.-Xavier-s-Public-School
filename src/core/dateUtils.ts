import { useEffect, useState } from 'react';

const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Formats a Date into YYYY-MM-DD in India Standard Time (Asia/Kolkata).
 */
export function formatDateInIST(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2027';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export function getTodayIST(): string {
  return formatDateInIST(new Date());
}

export function getOffsetDateIST(offsetDays: number, baseDate: Date = new Date()): string {
  const target = new Date(baseDate.getTime() + offsetDays * 86_400_000);
  return formatDateInIST(target);
}

/**
 * Returns YYYY-MM-DDTHH:mm:ss+05:30 in IST for reliable timestamp sorting & date comparisons.
 */
export function getNowISTIso(date: Date = new Date()): string {
  const datePart = formatDateInIST(date);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const second = parts.find((p) => p.type === 'second')?.value ?? '00';
  return `${datePart}T${hour}:${minute}:${second}+05:30`;
}

export function getCurrentHHMMIST(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  return `${hour}:${minute}`;
}

/**
 * Infers Indian school academic session (April–March) from YYYY-MM-DD.
 * Example: '2026-07-12' -> '2026-27'; '2027-02-10' -> '2026-27'; '2027-04-05' -> '2027-28'.
 */
export function inferAcademicSessionFromDate(isoDate: string): string {
  if (!isoDate || isoDate.length < 7) {
    return '2027-28';
  }
  const year = Number.parseInt(isoDate.slice(0, 4), 10);
  const month = Number.parseInt(isoDate.slice(5, 7), 10);
  if (Number.isNaN(year) || Number.isNaN(month)) return '2027-28';
  const startYear = month >= 4 ? year : year - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endShort}`;
}

/**
 * Live IST calendar date hook that automatically updates open browser tabs at midnight IST
 * or when returning from background/sleep.
 */
export function useTodayIST(): string {
  const [today, setToday] = useState<string>(() => getTodayIST());

  useEffect(() => {
    const syncDate = () => {
      const next = getTodayIST();
      setToday((prev) => (prev === next ? prev : next));
    };
    const interval = window.setInterval(syncDate, 30_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncDate();
    };
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return today;
}

/**
 * Detects Firestore Timestamp instances and plain { seconds, nanoseconds } timestamp objects.
 */
function extractTimestampDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (value && typeof value === 'object') {
    const obj = value as { toDate?: unknown; seconds?: unknown; nanoseconds?: unknown; _seconds?: unknown; _nanoseconds?: unknown };
    if (typeof obj.toDate === 'function') {
      try {
        const d = (obj.toDate as () => unknown)();
        if (d instanceof Date && !Number.isNaN(d.getTime())) return d;
      } catch {
        return null;
      }
    }
    const secs = typeof obj.seconds === 'number' ? obj.seconds : typeof obj._seconds === 'number' ? obj._seconds : null;
    if (secs !== null) {
      const nanos =
        typeof obj.nanoseconds === 'number'
          ? obj.nanoseconds
          : typeof obj._nanoseconds === 'number'
            ? obj._nanoseconds
            : 0;
      const d = new Date(secs * 1000 + Math.floor(nanos / 1_000_000));
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }
  return null;
}

/**
 * Safely converts string, Date, Firestore Timestamp, { seconds, nanoseconds }, or epoch ms to an ISO string.
 * Returns empty string for null/undefined/unparseable values so callers can never crash on .slice/.localeCompare.
 */
export function toIsoString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? fallback : d.toISOString();
  }
  const d = extractTimestampDate(value);
  return d ? d.toISOString() : fallback;
}

export function formatShortDate(value: unknown, fallback = ''): string {
  const iso = toIsoString(value);
  return iso ? iso.slice(0, 10) : fallback;
}

export function formatShortDateTime(value: unknown, length: 16 | 19 = 16, fallback = ''): string {
  const iso = toIsoString(value);
  return iso ? iso.slice(0, length).replace('T', ' ') : fallback;
}

export function formatBillingMonthFromTimestamp(value: unknown): string {
  const iso = toIsoString(value);
  return iso.length >= 7 ? iso.slice(0, 7) : '';
}

export function toTimestampMs(value: unknown): number {
  const d = extractTimestampDate(value);
  if (d) return d.getTime();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function compareIsoDesc(a: unknown, b: unknown): number {
  return toIsoString(b).localeCompare(toIsoString(a));
}

export function compareIsoAsc(a: unknown, b: unknown): number {
  return toIsoString(a).localeCompare(toIsoString(b));
}

/**
 * Recursively converts Firestore Timestamp objects, plain { seconds, nanoseconds } structs,
 * and Date instances inside loaded documents into ISO-8601 strings.
 */
export function normalizeTimestampsDeep<T>(value: T, seen = new WeakSet<object>()): T {
  if (value === null || value === undefined) return value;
  const tsDate = extractTimestampDate(value);
  if (tsDate) {
    return tsDate.toISOString() as unknown as T;
  }
  if (typeof value !== 'object') return value;

  if (seen.has(value as object)) return value;
  seen.add(value as object);

  if (Array.isArray(value)) {
    return value.map((item) => normalizeTimestampsDeep(item, seen)) as unknown as T;
  }

  // Only traverse plain objects
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return value;
  }

  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    out[key] = normalizeTimestampsDeep(entry, seen);
  }
  return out as T;
}

