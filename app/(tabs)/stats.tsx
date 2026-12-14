import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { DayDetailSheet } from '../../src/components/DayDetailSheet';
import { EmptyState } from '../../src/components/EmptyState';
import { Heading } from '../../src/components/Heading';
import { Heatmap, HeatmapLegend } from '../../src/components/Heatmap';
import { Flame } from '../../src/components/icons';
import { Screen } from '../../src/components/Screen';
import { START_DATE, dayNumber, formatMonth, monthKey, todayKey } from '../../src/lib/dates';
import { GOAL_COPY } from '../../src/lib/goals';
import { bestStreak, currentStreak, monthConsistency, perfectDays } from '../../src/lib/stats';
import { useForge } from '../../src/store';
import { capsLabel, colors, fonts, fontSize, radius, spacing } from '../../src/theme';
import { GOAL_KEYS } from '../../src/types';

export default function StatsScreen() {
  const entries = useForge((s) => s.entries);
  const [selected, setSelected] = useState<string | null>(null);
  const today = todayKey();
  const year = Math.max(Number(START_DATE.slice(0, 4)), Number(today.slice(0, 4)));
  const month = monthKey(today);
  const logged = Object.keys(entries).length;

  return (
    <Screen>
      <Heading before="Your" accent="Streaks" />
      {logged === 0 && <EmptyState />}

      {/* Heatmap */}
      <View style={styles.section}>
        <Text style={styles.caps}>{year}</Text>
        <Heatmap year={year} entries={entries} onSelect={setSelected} />
        <HeatmapLegend />
      </View>

      {/* Streak cards */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.streaks}>
        {GOAL_KEYS.map((k) => (
          <View key={k} style={styles.streakCard}>
            <Text style={styles.streakName} numberOfLines={2}>
              {GOAL_COPY[k].title}
            </Text>
            <View style={styles.streakRow}>
              <Text style={styles.streakNum}>{currentStreak(entries, k, today)}</Text>
              <Flame size={22} />
            </View>
            <Text style={styles.streakBest}>Best {bestStreak(entries, k)}</Text>
          </View>
        ))}
      </ScrollView>

      {/* This month */}
      <View style={styles.section}>
        <Text style={styles.caps}>This month · {formatMonth(month)}</Text>
        {GOAL_KEYS.map((k) => {
          const pct = Math.round(monthConsistency(entries, k, month, today) * 100);
          return (
            <View key={k} style={styles.barRow}>
              <Text style={styles.barLabel}>{GOAL_COPY[k].short}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.barPct}>{pct}%</Text>
            </View>
          );
        })}
      </View>

      {/* Summary */}
      <View style={styles.summary}>
        <Summary label="Perfect days" value={perfectDays(entries)} />
        <Summary label="Days logged" value={logged} />
        <Summary label="Current day" value={Math.max(0, dayNumber(today))} />
      </View>

      <DayDetailSheet date={selected} entry={selected ? entries[selected] : undefined} onClose={() => setSelected(null)} />
    </Screen>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryNum}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm, marginTop: spacing.sm },
  caps: { ...capsLabel, color: colors.muted },
  streaks: { gap: spacing.gap, paddingVertical: spacing.sm },
  streakCard: {
    width: 150,
    backgroundColor: colors.black,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  streakName: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.ivory, minHeight: 38 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streakNum: { fontFamily: fonts.serif, fontSize: fontSize.display, color: colors.terracotta, lineHeight: 58 },
  streakBest: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.ivoryMuted },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.gap, minHeight: 28 },
  barLabel: { width: 92, fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.black },
  barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.ivoryDeep, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: colors.terracotta },
  barPct: { width: 40, textAlign: 'right', fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.muted },
  summary: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: colors.line,
    paddingTop: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: 2 },
  summaryNum: { fontFamily: fonts.serif, fontSize: fontSize.heading, color: colors.black },
  summaryLabel: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted },
});
