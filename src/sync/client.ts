import { DayEntry, RemoteEntry } from '../types';

/** Read at build time (must be referenced literally for Expo to inline them). */
const SHEET_URL = process.env.EXPO_PUBLIC_SHEET_URL ?? '';
const SHEET_TOKEN = process.env.EXPO_PUBLIC_SHEET_TOKEN ?? '';

export const SHEET_VIEW_URL =
  'https://docs.google.com/spreadsheets/d/1XMkHL1wEMCFZATe2xB0FYGmdy7rnewF0Ar38_LFIV8o/edit';

export function isConfigured(): boolean {
  return /^https:\/\//.test(SHEET_URL) && SHEET_TOKEN.length > 0;
}

export class SyncError extends Error {}

const TIMEOUT_MS = 20000;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    // Apps Script replies with a 302 redirect; fetch follows it.
    const res = await fetch(url, { ...init, signal: ctrl.signal, redirect: 'follow' });
    const text = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      throw new SyncError(`Unexpected response (HTTP ${res.status})`);
    }
    const body = data as { ok?: boolean; error?: string };
    if (!body.ok) throw new SyncError(body.error ?? 'unknown_error');
    return data as T;
  } catch (e) {
    if (e instanceof SyncError) throw e;
    if ((e as Error)?.name === 'AbortError') throw new SyncError('timeout');
    throw new SyncError((e as Error)?.message ?? 'network_error');
  } finally {
    clearTimeout(timer);
  }
}

const getUrl = (action: string) =>
  `${SHEET_URL}?action=${action}&token=${encodeURIComponent(SHEET_TOKEN)}`;

export function upsert(entries: DayEntry[]) {
  const payload = entries.map(({ synced: _s, ...e }) => e);
  return request<{ ok: true; saved: string[]; skipped: string[] }>(SHEET_URL, {
    method: 'POST',
    // text/plain avoids a CORS preflight; body is JSON.
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ token: SHEET_TOKEN, action: 'upsert', entries: payload }),
  });
}

export function fetchAll() {
  return request<{ ok: true; entries: RemoteEntry[] }>(getUrl('all'));
}

export function ping() {
  return request<{ ok: true; time: number }>(getUrl('ping'));
}
