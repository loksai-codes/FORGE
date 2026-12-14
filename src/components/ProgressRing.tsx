import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts, fontSize } from '../theme';

interface Props {
  value: number;
  total: number;
  size?: number;
  strokeWidth?: number;
}

/** Terracotta progress ring on a `line` track, "5/6 goals done" in the centre. */
export function ProgressRing({ value, total, size = 168, strokeWidth = 12 }: Props) {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const p = total ? Math.min(1, value / total) : 0;
  return (
    <View style={{ width: size, height: size }} accessibilityLabel={`${value} of ${total} goals done`}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.line} strokeWidth={strokeWidth} fill="none" />
        {p > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.terracotta}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={c * (1 - p)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={styles.value}>
          {value}/{total}
        </Text>
        <Text style={styles.label}>goals done</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  value: { fontFamily: fonts.serif, fontSize: fontSize.displaySm, color: colors.black, lineHeight: 50 },
  label: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.muted },
});
