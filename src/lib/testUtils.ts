import { DayEntry, GOAL_KEYS, GoalKey } from '../types';

/** Build an entry for tests. `true` = all goals done; or list the done goals. */
export function mk(date: string, done: true | GoalKey[] = [], extra: Partial<DayEntry> = {}): DayEntry {
  const list = done === true ? GOAL_KEYS : done;
  const goals = Object.fromEntries(GOAL_KEYS.map((k) => [k, list.includes(k)])) as Record<GoalKey, boolean>;
  return { date, goals, money: null, weight: null, note: '', updatedAt: 1, synced: true, ...extra };
}

export function toMap(list: DayEntry[]): Record<string, DayEntry> {
  return Object.fromEntries(list.map((e) => [e.date, e]));
}
