import { StyleSheet, Text, View } from 'react-native';
import { dayNumber, formatLong } from '../lib/dates';
import { formatINR, formatKg } from '../lib/format';
import { GOAL_COPY } from '../lib/goals';
import { score } from '../lib/stats';
import { capsLabel, colors, fonts, fontSize, spacing } from '../theme';
import { DayEntry, GOAL_KEYS } from '../types';
import { BottomSheet } from './BottomSheet';
import { Check } from './icons';

export function DayDetailSheet({ date, entry, onClose }: { date: string | null; entry?: DayEntry; onClose: () => void }) {
  return (
    <BottomSheet visible={!!date} onClose={onClose}>
      {date && (
        <>
          <View>
            <Text style={styles.caps}>Day {dayNumber(date)}</Text>
            <Text style={styles.title}>{formatLong(date)}</Text>
          </View>
          {!entry ? (
            <Text style={styles.muted}>Nothing logged for this day.</Text>
          ) : (
            <>
              <Text style={styles.score}>
                <Text style={styles.scoreNum}>{score(entry)}</Text>/6 goals
              </Text>
              <View style={styles.goals}>
                {GOAL_KEYS.map((k) => (
                  <View key={k} style={styles.goalRow}>
                    <View style={[styles.mark, entry.goals[k] && styles.markOn]}>
                      {entry.goals[k] && <Check size={11} color={colors.black} />}
                    </View>
                    <Text style={[styles.goalText, !entry.goals[k] && styles.mutedText]}>{GOAL_COPY[k].title}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.row}>
                <View style={styles.col}>
                  <Text style={styles.caps}>Money</Text>
                  <Text style={styles.value}>{entry.money === null ? '—' : formatINR(entry.money)}</Text>
                </View>
                <View style={styles.col}>
                  <Text style={styles.caps}>Weight</Text>
                  <Text style={styles.value}>{entry.weight === null ? '—' : `${formatKg(entry.weight)} kg`}</Text>
                </View>
              </View>
              {!!entry.note && <Text style={styles.note}>“{entry.note}”</Text>}
            </>
          )}
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  caps: { ...capsLabel, color: colors.muted },
  title: { fontFamily: fonts.serif, fontSize: fontSize.headingSm, color: colors.black },
  muted: { fontFamily: fonts.sans, fontSize: fontSize.body, color: colors.muted },
  mutedText: { color: colors.muted },
  score: { fontFamily: fonts.sans, fontSize: fontSize.body, color: colors.muted },
  scoreNum: { fontFamily: fonts.serif, fontSize: fontSize.heading, color: colors.terracotta },
  goals: { gap: spacing.sm },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.gap },
  mark: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  markOn: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  goalText: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.black },
  row: { flexDirection: 'row', gap: spacing.gap },
  col: { flex: 1, gap: 2 },
  value: { fontFamily: fonts.serif, fontSize: 26, color: colors.black },
  note: { fontFamily: fonts.serifItalic, fontSize: 18, color: colors.black },
});
