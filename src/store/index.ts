import { create } from 'zustand';
import { applySynced, enqueue, mergeRemote } from '../sync/merge';
import {
  DEFAULT_SETTINGS,
  loadEntries,
  loadLastSyncAt,
  loadQueue,
  loadSettings,
  saveEntries,
  saveLastSyncAt,
  saveQueue,
  saveSettings,
} from '../storage';
import { DayEntry, GOAL_KEYS, GoalKey, RemoteEntry, Settings } from '../types';
import { NOTE_MAX } from '../lib/format';

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'offline';

export interface DayInput {
  goals?: Partial<Record<GoalKey, boolean>>;
  money?: number | null;
  weight?: number | null;
  note?: string;
}

interface ForgeState {
  ready: boolean;
  entries: Record<string, DayEntry>;
  queue: string[];
  settings: Settings;
  lastSyncAt: number | null;
  syncStatus: SyncStatus;
  failCount: number;
  lastError: string | null;
  online: boolean;
  toast: string | null;

  init: () => Promise<void>;
  saveDay: (date: string, input: DayInput) => Promise<DayEntry>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  markSynced: (confirmed: { date: string; updatedAt: number }[]) => Promise<void>;
  applyRemote: (remote: RemoteEntry[]) => Promise<void>;
  dropFromQueue: (dates: string[]) => Promise<void>;
  setSync: (p: Partial<Pick<ForgeState, 'syncStatus' | 'failCount' | 'lastError' | 'online'>>) => void;
  setLastSyncAt: (ms: number) => Promise<void>;
  showToast: (msg: string | null) => void;
}

export const emptyGoals = (): Record<GoalKey, boolean> =>
  Object.fromEntries(GOAL_KEYS.map((k) => [k, false])) as Record<GoalKey, boolean>;

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useForge = create<ForgeState>((set, get) => ({
  ready: false,
  entries: {},
  queue: [],
  settings: DEFAULT_SETTINGS,
  lastSyncAt: null,
  syncStatus: 'idle',
  failCount: 0,
  lastError: null,
  online: true,
  toast: null,

  init: async () => {
    const [entries, queue, settings, lastSyncAt] = await Promise.all([
      loadEntries(),
      loadQueue(),
      loadSettings(),
      loadLastSyncAt(),
    ]);
    // Safety net: every unsynced entry must be queued.
    const unsynced = Object.values(entries).filter((e) => !e.synced).map((e) => e.date);
    const fullQueue = enqueue(queue, ...unsynced);
    if (fullQueue.length !== queue.length) await saveQueue(fullQueue);
    set({ entries, queue: fullQueue, settings, lastSyncAt, ready: true });
  },

  saveDay: async (date, input) => {
    const prev = get().entries[date];
    const entry: DayEntry = {
      date,
      goals: { ...emptyGoals(), ...prev?.goals, ...input.goals },
      money: input.money !== undefined ? input.money : (prev?.money ?? null),
      weight: input.weight !== undefined ? input.weight : (prev?.weight ?? null),
      note: (input.note !== undefined ? input.note : (prev?.note ?? '')).slice(0, NOTE_MAX),
      // strictly increasing so a quick re-save always wins
      updatedAt: Math.max(Date.now(), (prev?.updatedAt ?? 0) + 1),
      synced: false,
    };
    const entries = { ...get().entries, [date]: entry };
    const queue = enqueue(get().queue, date);
    set({ entries, queue });
    await Promise.all([saveEntries(entries), saveQueue(queue)]);
    return entry;
  },

  updateSettings: async (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    await saveSettings(settings);
  },

  markSynced: async (confirmed) => {
    const { entries, queue } = applySynced(get().entries, get().queue, confirmed);
    set({ entries, queue });
    await Promise.all([saveEntries(entries), saveQueue(queue)]);
  },

  applyRemote: async (remote) => {
    const { entries, push } = mergeRemote(get().entries, remote);
    const queue = enqueue(get().queue, ...push);
    set({ entries, queue });
    await Promise.all([saveEntries(entries), saveQueue(queue)]);
  },

  dropFromQueue: async (dates) => {
    const queue = get().queue.filter((d) => !dates.includes(d));
    set({ queue });
    await saveQueue(queue);
  },

  setSync: (p) => set(p),

  setLastSyncAt: async (ms) => {
    set({ lastSyncAt: ms });
    await saveLastSyncAt(ms);
  },

  showToast: (msg) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: msg });
    if (msg) toastTimer = setTimeout(() => set({ toast: null }), 3000);
  },
}));
