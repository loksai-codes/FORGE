import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { AppState } from 'react-native';
import { isDateKey } from '../lib/dates';
import { useForge } from '../store';
import { RemoteEntry } from '../types';
import { fetchAll, isConfigured, upsert } from './client';

export { isConfigured, ping, SHEET_VIEW_URL } from './client';

const BATCH = 50;
const BACKOFF_MS = [5_000, 30_000, 120_000, 600_000];

let running = false; // single-run lock
let retryTimer: ReturnType<typeof setTimeout> | null = null;

const isOnline = (s: NetInfoState) => s.isConnected !== false && s.isInternetReachable !== false;

function scheduleRetry(failCount: number) {
  if (retryTimer) clearTimeout(retryTimer);
  const delay = BACKOFF_MS[Math.min(failCount - 1, BACKOFF_MS.length - 1)];
  retryTimer = setTimeout(() => {
    retryTimer = null;
    flushQueue();
  }, delay);
}

/** Push queued dates to the sheet. Never deletes local data. */
export async function flushQueue(): Promise<void> {
  if (running || !isConfigured()) return;
  const store = useForge.getState;
  if (!store().queue.length) return;
  running = true;
  try {
    const net = await NetInfo.fetch();
    if (!isOnline(net)) {
      store().setSync({ syncStatus: 'offline', online: false });
      return;
    }
    store().setSync({ syncStatus: 'syncing', online: true });

    let sheetHadNewer = false;
    // Loop until the queue is empty (new saves during a flush are picked up too).
    for (let guard = 0; guard < 50; guard++) {
      const { queue, entries } = store();
      const dates = queue.slice(0, BATCH);
      if (!dates.length) break;
      const batch = dates.map((d) => entries[d]).filter((e) => !!e);
      const sent = batch.map((e) => ({ date: e.date, updatedAt: e.updatedAt }));
      // A queued date with no entry (should not happen) has nothing to send: drop it.
      const missing = dates.filter((d) => !entries[d]);
      if (missing.length) await store().dropFromQueue(missing);
      if (!batch.length) continue;

      const res = await upsert(batch);
      // saved → written; skipped → the sheet already holds a newer version (pull with Restore).
      const ok = new Set([...res.saved, ...res.skipped]);
      await store().markSynced(sent.filter((s) => ok.has(s.date)));
      if (res.skipped.length) sheetHadNewer = true;
      if (!res.saved.length && !res.skipped.length) break; // nothing accepted; avoid a tight loop
    }

    // The sheet held a newer version of some day (edited elsewhere): pull it so the phone shows it.
    if (sheetHadNewer) {
      const all = await fetchAll();
      await store().applyRemote(all.entries ?? []);
    }

    await store().setLastSyncAt(Date.now());
    store().setSync({ syncStatus: 'idle', failCount: 0, lastError: null });
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  } catch (e) {
    const failCount = store().failCount + 1;
    store().setSync({ syncStatus: 'error', failCount, lastError: (e as Error).message });
    scheduleRetry(failCount);
  } finally {
    running = false;
  }
}

/** Fire-and-forget flush. */
export function requestSync() {
  flushQueue().catch(() => {});
}

/** Pull every row from the sheet and merge (newer updatedAt wins); push local-newer back. */
export async function restoreFromSheet(): Promise<number> {
  const res = await fetchAll();
  const remote = (res.entries ?? []).filter(
    (r: RemoteEntry) => r && isDateKey(r.date) && typeof r.updatedAt === 'number' && r.goals,
  );
  await useForge.getState().applyRemote(remote);
  await useForge.getState().setLastSyncAt(Date.now());
  requestSync();
  return remote.length;
}

/** Wire up triggers: app start, foreground, back online. Returns cleanup. */
export function startSync(): () => void {
  const store = useForge.getState;

  // First launch with empty local storage → auto-restore.
  if (isConfigured() && Object.keys(store().entries).length === 0) {
    restoreFromSheet().catch(() => requestSync());
  } else {
    requestSync();
  }

  let wasOnline = true;
  const unsubNet = NetInfo.addEventListener((s) => {
    const online = isOnline(s);
    store().setSync({ online });
    if (online && !wasOnline) {
      store().setSync({ failCount: 0 });
      requestSync();
    }
    if (!online && store().syncStatus === 'syncing') store().setSync({ syncStatus: 'offline' });
    wasOnline = online;
  });

  const appSub = AppState.addEventListener('change', (state) => {
    if (state === 'active') requestSync();
  });

  return () => {
    unsubNet();
    appSub.remove();
    if (retryTimer) clearTimeout(retryTimer);
  };
}
