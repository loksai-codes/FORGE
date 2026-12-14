import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BarChart } from '../../src/components/BarChart';
import { Heading } from '../../src/components/Heading';
import { Flame } from '../../src/components/icons';
import { Screen } from '../../src/components/Screen';
import { addMonths, formatMonth, formatShort, monthKey, todayKey, weekdayShort } from '../../src/lib/dates';
import { formatINR } from '../../src/lib/format';
import { currentStreak, moneyStats } from '../../src/lib/stats';
import { useForge } from '../../src/store';
import { capsLabel, colors, fonts, fontSize, radius, softShadow, spacing } from '../../src/theme';

export default function MoneyScreen() {
  const entries = useForge((s) => s.entries);
  const today = todayKey();
  const thisMonth = monthKey(today);
  const [month, setMonth] = useState(thisMonth);
  const stats = moneyStats(entries, month, today);
  const deliveryStreak = currentStreak(entries, 'noDelivery', today);
  const isCurrent = month === thisMonth;
  const days = stats.daily.filter((d) => d.amount !== null).reverse();
  const todayIndex = isCurrent ? Number(today.slice(8, 10)) - 1 : undefined;

  return (
    <Screen>
      <Heading accent="Spending" />

      <View style={styles.monthRow}>
        <Pressable onPress={() => setMonth((m) => addMonths(m, -1))} hitSlop={12} style={styles.arrowBtn} accessibilityLabel="Previous month">
          <Text style={styles.arrow}>‹</Text>
        </Pressable>
        <Text style={styles.monthText}>{formatMonth(month)}</Text>
        <Pressable
          onPress={() => setMonth((m) => addMonths(m, 1))}
          disabled={isCurrent}
          hitSlop={12}
          style={[styles.arrowBtn, isCurrent && styles.disabled]}
          accessibilityLabel="Next month"
        >
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={[styles.caps, styles.heroCaps]}>{isCurrent ? 'This month' : formatMonth(month)}</Text>
        <Text style={styles.heroNum}>{formatINR(stats.monthTotal)}</Text>
        <BarChart values={stats.daily.map((d) => d.amount)} highlightIndex={todayIndex} />
      </View>

      <View style={styles.statRow}>
        <Stat label="Today" value={stats.today === null ? '—' : formatINR(stats.today)} />
        <Stat label="Daily avg" value={stats.dailyAverage === null ? '—' : formatINR(Math.round(stats.dailyAverage))} />
        <Stat label="Highest" value={stats.highest ? formatINR(stats.highest.amount) : '—'} sub={stats.highest ? formatShort(stats.highest.date) : undefined} />
      </View>

      <View style={styles.banner}>
        <Flame size={20} />
        <Text style={styles.bannerText}>
          {deliveryStreak > 0
            ? `₹0 on food delivery — ${deliveryStreak} day streak`
            : 'Start a no food delivery streak today'}
        </Text>
      </View>

      <Text style={[styles.caps, { marginTop: spacing.sm }]}>Days</Text>
      {days.length === 0 ? (
        <Text style={styles.muted}>No spending logged {isCurrent ? 'this month yet' : 'in this month'}.</Text>
      ) : (
        <View style={styles.list}>
          {days.map((d) => (
            <View key={d.date} style={styles.listRow}>
              <View style={styles.listDate}>
                <Text style={styles.listDay}>{formatShort(d.date)}</Text>
                <Text style={styles.listWeekday}>{weekdayShort(d.date)}</Text>
              </View>
              <Text style={styles.listNote} numberOfLines={1}>
                {entries[d.date]?.note ?? ''}
              </Text>
              <Text style={styles.listAmount}>{formatINR(d.amount)}</Text>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {sub && <Text style={styles.statSub}>{sub}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  caps: { ...capsLabel, color: colors.muted },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrowBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontFamily: fonts.serif, fontSize: 32, color: colors.black },
  disabled: { opacity: 0.25 },
  monthText: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodyLg, color: colors.black },
  hero: { backgroundColor: colors.black, borderRadius: radius.card, padding: spacing.screen, gap: spacing.sm },
  heroCaps: { color: colors.ivoryMuted },
  heroNum: { fontFamily: fonts.serif, fontSize: fontSize.displayLg, color: colors.ivory, lineHeight: 70 },
  statRow: { flexDirection: 'row', gap: spacing.gap },
  stat: {
    flex: 1,
    backgroundColor: colors.ivory,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: 4,
    ...softShadow,
  },
  statLabel: { ...capsLabel, fontSize: fontSize.capsSm, color: colors.muted },
  statValue: { fontFamily: fonts.serif, fontSize: 24, color: colors.black },
  statSub: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.terracotta15,
    borderRadius: radius.card,
    padding: spacing.md,
  },
  bannerText: { flex: 1, fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.black },
  muted: { fontFamily: fonts.sans, fontSize: fontSize.body, color: colors.muted },
  list: { marginBottom: spacing.lg },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
    paddingVertical: spacing.gap,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  listDate: { width: 64 },
  listDay: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.black },
  listWeekday: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted },
  listNote: { flex: 1, fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.muted },
  listAmount: { fontFamily: fonts.serif, fontSize: 22, color: colors.black },
});
