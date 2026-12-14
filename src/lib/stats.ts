import { DayEntry, GOAL_KEYS, GoalKey } from '../types';
import { START_DATE, addDays, diffDays, monthEnd, monthStart, todayKey } from './dates';

export type Entries = Record<string, DayEntry>;

/** Number of goals true (0–6). */
export function score(entry: DayEntry | undefined): number {
  if (!entry) return 0;
  return GOAL_KEYS.reduce((n, k) => n + (entry.goals[k] ? 1 : 0), 0);
}

export function isPerfect(entry: DayEntry | undefined): boolean {
  return score(entry) === GOAL_KEYS.length;
}

/**
 * Consecutive days with the goal true, going back from today.
 * If today has no entry yet, start from yesterday. A missing day breaks it.
 * A today-entry with no goals ticked (e.g. only weight logged in the morning)
 * counts as "not checked in yet", so streaks do not look broken early in the day.
 */
export function currentStreak(entries: Entries, goal: GoalKey, today: string = todayKey()): number {
  let d = score(entries[today]) > 0 ? today : addDays(today, -1);
  let n = 0;
  while (entries[d]?.goals[goal]) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Longest run of consecutive true days in history. */
export function bestStreak(entries: Entries, goal: GoalKey): number {
  const dates = Object.keys(entries).filter((d) => entries[d].goals[goal]).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of dates) {
    run = prev !== null && diffDays(prev, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/** Highest best-streak across all goals. */
export function overallBestStreak(entries: Entries): number {
  return Math.max(0, ...GOAL_KEYS.map((g) => bestStreak(entries, g)));
}

/** Range of elapsed days for a month: from max(month start, START_DATE) to min(month end, today). */
export function elapsedRange(month: string, today: string = todayKey(), start: string = START_DATE) {
  const from = monthStart(month) > start ? monthStart(month) : start;
  const to = monthEnd(month) < today ? monthEnd(month) : today;
  const days = to >= from ? diffDays(from, to) + 1 : 0;
  return { from, to, days };
}

/** daysTrue / daysElapsedInMonth (counted from the start date). 0–1. */
export function monthConsistency(
  entries: Entries,
  goal: GoalKey,
  month: string,
  today: string = todayKey(),
  start: string = START_DATE,
): number {
  const { from, days } = elapsedRange(month, today, start);
  if (days === 0) return 0;
  let n = 0;
  for (let i = 0; i < days; i++) if (entries[addDays(from, i)]?.goals[goal]) n++;
  return n / days;
}

export interface MoneyStats {
  today: number | null;
  monthTotal: number;
  dailyAverage: number | null; // over logged days in the month
  highest: { date: string; amount: number } | null;
  loggedDays: number;
  /** [day-of-month, amount|null] for every day of the month */
  daily: { date: string; amount: number | null }[];
}

export function moneyStats(entries: Entries, month: string, today: string = todayKey()): MoneyStats {
  const from = monthStart(month);
  const len = diffDays(from, monthEnd(month)) + 1;
  const daily: MoneyStats['daily'] = [];
  let total = 0;
  let logged = 0;
  let highest: MoneyStats['highest'] = null;
  for (let i = 0; i < len; i++) {
    const date = addDays(from, i);
    const amount = entries[date]?.money ?? null;
    daily.push({ date, amount });
    if (amount !== null) {
      total += amount;
      logged++;
      if (!highest || amount > highest.amount) highest = { date, amount };
    }
  }
  return {
    today: entries[today]?.money ?? null,
    monthTotal: total,
    dailyAverage: logged ? total / logged : null,
    highest,
    loggedDays: logged,
    daily,
  };
}

export interface WeightPoint {
  date: string;
  weight: number;
}

/** All weight entries, oldest first. */
export function weightSeries(entries: Entries): WeightPoint[] {
  return Object.values(entries)
    .filter((e): e is DayEntry & { weight: number } => e.weight !== null && e.weight !== undefined)
    .map((e) => ({ date: e.date, weight: e.weight }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** For each point, the mean of weights logged within that day and the 6 days before. */
export function movingAverage7(series: WeightPoint[]): WeightPoint[] {
  return series.map((p, i) => {
    let sum = 0;
    let n = 0;
    for (let j = i; j >= 0 && diffDays(series[j].date, p.date) <= 6; j--) {
      sum += series[j].weight;
      n++;
    }
    return { date: p.date, weight: Math.round((sum / n) * 10) / 10 };
  });
}

export interface WeightStats {
  latest: WeightPoint | null;
  /** latest − weight from 7 days before (nearest entry on/before that day) */
  changeVsWeek: number | null;
  /** latest − target (positive = still to lose) */
  toTarget: number | null;
}

export function weightStats(entries: Entries, target: number): WeightStats {
  const s = weightSeries(entries);
  const latest = s.length ? s[s.length - 1] : null;
  if (!latest) return { latest: null, changeVsWeek: null, toTarget: null };
  const ref = addDays(latest.date, -7);
  const before = [...s].reverse().find((p) => p.date <= ref) ?? null;
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    latest,
    changeVsWeek: before ? round(latest.weight - before.weight) : null,
    toTarget: round(latest.weight - target),
  };
}

export function perfectDays(entries: Entries): number {
  return Object.values(entries).filter(isPerfect).length;
}
