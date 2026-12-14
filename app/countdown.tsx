import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NumberSheet } from '../src/components/NumberSheet';
import { PillButton } from '../src/components/PillButton';
import { START_DATE, devIgnoreStart, isBeforeStart, istMidnightMs, todayKey } from '../src/lib/dates';
import { formatKg, parseWeight } from '../src/lib/format';
import { GOAL_COPY } from '../src/lib/goals';
import { useForge } from '../src/store';
import { capsLabel, colors, fonts, fontSize, radius, spacing } from '../src/theme';
import { GOAL_KEYS } from '../src/types';

const START_MS = istMidnightMs(START_DATE);
const pad = (n: number) => String(n).padStart(2, '0');

function remaining(now: number) {
  const ms = Math.max(0, START_MS - now);
  const totalMin = Math.ceil(ms / 60_000);
  return { d: Math.floor(totalMin / 1440), h: Math.floor((totalMin % 1440) / 60), m: totalMin % 60, done: ms === 0 };
}

export default function CountdownScreen() {
  const router = useRouter();
  const startWeight = useForge((s) => s.settings.startWeight);
  const updateSettings = useForge((s) => s.updateSettings);
  const [now, setNow] = useState(Date.now());
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const r = remaining(now);
  useEffect(() => {
    if (r.done) router.replace('/');
  }, [r.done, router]);

  // Opened directly after the start (or with the dev flag): go to the app.
  if (!isBeforeStart(todayKey(now)) && !devIgnoreStart()) return <Redirect href="/" />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Text style={styles.caps}>Starts 1 January 2027</Text>
        <Text style={styles.heading}>
          The new <Text style={styles.accent}>you</Text> starts in
        </Text>
        <View style={styles.timer} accessibilityLabel={`${r.d} days ${r.h} hours ${r.m} minutes`}>
          <Text style={styles.num}>{r.d}d</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.num}>{pad(r.h)}h</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.num}>{pad(r.m)}m</Text>
        </View>
        <View style={styles.pills}>
          {GOAL_KEYS.map((k) => (
            <View key={k} style={styles.pill}>
              <Text style={styles.pillText}>{GOAL_COPY[k].title}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.footer}>
        {startWeight != null && <Text style={styles.muted}>Starting weight: {formatKg(startWeight)} kg</Text>}
        <PillButton label={startWeight != null ? 'Change starting weight' : 'Set starting weight'} onPress={() => setEditing(true)} />
        {devIgnoreStart() && (
          <PillButton label="Open app (dev)" variant="outline" small onPress={() => router.replace('/')} />
        )}
      </View>
      <NumberSheet
        visible={editing}
        label="Day 0"
        title="Starting weight"
        unit="kg"
        initial={startWeight != null ? startWeight.toFixed(1) : ''}
        onClose={() => setEditing(false)}
        onSave={async (t) => {
          const w = parseWeight(t);
          if (w === undefined || w === null) return 'Weight must be between 30 and 200 kg.';
          await updateSettings({ startWeight: w });
          return null;
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.screen, gap: spacing.lg },
  caps: { ...capsLabel, color: colors.muted },
  heading: { fontFamily: fonts.serif, fontSize: fontSize.heading, color: colors.black, textAlign: 'center' },
  accent: { fontFamily: fonts.serifItalic, color: colors.terracotta },
  timer: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  num: { fontFamily: fonts.serif, fontSize: 56, color: colors.black },
  colon: { fontFamily: fonts.serif, fontSize: 48, color: colors.terracotta },
  pills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: spacing.sm },
  pill: { backgroundColor: colors.black, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  pillText: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.ivory },
  footer: { padding: spacing.screen, gap: spacing.gap, alignItems: 'stretch' },
  muted: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.muted, textAlign: 'center' },
});
