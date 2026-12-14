/**
 * Runs apps-script/Code.gs against an in-memory fake Sheet to verify:
 * one row per date, edits update the same row, newer updatedAt wins, token required.
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';

type Cell = string | number | boolean;

function makeSheet() {
  const rows: Cell[][] = [];
  const range = (r: number, c: number, nr: number, nc: number) => ({
    setValues(v: Cell[][]) {
      for (let i = 0; i < nr; i++) {
        rows[r - 1 + i] = rows[r - 1 + i] ?? [];
        for (let j = 0; j < nc; j++) {
          let val = v[i][j];
          if (typeof val === 'string' && val.startsWith("'")) val = val.slice(1); // Sheets quote prefix
          rows[r - 1 + i][c - 1 + j] = val;
        }
      }
      return this;
    },
    getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => rows[r - 1 + i]?.[c - 1 + j] ?? '')),
    getDisplayValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => String(rows[r - 1 + i]?.[c - 1 + j] ?? ''))),
    setNumberFormat() { return this; },
    setFontWeight() { return this; },
  });
  const sheet = {
    rows,
    getLastRow: () => rows.length,
    getRange: (a: number | string, c = 1, nr = 1, nc = 1) => (typeof a === 'string' ? range(1, 1, 0, 0) : range(a, c, nr, nc)),
    setFrozenRows() {},
    setName() { return sheet; },
  };
  return sheet;
}

function load() {
  const sheet = makeSheet();
  const ctx: Record<string, unknown> = {
    SpreadsheetApp: { openById: () => ({ getSheetByName: (n: string) => (n === 'DailyLog' ? sheet : null), insertSheet: () => sheet }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'tok' }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { createTextOutput: (s: string) => ({ setMimeType: () => JSON.parse(s) }), MimeType: { JSON: 'json' } },
    Logger: { log() {} },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx);
  (ctx.setup as () => void)();
  const post = (body: unknown) => (ctx.doPost as (e: unknown) => any)({ postData: { contents: JSON.stringify(body) } });
  const get = (p: Record<string, string>) => (ctx.doGet as (e: unknown) => any)({ parameter: p });
  return { sheet, post, get };
}

const goals = (on: boolean) => ({ amazon: on, leanBody: on, accent: on, noDelivery: on, noJunk: on, noFap: on });
const entry = (date: string, updatedAt: number, extra = {}) => ({ date, goals: goals(true), money: 100, weight: 70.5, note: 'hi', updatedAt, ...extra });

it('rejects a wrong token', () => {
  const { post, get } = load();
  expect(post({ token: 'nope', action: 'upsert', entries: [] })).toEqual({ ok: false, error: 'unauthorized' });
  expect(get({ token: 'nope', action: 'all' })).toEqual({ ok: false, error: 'unauthorized' });
});

it('one row per date; editing updates the same row', () => {
  const { sheet, post } = load();
  post({ token: 'tok', action: 'upsert', entries: [entry('2027-01-01', 1), entry('2027-01-02', 1)] });
  post({ token: 'tok', action: 'upsert', entries: [entry('2027-01-01', 2, { money: 5 })] });
  post({ token: 'tok', action: 'upsert', entries: [entry('2027-01-01', 2, { money: 5 })] }); // retry, same version
  expect(sheet.rows.length).toBe(3); // header + 2 days
  expect(sheet.rows[1][0]).toBe('2027-01-01');
  expect(sheet.rows[1][8]).toBe(5);
  expect(sheet.rows[1][7]).toBe(6); // score
});

it('older updates are skipped (newer wins)', () => {
  const { sheet, post } = load();
  post({ token: 'tok', action: 'upsert', entries: [entry('2027-01-01', 10, { money: 999 })] });
  const res = post({ token: 'tok', action: 'upsert', entries: [entry('2027-01-01', 5, { money: 1 })] });
  expect(res).toEqual({ ok: true, saved: [], skipped: ['2027-01-01'] });
  expect(sheet.rows[1][8]).toBe(999);
});

it('duplicate dates inside one batch do not create two rows', () => {
  const { sheet, post } = load();
  post({ token: 'tok', action: 'upsert', entries: [entry('2027-01-03', 1), entry('2027-01-03', 2)] });
  expect(sheet.rows.filter((r) => r[0] === '2027-01-03').length).toBe(1);
});

it('round-trips through action=all, including formula-like notes', () => {
  const { post, get } = load();
  post({ token: 'tok', action: 'upsert', entries: [entry('2027-01-04', 7, { money: null, note: '=SUM(1)' })] });
  const res = get({ token: 'tok', action: 'all' });
  expect(res.ok).toBe(true);
  expect(res.entries).toEqual([
    { date: '2027-01-04', goals: goals(true), money: null, weight: 70.5, note: '=SUM(1)', updatedAt: 7 },
  ]);
  expect(get({ token: 'tok', action: 'ping' }).ok).toBe(true);
});
