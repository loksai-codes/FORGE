import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Heading } from '../../src/components/Heading';
import { PillButton } from '../../src/components/PillButton';
import { Screen } from '../../src/components/Screen';
import { timeAgo } from '../../src/lib/dates';
import { formatKg, parseWeight } from '../../src/lib/format';
import { requestPermission, rescheduleReminders } from '../../src/notifications';
import { useForge } from '../../src/store';
import { SHEET_VIEW_URL, flushQueue, isConfigured, ping, restoreFromSheet } from '../../src/sync';
import { capsLabel, colors, fonts, fontSize, radius, spacing } from '../../src/theme';

const pad = (n: number) => String(n).padStart(2, '0');

export default function SettingsScreen() {
  const settings = useForge((s) => s.settings);
  const updateSettings = useForge((s) => s.updateSettings);
  const pending = useForge((s) => s.queue.length);
  const lastSyncAt = useForge((s) => s.lastSyncAt);
  const syncStatus = useForge((s) => s.syncStatus);
  const lastError = useForge((s) => s.lastError);
  const online = useForge((s) => s.online);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [, setTick] = useState(0);
  const configured = isConfigured();

  // Keep "Last synced 2 min ago" fresh.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  async function testConnection() {
    setTesting(true);
    setTestResult(null);
    const t0 = Date.now();
    try {
      await ping();
      setTestResult(`Connected · ${Date.now() - t0} ms`);
    } catch (e) {
      setTestResult(`Failed: ${(e as Error).message}`);
    } finally {
      setTesting(false);
    }
  }

  function confirmRestore() {
    Alert.alert(
      'Restore from Sheet?',
      'Downloads every day from your Google Sheet. For each day, the newer version (phone or sheet) is kept. Nothing is deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: async () => {
            setRestoring(true);
            try {
              const n = await restoreFromSheet();
              Alert.alert('Restored', `${n} ${n === 1 ? 'day' : 'days'} read from the Sheet.`);
            } catch (e) {
              Alert.alert('Restore failed', (e as Error).message);
            } finally {
              setRestoring(false);
            }
          },
        },
      ],
    );
  }

  async function toggleReminder(on: boolean) {
    if (on) {
      const ok = await requestPermission();
      if (!ok) {
        Alert.alert('Notifications are off', 'Allow notifications for FORGE in Android settings to get the daily reminder.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open settings', onPress: () => Linking.openSettings() },
        ]);
        return;
      }
    }
    await updateSettings({ reminderEnabled: on, notifAsked: true });
    await rescheduleReminders();
  }

  async function shiftTime(dh: number, dm: number) {
    const [h, m] = settings.reminderTime.split(':').map(Number);
    let total = (h * 60 + m + dh * 60 + dm) % 1440;
    if (total < 0) total += 1440;
    await updateSettings({ reminderTime: `${pad(Math.floor(total / 60))}:${pad(total % 60)}` });
    await rescheduleReminders();
  }

  const [hh, mm] = settings.reminderTime.split(':');

  return (
    <Screen>
      <Heading accent="Settings" />

      {/* Sheet connection */}
      <Section title="Google Sheet">
        <Row label="Status" value={!configured ? 'Not set up' : !online ? 'Offline' : syncStatus === 'error' ? 'Error' : 'Connected'} />
        <Row label="Last synced" value={lastSyncAt ? timeAgo(lastSyncAt) : 'Never'} />
        <Row label="Waiting to sync" value={`${pending} ${pending === 1 ? 'day' : 'days'}`} />
        {!configured && (
          <Text style={styles.help}>
            Add EXPO_PUBLIC_SHEET_URL and EXPO_PUBLIC_SHEET_TOKEN to .env, then restart Expo or rebuild the APK.
          </Text>
        )}
        {syncStatus === 'error' && lastError && <Text style={styles.help}>Last error: {lastError}</Text>}
        {testResult && <Text style={styles.result}>{testResult}</Text>}
        <View style={styles.buttons}>
          <PillButton label="Test connection" variant="outline" small loading={testing} disabled={!configured} onPress={testConnection} style={styles.flex} />
          <PillButton
            label="Sync now"
            variant="dark"
            small
            loading={syncStatus === 'syncing'}
            disabled={!configured}
            onPress={() => {
              useForge.getState().setSync({ failCount: 0 });
              flushQueue();
            }}
            style={styles.flex}
          />
        </View>
        <PillButton label="Restore from Sheet" variant="outline" small loading={restoring} disabled={!configured} onPress={confirmRestore} />
        <Pressable onPress={() => Linking.openURL(SHEET_VIEW_URL)} hitSlop={8} style={styles.linkWrap}>
          <Text style={styles.link}>Open Google Sheet ↗</Text>
        </Pressable>
      </Section>

      {/* Reminder */}
      <Section title="Daily reminder">
        <View style={styles.rowBetween}>
          <Text style={styles.label}>Remind me to check in</Text>
          <Switch
            value={settings.reminderEnabled}
            onValueChange={toggleReminder}
            trackColor={{ false: colors.line, true: colors.terracotta }}
            thumbColor={colors.ivory}
          />
        </View>
        <View style={[styles.rowBetween, !settings.reminderEnabled && styles.dim]}>
          <Text style={styles.label}>Time</Text>
          <View style={styles.time}>
            <Stepper value={hh} onMinus={() => shiftTime(-1, 0)} onPlus={() => shiftTime(1, 0)} label="hour" />
            <Text style={styles.timeColon}>:</Text>
            <Stepper value={mm} onMinus={() => shiftTime(0, -5)} onPlus={() => shiftTime(0, 5)} label="minutes" />
          </View>
        </View>
      </Section>

      {/* Weight */}
      <Section title="Weight">
        <WeightField
          label="Starting weight"
          value={settings.startWeight}
          onSave={(w) => updateSettings({ startWeight: w ?? undefined })}
          allowEmpty
        />
        <WeightField label="Target weight" value={settings.targetWeight} onSave={(w) => w != null && updateSettings({ targetWeight: w })} />
      </Section>

      <Text style={styles.version}>FORGE v{Constants.expoConfig?.version ?? '1.0.0'}</Text>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.caps}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.rowBetween}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function Stepper({ value, onMinus, onPlus, label }: { value: string; onMinus: () => void; onPlus: () => void; label: string }) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={onMinus} style={styles.stepBtn} accessibilityLabel={`Earlier ${label}`}>
        <Text style={styles.stepText}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable onPress={onPlus} style={styles.stepBtn} accessibilityLabel={`Later ${label}`}>
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

function WeightField({
  label,
  value,
  onSave,
  allowEmpty,
}: {
  label: string;
  value: number | undefined;
  onSave: (w: number | null) => void;
  allowEmpty?: boolean;
}) {
  const [text, setText] = useState(value != null ? formatKg(value) : '');
  const [error, setError] = useState(false);
  useEffect(() => setText(value != null ? formatKg(value) : ''), [value]);
  const commit = () => {
    const w = parseWeight(text);
    if (w === undefined || (w === null && !allowEmpty)) {
      setError(true);
      return;
    }
    setError(false);
    onSave(w);
  };
  return (
    <View style={styles.rowBetween}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.weightBox, error && styles.weightError]}>
        <TextInput
          value={text}
          onChangeText={setText}
          onEndEditing={commit}
          keyboardType="decimal-pad"
          placeholder="—"
          placeholderTextColor={colors.muted}
          style={styles.weightInput}
          maxLength={5}
          accessibilityLabel={label}
        />
        <Text style={styles.unit}>kg</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: spacing.sm, marginTop: spacing.sm },
  caps: { ...capsLabel, color: colors.muted },
  card: { borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, padding: spacing.md, gap: spacing.gap },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40, gap: spacing.gap },
  label: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.black },
  value: { fontFamily: fonts.sans, fontSize: fontSize.body, color: colors.muted },
  help: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.muted },
  result: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.terracotta },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  linkWrap: { minHeight: 40, justifyContent: 'center', alignItems: 'center' },
  link: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.terracotta },
  dim: { opacity: 0.4 },
  time: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeColon: { fontFamily: fonts.serif, fontSize: 26, color: colors.terracotta },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.ivoryDeep, borderRadius: radius.pill },
  stepBtn: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: fonts.sansMedium, fontSize: 20, color: colors.black },
  stepValue: { fontFamily: fonts.serif, fontSize: 24, color: colors.black, minWidth: 30, textAlign: 'center' },
  weightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ivoryDeep,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  weightError: { borderColor: colors.terracotta },
  weightInput: { fontFamily: fonts.serif, fontSize: 22, color: colors.black, minWidth: 56, textAlign: 'right', paddingVertical: 6 },
  unit: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.muted, marginLeft: 4 },
  version: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted, textAlign: 'center', marginVertical: spacing.lg },
});
