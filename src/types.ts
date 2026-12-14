export type GoalKey = 'amazon' | 'leanBody' | 'accent' | 'noDelivery' | 'noJunk' | 'noFap';

/** Fixed goal order, used everywhere. */
export const GOAL_KEYS: readonly GoalKey[] = [
  'amazon',
  'leanBody',
  'accent',
  'noDelivery',
  'noJunk',
  'noFap',
] as const;

export interface DayEntry {
  date: string; // 'YYYY-MM-DD' in Asia/Kolkata — primary key
  goals: Record<GoalKey, boolean>;
  money: number | null; // INR, >= 0
  weight: number | null; // kg, 1 decimal, 30–200
  note: string; // optional, max 200 chars
  updatedAt: number; // epoch ms, set on every local save
  synced: boolean; // false until the sheet confirms
}

/** Entry as stored in / returned by the Google Sheet. */
export type RemoteEntry = Omit<DayEntry, 'synced'>;

export interface Settings {
  reminderTime: string; // 'HH:mm', default '21:30'
  reminderEnabled: boolean;
  startWeight?: number;
  targetWeight: number; // default 65
  notifAsked: boolean; // asked for notification permission once
}

/** AsyncStorage keys. */
export const STORAGE_KEYS = {
  entries: 'forge:entries', // Record<date, DayEntry>
  queue: 'forge:queue', // string[] of dates waiting to sync
  settings: 'forge:settings', // Settings
  lastSyncAt: 'forge:lastSyncAt', // epoch ms
} as const;
