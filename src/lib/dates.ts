/**
 * Date helpers. All date keys are local 'YYYY-MM-DD' strings in Asia/Kolkata.
 * IST is a fixed UTC+05:30 offset (no DST), so we shift epoch ms by the offset
 * and read UTC fields. Never use toISOString() for a date key.
 */
export const START_DATE = '2027-01-01';
export const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pad = (n: number) => String(n).padStart(2, '0');

/** IST wall-clock parts for an epoch ms. */
export function istParts(ms: number = Date.now()) {
  const d = new Date(ms + IST_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    weekday: d.getUTCDay(),
  };
}

/** Today's date key in Asia/Kolkata. */
export function todayKey(ms: number = Date.now()): string {
  const p = istParts(ms);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function isDateKey(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** Day index (days since 1970-01-01) of a date key. Pure calendar math. */
function dayIndex(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

function fromDayIndex(i: number): string {
  const t = new Date(i * DAY_MS);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export function addDays(key: string, n: number): string {
  return fromDayIndex(dayIndex(key) + n);
}

/** b - a in whole days. */
export function diffDays(a: string, b: string): number {
  return dayIndex(b) - dayIndex(a);
}

/** Day 1 = START_DATE. */
export function dayNumber(date: string): number {
  return diffDays(START_DATE, date) + 1;
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(key: string): number {
  return new Date(dayIndex(key) * DAY_MS).getUTCDay();
}

/** Epoch ms of 00:00 IST on the given date. */
export function istMidnightMs(key: string): number {
  return dayIndex(key) * DAY_MS - IST_OFFSET_MS;
}

export function isBeforeStart(today: string = todayKey()): boolean {
  return today < START_DATE;
}

/** Dev flag that lets the app be used before the start date. */
export function devIgnoreStart(): boolean {
  return process.env.EXPO_PUBLIC_DEV_IGNORE_START === 'true';
}

/** Today and the previous 7 days are editable. */
export const EDIT_WINDOW_DAYS = 7;
export function isEditable(date: string, today: string = todayKey()): boolean {
  const d = diffDays(date, today);
  return d >= 0 && d <= EDIT_WINDOW_DAYS;
}

/** Last n days ending at `end`, newest first. */
export function lastNDays(end: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(end, -i));
}

/** 'YYYY-MM' */
export function monthKey(date: string): string {
  return date.slice(0, 7);
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function monthStart(month: string): string {
  return `${month}-01`;
}

export function monthEnd(month: string): string {
  return `${month}-${pad(daysInMonth(month))}`;
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
}

/** 'December 2027' */
export function formatMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** 'Monday, 14 December' */
export function formatLong(date: string): string {
  const [, m, d] = date.split('-').map(Number);
  return `${WEEKDAYS[weekday(date)]}, ${d} ${MONTHS[m - 1]}`;
}

/** '14 Dec' */
export function formatShort(date: string): string {
  const [, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** 'Mon' */
export function weekdayShort(date: string): string {
  return WEEKDAYS[weekday(date)].slice(0, 3);
}

export function monthShort(m: number): string {
  return MONTHS[m - 1].slice(0, 3);
}

export function greeting(ms: number = Date.now()): string {
  const h = istParts(ms).hour;
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** '2 min ago' style relative time. */
export function timeAgo(ms: number, now: number = Date.now()): string {
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 45) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}
