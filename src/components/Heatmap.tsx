import { useEffect, useRef } from 'react';
import { ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { addDays, diffDays, monthShort, todayKey, weekday } from '../lib/dates';
import { Entries, score } from '../lib/stats';
import { colors, fonts } from '../theme';

const CELL = 13;
const GAP = 3;
const STEP = CELL + GAP;

/** Score → fill: 0 = ivoryDeep, 1–2 = 25%, 3–4 = 50%, 5 = 75%, 6 = 100%. */
export function scoreColor(s: number): string {
  if (s <= 0) return colors.ivoryDeep;
  if (s <= 2) return colors.terracotta25;
  if (s <= 4) return colors.terracotta50;
  if (s === 5) return colors.terracotta75;
  return colors.terracotta;
}

interface Props {
  year: number;
  entries: Entries;
  onSelect: (date: string) => void;
}

/** GitHub-style year heatmap: 53 columns (weeks, Sunday first) × 7 rows. */
export function Heatmap({ year, entries, onSelect }: Props) {
  const first = `${year}-01-01`;
  const last = `${year}-12-31`;
  const offset = weekday(first); // blank cells before Jan 1
  const days = diffDays(first, last) + 1;
  const cols = Math.ceil((days + offset) / 7);
  const today = todayKey();
  const scroller = useRef<ScrollViewInstance>(null);

  const cells = [];
  const monthLabels: { x: number; label: string }[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(first, i);
    const idx = i + offset;
    const col = Math.floor(idx / 7);
    const row = idx % 7;
    if (date.endsWith('-01')) monthLabels.push({ x: col * STEP, label: monthShort(Number(date.slice(5, 7))) });
    const e = entries[date];
    cells.push(
      <Rect
        key={date}
        x={col * STEP}
        y={row * STEP}
        width={CELL}
        height={CELL}
        rx={3}
        fill={e ? scoreColor(score(e)) : colors.ivoryDeep}
        stroke={date === today ? colors.black : 'none'}
        strokeWidth={date === today ? 1.5 : 0}
        opacity={date > today ? 0.5 : 1}
        onPress={() => onSelect(date)}
      />,
    );
  }

  const width = cols * STEP;
  const todayCol = today >= first && today <= last ? Math.floor((diffDays(first, today) + offset) / 7) : 0;

  useEffect(() => {
    const x = Math.max(0, todayCol * STEP - 200);
    const t = setTimeout(() => scroller.current?.scrollTo({ x, animated: false }), 0);
    return () => clearTimeout(t);
  }, [todayCol]);

  return (
    <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false}>
      <View>
        <View style={{ height: 18, width }}>
          {monthLabels.map((m) => (
            <Text key={m.label} style={[styles.month, { left: m.x }]}>
              {m.label}
            </Text>
          ))}
        </View>
        <Svg width={width} height={7 * STEP}>
          {cells}
        </Svg>
      </View>
    </ScrollView>
  );
}

export function HeatmapLegend() {
  return (
    <View style={styles.legend}>
      <Text style={styles.legendText}>Less</Text>
      {[0, 2, 4, 5, 6].map((s) => (
        <View key={s} style={[styles.legendCell, { backgroundColor: scoreColor(s) }]} />
      ))}
      <Text style={styles.legendText}>More</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  month: { position: 'absolute', top: 0, fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end' },
  legendCell: { width: 11, height: 11, borderRadius: 3 },
  legendText: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginHorizontal: 2 },
});
