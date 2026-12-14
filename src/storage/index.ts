import AsyncStorage from '@react-native-async-storage/async-storage';
import { DayEntry, STORAGE_KEYS, Settings } from '../types';

export const DEFAULT_SETTINGS: Settings = {
  reminderTime: '21:30',
  reminderEnabled: true,
  targetWeight: 65,
  notifAsked: false,
};

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const loadEntries = () => readJSON<Record<string, DayEntry>>(STORAGE_KEYS.entries, {});
export const saveEntries = (e: Record<string, DayEntry>) => writeJSON(STORAGE_KEYS.entries, e);

export const loadQueue = () => readJSON<string[]>(STORAGE_KEYS.queue, []);
export const saveQueue = (q: string[]) => writeJSON(STORAGE_KEYS.queue, q);

export async function loadSettings(): Promise<Settings> {
  const s = await readJSON<Partial<Settings>>(STORAGE_KEYS.settings, {});
  return { ...DEFAULT_SETTINGS, ...s };
}
export const saveSettings = (s: Settings) => writeJSON(STORAGE_KEYS.settings, s);

export const loadLastSyncAt = () => readJSON<number | null>(STORAGE_KEYS.lastSyncAt, null);
export const saveLastSyncAt = (ms: number) => writeJSON(STORAGE_KEYS.lastSyncAt, ms);
