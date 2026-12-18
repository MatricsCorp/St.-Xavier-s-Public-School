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
