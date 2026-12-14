import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { colors } from '../theme';

export type TabIconName = 'today' | 'stats' | 'money' | 'weight' | 'settings';

const SIZE = 22;

function Glyph({ name, color }: { name: TabIconName; color: string }) {
  const p = { stroke: color, strokeWidth: 1.8, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (name) {
    case 'today':
      return (
        <Svg width={SIZE} height={SIZE} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={9} {...p} />
          <Polyline points="8,12.5 11,15.5 16.5,9.5" {...p} />
        </Svg>
      );
    case 'stats':
      return (
        <Svg width={SIZE} height={SIZE} viewBox="0 0 24 24">
          <Rect x={3.5} y={3.5} width={7} height={7} rx={1.5} {...p} />
          <Rect x={13.5} y={3.5} width={7} height={7} rx={1.5} {...p} />
          <Rect x={3.5} y={13.5} width={7} height={7} rx={1.5} {...p} />
          <Rect x={13.5} y={13.5} width={7} height={7} rx={1.5} {...p} />
        </Svg>
      );
    case 'money':
      return (
        <Svg width={SIZE} height={SIZE} viewBox="0 0 24 24">
          <Line x1={6} y1={4} x2={18} y2={4} {...p} />
          <Line x1={6} y1={9} x2={18} y2={9} {...p} />
          <Path d="M6 4h3.5a5 5 0 0 1 0 10H6l9 7" {...p} />
        </Svg>
      );
    case 'weight':
      return (
        <Svg width={SIZE} height={SIZE} viewBox="0 0 24 24">
          <Rect x={3.5} y={3.5} width={17} height={17} rx={4} {...p} />
          <Path d="M8 10a5 5 0 0 1 8 0" {...p} />
          <Line x1={12} y1={10} x2={13.5} y2={7.5} {...p} />
        </Svg>
      );
    case 'settings':
      return (
        <Svg width={SIZE} height={SIZE} viewBox="0 0 24 24">
          <Line x1={4} y1={7} x2={20} y2={7} {...p} />
          <Line x1={4} y1={17} x2={20} y2={17} {...p} />
          <Circle cx={9} cy={7} r={2.3} {...p} fill={colors.black} />
          <Circle cx={15} cy={17} r={2.3} {...p} fill={colors.black} />
        </Svg>
      );
  }
}

/** Ivory line icon with a terracotta dot underneath when active. */
export function TabIcon({ name, focused }: { name: TabIconName; focused: boolean }) {
  return (
    <View style={styles.wrap}>
      <Glyph name={name} color={focused ? colors.ivory : colors.ivoryMuted} />
      <View style={[styles.dot, focused && styles.dotActive]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', gap: 5 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'transparent' },
  dotActive: { backgroundColor: colors.terracotta },
});
