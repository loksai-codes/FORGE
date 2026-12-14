import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Chips } from '../../src/components/Chips';
import { Arrow, Plus } from '../../src/components/icons';
import { LineChart } from '../../src/components/LineChart';
import { NumberSheet } from '../../src/components/NumberSheet';
import { Screen } from '../../src/components/Screen';
import { addDays, formatShort, todayKey, weekdayShort } from '../../src/lib/dates';
import { formatKg, parseWeight } from '../../src/lib/format';
import { movingAverage7, weightSeries, weightStats } from '../../src/lib/stats';
import { useForge } from '../../src/store';
import { requestSync } from '../../src/sync';
import { capsLabel, colors, fonts, fontSize, radius, spacing } from '../../src/theme';

type Range = 'week' | 'month' | 'year';
const RANGE_DAYS: Record<Range, number> = { week: 7, month: 30, year: 365 };

export default function WeightScreen() {
  const entries = useForge((s) => s.entries);
  const target = useForge((s) => s.settings.targetWeight);
  const saveDay = useForge((s) => s.saveDay);
  const online = useForge((s) => s.online);
  const showToast = useForge((s) => s.showToast);
  const [range, setRange] = useState<Range>('month');
  const [adding, setAdding] = useState(false);

  const today = todayKey();
  const series = weightSeries(entries);
  const avg = movingAverage7(series);
  const stats = weightStats(entries, target);
  const from = addDays(today, -(RANGE_DAYS[range] - 1));
  const inRange = series.filter((p) => p.date >= from);
  const avgInRange = avg.filter((p) => p.date >= from);
  const recent = [...series].reverse().slice(0, 12);
  const todayWeight = entries[today]?.weight;

  return (
    <View style={styles.flex}>
      <Screen>
        <View style={styles.hero}>
          <Text style={styles.big}>
            {stats.latest ? formatKg(stats.latest.weight) : '—'}
            <Text style={styles.bigUnit}> kg</Text>
          </Text>
          <Text style={styles.caps}>Goal {target} kg lean</Text>
          {stats.toTarget !== null && (
            <View style={styles.pill}>
              <Text style={styles.pillText}>
                {stats.toTarget > 0 ? `${formatKg(stats.toTarget)} kg to go` : 'Goal reached'}
              </Text>
            </View>
          )}
        </View>

        {stats.changeVsWeek !== null && (
          <View style={styles.change}>
            {stats.changeVsWeek !== 0 && (
              <Arrow dir={stats.changeVsWeek < 0 ? 'down' : 'up'} color={stats.changeVsWeek < 0 ? colors.black : colors.terracotta} />
            )}
            <Text style={[styles.changeText, stats.changeVsWeek > 0 && styles.up]}>
              {stats.changeVsWeek === 0 ? 'No change' : `${formatKg(Math.abs(stats.changeVsWeek))} kg`} vs last week
            </Text>
          </View>
        )}

        <View style={styles.chartCard}>
          <Chips
            options={[
              { key: 'week', label: 'Week' },
              { key: 'month', label: 'Month' },
              { key: 'year', label: 'Year' },
            ]}
            value={range}
            onChange={setRange}
          />
          {inRange.length >= 2 ? (
            <LineChart points={inRange} average={avgInRange} target={target} from={from} to={today} />
          ) : (
            <Text style={styles.muted}>Log your weight on at least two days to see the trend.</Text>
          )}
          <View style={styles.legend}>
            <View style={[styles.legendLine, { backgroundColor: colors.terracotta, height: 3 }]} />
            <Text style={styles.legendText}>7-day average</Text>
            <View style={[styles.legendLine, styles.legendDash]} />
            <Text style={styles.legendText}>{target} kg goal</Text>
          </View>
        </View>

        <Text style={[styles.caps, { marginTop: spacing.sm }]}>Recent</Text>
        {recent.length === 0 ? (
          <Text style={styles.muted}>No weight logged yet. Tap + to add today's.</Text>
        ) : (
          <View style={styles.list}>
            {recent.map((p, i) => {
              const prev = recent[i + 1];
              const diff = prev ? Math.round((p.weight - prev.weight) * 10) / 10 : null;
              return (
                <View key={p.date} style={styles.row}>
                  <View style={styles.rowDate}>
                    <Text style={styles.rowDay}>{formatShort(p.date)}</Text>
                    <Text style={styles.rowWeekday}>{weekdayShort(p.date)}</Text>
                  </View>
                  {diff !== null && diff !== 0 && (
                    <View style={styles.rowDiff}>
                      <Arrow dir={diff < 0 ? 'down' : 'up'} size={12} color={diff < 0 ? colors.black : colors.terracotta} />
                      <Text style={[styles.rowDiffText, diff > 0 && styles.up]}>{formatKg(Math.abs(diff))}</Text>
                    </View>
                  )}
                  <Text style={styles.rowWeight}>{formatKg(p.weight)} kg</Text>
                </View>
              );
            })}
          </View>
        )}
        <View style={{ height: 80 }} />
      </Screen>

      <Pressable style={styles.fab} onPress={() => setAdding(true)} accessibilityRole="button" accessibilityLabel="Add today's weight">
        <Plus color={colors.black} size={28} />
      </Pressable>

      <NumberSheet
        visible={adding}
        label="Today"
        title="Log your weight"
        unit="kg"
        initial={todayWeight != null ? todayWeight.toFixed(1) : ''}
        onClose={() => setAdding(false)}
        onSave={async (text) => {
          const w = parseWeight(text);
          if (w === undefined || w === null) return 'Weight must be between 30 and 200 kg.';
          await saveDay(today, { weight: w });
          if (!online) showToast('Offline — saved on phone. Will sync later.');
          requestSync();
          return null;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.ivory },
  hero: { alignItems: 'flex-start', gap: spacing.sm, marginTop: spacing.sm },
  big: { fontFamily: fonts.serif, fontSize: 72, color: colors.black, lineHeight: 80 },
  bigUnit: { fontFamily: fonts.serif, fontSize: fontSize.heading, color: colors.muted },
  caps: { ...capsLabel, color: colors.muted },
  pill: { backgroundColor: colors.terracotta, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 6 },
  pillText: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.black },
  change: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  changeText: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.black },
  up: { color: colors.terracotta },
  chartCard: { borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, padding: spacing.md, gap: spacing.md },
  muted: { fontFamily: fonts.sans, fontSize: fontSize.body, color: colors.muted },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendLine: { width: 18 },
  legendDash: { height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: colors.black, marginLeft: spacing.sm },
  legendText: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted },
  list: {},
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.gap, paddingVertical: spacing.gap, borderBottomWidth: 1, borderColor: colors.line },
  rowDate: { flex: 1 },
  rowDay: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.black },
  rowWeekday: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted },
  rowDiff: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  rowDiffText: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.black },
  rowWeight: { fontFamily: fonts.serif, fontSize: 22, color: colors.black, minWidth: 80, textAlign: 'right' },
  fab: {
    position: 'absolute',
    right: spacing.screen,
    bottom: spacing.screen,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 5,
  },
});
