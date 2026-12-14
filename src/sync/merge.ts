import { DayEntry, RemoteEntry } from '../types';

type Entries = Record<string, DayEntry>;

/** Add dates to the queue without duplicates (keeps order). */
export function enqueue(queue: string[], ...dates: string[]): string[] {
  const out = [...queue];
  for (const d of dates) if (!out.includes(d)) out.push(d);
  return out;
}

/**
 * After the sheet confirms dates: mark them synced and drop them from the queue,
 * but ONLY if the local entry has not changed since it was sent
 * (same updatedAt). A newer local edit stays queued.
 */
export function applySynced(
  entries: Entries,
  queue: string[],
  confirmed: { date: string; updatedAt: number }[],
): { entries: Entries; queue: string[] } {
  const next = { ...entries };
  const done = new Set<string>();
  for (const { date, updatedAt } of confirmed) {
    const local = next[date];
    if (local && local.updatedAt === updatedAt) {
      next[date] = { ...local, synced: true };
      done.add(date);
    }
  }
  return { entries: next, queue: queue.filter((d) => !done.has(d)) };
}

/**
 * Restore merge: keep whichever of local/remote has the larger updatedAt.
 * Returns dates whose local copy is newer (or missing remotely) so they get pushed.
 */
export function mergeRemote(local: Entries, remote: RemoteEntry[]): { entries: Entries; push: string[] } {
  const entries = { ...local };
  const push: string[] = [];
  const seen = new Set<string>();
  for (const r of remote) {
    seen.add(r.date);
    const l = entries[r.date];
    if (!l || r.updatedAt > l.updatedAt) {
      entries[r.date] = { ...r, synced: true };
    } else if (l.updatedAt > r.updatedAt) {
      push.push(r.date);
    } else if (!l.synced) {
      entries[r.date] = { ...l, synced: true };
    }
  }
  for (const d of Object.keys(local)) if (!seen.has(d)) push.push(d);
  return { entries, push };
}
