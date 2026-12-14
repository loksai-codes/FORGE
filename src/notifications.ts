import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';
import { START_DATE, addDays, dayNumber, devIgnoreStart, istMidnightMs, todayKey } from './lib/dates';
import { useForge } from './store';

const CHANNEL_ID = 'daily-reminder';
/** Day N changes daily, so we schedule one notification per day ahead (refreshed on every app open). */
const DAYS_AHEAD = 30;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Daily check-in reminder',
    importance: Notifications.AndroidImportance.HIGH,
  });
}

export async function hasPermission(): Promise<boolean> {
  const p = await Notifications.getPermissionsAsync();
  return p.granted;
}

export async function requestPermission(): Promise<boolean> {
  await ensureChannel();
  const p = await Notifications.requestPermissionsAsync();
  return p.granted;
}

function parseTime(t: string): { h: number; m: number } {
  const [h, m] = t.split(':').map(Number);
  return { h: Number.isFinite(h) ? h : 21, m: Number.isFinite(m) ? m : 30 };
}

/** Cancel and re-create the next DAYS_AHEAD reminders ("Lock in Day N. Check in now."). */
export async function rescheduleReminders(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const { reminderEnabled, reminderTime } = useForge.getState().settings;
    if (!reminderEnabled || !(await hasPermission())) return;
    await ensureChannel();
    const { h, m } = parseTime(reminderTime);
    const now = Date.now();
    const today = todayKey(now);
    for (let i = 0; i < DAYS_AHEAD; i++) {
      const date = addDays(today, i);
      if (date < START_DATE && !devIgnoreStart()) continue;
      const at = istMidnightMs(date) + (h * 60 + m) * 60_000;
      if (at <= now + 30_000) continue;
      // Skip today's reminder if today is already logged.
      if (i === 0 && useForge.getState().entries[today]) continue;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'FORGE',
          body: `Lock in Day ${Math.max(1, dayNumber(date))}. Check in now.`,
          data: { url: '/checkin' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: at,
          channelId: CHANNEL_ID,
        },
      });
    }
  } catch {
    // Reminders are a nice-to-have; never crash the app over them.
  }
}

/** Politely ask once (after the first save) whether to turn on the daily reminder. */
export function maybeAskForReminder() {
  const { settings, updateSettings } = useForge.getState();
  if (settings.notifAsked) return;
  updateSettings({ notifAsked: true });
  Alert.alert(
    'Daily reminder?',
    `FORGE can remind you at ${settings.reminderTime} each night to check in. You can change this in Settings.`,
    [
      { text: 'Not now', style: 'cancel', onPress: () => updateSettings({ reminderEnabled: false }) },
      {
        text: 'Remind me',
        onPress: async () => {
          const ok = await requestPermission();
          await updateSettings({ reminderEnabled: ok });
          await rescheduleReminders();
        },
      },
    ],
  );
}
