/**
 * Smoke tests: every screen renders with and without data, and saving works offline.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import CheckinScreen from '../app/checkin';
import CountdownScreen from '../app/countdown';
import MoneyScreen from '../app/(tabs)/money';
import SettingsScreen from '../app/(tabs)/settings';
import StatsScreen from '../app/(tabs)/stats';
import TodayScreen from '../app/(tabs)/index';
import WeightScreen from '../app/(tabs)/weight';
import { mk, toMap } from '../src/lib/testUtils';
import { addDays, todayKey } from '../src/lib/dates';
import { useForge } from '../src/store';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
  Redirect: () => null,
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaView: View,
    SafeAreaProvider: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

const today = todayKey();
const sample = toMap([
  mk(addDays(today, -2), true, { money: 120, weight: 72.4, note: 'good day' }),
  mk(addDays(today, -1), ['noFap', 'amazon'], { money: 0, weight: 72.1 }),
  mk(today, ['noFap'], { money: 300, weight: 71.9 }),
]);

beforeEach(() => {
  useForge.setState({ entries: {}, queue: [], ready: true, toast: null, failCount: 0, online: true });
});

const screens = { TodayScreen, StatsScreen, MoneyScreen, WeightScreen, SettingsScreen, CheckinScreen, CountdownScreen };

describe.each(Object.entries(screens))('%s', (_name, Screen) => {
  it('renders empty', async () => {
    await render(<Screen />);
  });
  it('renders with data', async () => {
    useForge.setState({ entries: sample });
    await render(<Screen />);
  });
});

it('Today: toggling a goal and saving stores the day and queues it for sync', async () => {
  await render(<TodayScreen />);
  await fireEvent.press(screen.getByLabelText('Get into Amazon'));
  await fireEvent.changeText(screen.getByLabelText('Weight in kilograms'), '71.3');
  await fireEvent.press(screen.getByText('Save Today'));
  const saved = useForge.getState().entries[today];
  expect(saved.goals.amazon).toBe(true);
  expect(saved.weight).toBe(71.3);
  expect(saved.synced).toBe(false);
  expect(useForge.getState().queue).toContain(today);
});

it('Today: rejects an invalid weight and saves nothing', async () => {
  await render(<TodayScreen />);
  await fireEvent.changeText(screen.getByLabelText('Weight in kilograms'), '500');
  await fireEvent.press(screen.getByText('Save Today'));
  expect(useForge.getState().entries[today]).toBeUndefined();
  screen.getByText('Weight must be between 30 and 200 kg.');
});

it('no banned words in rendered text', async () => {
  useForge.setState({ entries: sample });
  const banned = /strength training|\bgym\b|workout|lifting|\breps\b|\bDSA\b|data structures|algorithms|leetcode|system design/i;
  for (const S of Object.values(screens)) {
    const { toJSON, unmount } = await render(<S />);
    expect(JSON.stringify(toJSON())).not.toMatch(banned);
    await unmount();
  }
});
