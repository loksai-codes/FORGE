import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { colors } from '../theme';

interface Props {
  values: (number | null)[];
  height?: number;
  highlightIndex?: number;
  emptyColor?: string;
}

/** Simple terracotta daily bar chart. Null = not logged. */
export function BarChart({ values, height = 72, highlightIndex, emptyColor = colors.ivoryMuted }: Props) {
  const [width, setWidth] = useState(0);
  const max = Math.max(1, ...values.map((v) => v ?? 0));
  const n = Math.max(1, values.length);
  const slot = width / n;
  const barW = Math.max(2, slot * 0.6);
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
      {width > 0 && (
        <Svg width={width} height={height}>
          {values.map((v, i) => {
            const h = v === null ? 2 : Math.max(2, (v / max) * (height - 4));
            return (
              <Rect
                key={i}
                x={i * slot + (slot - barW) / 2}
                y={height - h}
                width={barW}
                height={h}
                rx={Math.min(3, barW / 2)}
                fill={v === null ? emptyColor : colors.terracotta}
                opacity={v === null ? 0.35 : highlightIndex === undefined || highlightIndex === i ? 1 : 0.75}
              />
            );
          })}
        </Svg>
      )}
    </View>
  );
}
