/**
 * Sync flow: offline save stays queued; back online it syncs; failures keep data;
 * an edit made while a request is in flight stays queued.
 */
process.env.EXPO_PUBLIC_SHEET_URL = 'https://script.google.com/macros/s/test/exec';
process.env.EXPO_PUBLIC_SHEET_TOKEN = 'secret';

// require (not import) so the env vars above are set before the sync client reads them.
/* eslint-disable @typescript-eslint/no-require-imports */
const netinfoModule = require('@react-native-community/netinfo');
const NetInfo = netinfoModule.default ?? netinfoModule;
const { useForge } = require('../src/store') as typeof import('../src/store');
const { flushQueue } = require('../src/sync') as typeof import('../src/sync');

const D = '2027-01-05';
const fetchMock = jest.fn();
(globalThis as unknown as { fetch: unknown }).fetch = fetchMock;
const reply = (body: unknown) => Promise.resolve({ status: 200, text: () => Promise.resolve(JSON.stringify(body)) });
const setOnline = (on: boolean) =>
  (NetInfo.fetch as jest.Mock).mockResolvedValue({ isConnected: on, isInternetReachable: on });

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
  fetchMock.mockReset();
  useForge.setState({ entries: {}, queue: [], failCount: 0, syncStatus: 'idle', ready: true });
});
afterEach(() => jest.useRealTimers());

it('offline: saves locally, keeps it queued, sends nothing', async () => {
  setOnline(false);
  await useForge.getState().saveDay(D, { goals: { amazon: true } });
  await flushQueue();
  expect(fetchMock).not.toHaveBeenCalled();
  expect(useForge.getState().queue).toEqual([D]);
  expect(useForge.getState().entries[D].synced).toBe(false);
  expect(useForge.getState().syncStatus).toBe('offline');
});

it('back online: pushes the queued day once and marks it synced', async () => {
  setOnline(true);
  await useForge.getState().saveDay(D, { goals: { amazon: true }, money: 50 });
  fetchMock.mockImplementation(() => reply({ ok: true, saved: [D], skipped: [] }));
  await flushQueue();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe(process.env.EXPO_PUBLIC_SHEET_URL);
  const body = JSON.parse(init.body);
  expect(body).toMatchObject({ token: 'secret', action: 'upsert' });
  expect(body.entries[0]).not.toHaveProperty('synced');
  expect(useForge.getState().queue).toEqual([]);
  expect(useForge.getState().entries[D].synced).toBe(true);
});

it('failure: keeps the entry and the queue, counts the failure', async () => {
  setOnline(true);
  await useForge.getState().saveDay(D, { goals: { noFap: true } });
  fetchMock.mockImplementation(() => Promise.reject(new Error('Network request failed')));
  await flushQueue();
  expect(useForge.getState().entries[D]).toBeDefined();
  expect(useForge.getState().queue).toEqual([D]);
  expect(useForge.getState().failCount).toBe(1);
  expect(useForge.getState().syncStatus).toBe('error');
});

it('server error response is a failure, not a success', async () => {
  setOnline(true);
  await useForge.getState().saveDay(D, {});
  fetchMock.mockImplementation(() => reply({ ok: false, error: 'unauthorized' }));
  await flushQueue();
  expect(useForge.getState().queue).toEqual([D]);
  expect(useForge.getState().lastError).toBe('unauthorized');
});

it('an edit made during the request stays queued and is sent next', async () => {
  setOnline(true);
  await useForge.getState().saveDay(D, { money: 10 });
  let calls = 0;
  fetchMock.mockImplementation(async () => {
    calls++;
    if (calls === 1) await useForge.getState().saveDay(D, { money: 99 }); // user edits mid-flight
    return reply({ ok: true, saved: [D], skipped: [] }).then((r) => r);
  });
  await flushQueue();
  expect(calls).toBe(2); // the newer version was sent too
  const second = JSON.parse(fetchMock.mock.calls[1][1].body);
  expect(second.entries[0].money).toBe(99);
  expect(useForge.getState().entries[D]).toMatchObject({ money: 99, synced: true });
  expect(useForge.getState().queue).toEqual([]);
});
