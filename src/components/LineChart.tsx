import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { diffDays } from '../lib/dates';
import { WeightPoint } from '../lib/stats';
import { colors, fonts } from '../theme';

interface Props {
  points: WeightPoint[];
  average: WeightPoint[];
  target: number;
  from: string;
  to: string;
  height?: number;
}

/** Weight chart: thin terracotta daily line, thicker 7-day average, dashed black target line. */
export function LineChart({ points, average, target, from, to, height = 200 }: Props) {
  const [width, setWidth] = useState(0);
  const padL = 4;
  const padR = 40;
  const padY = 14;
  const values = [...points.map((p) => p.weight), ...average.map((p) => p.weight), target];
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (max - min < 2) {
    min -= 1;
    max += 1;
  }
  const span = Math.max(1, diffDays(from, to));
  const x = (d: string) => padL + (diffDays(from, d) / span) * (width - padL - padR);
  const y = (w: number) => padY + (1 - (w - min) / (max - min)) * (height - 2 * padY);
  const toPts = (ps: WeightPoint[]) => ps.map((p) => `${x(p.date)},${y(p.weight)}`).join(' ');
  const labelStyle = { fontFamily: fonts.sans, fontSize: 10 };

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
      {width > 0 && (
        <Svg width={width} height={height}>
          {[max, (max + min) / 2, min].map((v) => (
            <SvgText key={v} x={width - 2} y={y(v) + 3} textAnchor="end" fill={colors.muted} {...labelStyle}>
              {v.toFixed(1)}
            </SvgText>
          ))}
          <Line
            x1={padL}
            x2={width - padR}
            y1={y(target)}
            y2={y(target)}
            stroke={colors.black}
            strokeWidth={1.2}
            strokeDasharray="6 6"
          />
          {points.length > 1 && (
            <Polyline points={toPts(points)} fill="none" stroke={colors.terracotta50} strokeWidth={1.5} strokeLinejoin="round" />
          )}
          {average.length > 1 && (
            <Polyline
              points={toPts(average)}
              fill="none"
              stroke={colors.terracotta}
              strokeWidth={3.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {points.map((p) => (
            <Circle key={p.date} cx={x(p.date)} cy={y(p.weight)} r={points.length > 60 ? 1.5 : 3} fill={colors.terracotta} />
          ))}
        </Svg>
      )}
    </View>
  );
}
