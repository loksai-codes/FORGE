import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { GoalKey } from '../types';
import { colors } from '../theme';

const stroke = (color: string) =>
  ({ stroke: color, strokeWidth: 1.8, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;

/** Neutral line icon per goal. */
export function GoalIcon({ goal, color, size = 22 }: { goal: GoalKey; color: string; size?: number }) {
  const p = stroke(color);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {goal === 'amazon' && (
        <>
          <Rect x={3} y={7} width={18} height={13} rx={2.5} {...p} />
          <Path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" {...p} />
          <Line x1={3} y1={12.5} x2={21} y2={12.5} {...p} />
        </>
      )}
      {goal === 'leanBody' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Circle cx={12} cy={12} r={5} {...p} />
          <Circle cx={12} cy={12} r={1.4} {...p} fill={color} />
        </>
      )}
      {goal === 'accent' && <Path d="M4 5.5h16v10.5H10l-5 4v-4H4z" {...p} />}
      {goal === 'noDelivery' && (
        <>
          <Path d="M6 8.5h12l-1 11.5H7z" {...p} />
          <Path d="M9 8.5a3 3 0 0 1 6 0" {...p} />
          <Line x1={4} y1={4} x2={20} y2={20} {...p} />
        </>
      )}
      {goal === 'noJunk' && (
        <>
          <Path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14z" {...p} />
          <Line x1={5} y1={19} x2={12.5} y2={11.5} {...p} />
        </>
      )}
      {goal === 'noFap' && <Path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z" {...p} />}
    </Svg>
  );
}

/** Terracotta flame (used instead of the 🔥 emoji to respect the 3-colour rule). */
export function Flame({ size = 16, color = colors.terracotta }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2c.8 3.6 5.5 6.2 5.5 11.5A5.5 5.5 0 0 1 12 19a5.5 5.5 0 0 1-5.5-5.5c0-2.6 1.3-4.3 2.7-5.6.3 1.8 1.1 2.9 2.2 3.4C10.9 8.6 11.2 5 12 2z"
        fill={color}
      />
      <Path d="M8 21h8" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function Check({ size = 14, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polyline points="5,12.5 10,17.5 19,7" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Arrow({ dir, size = 16, color }: { dir: 'up' | 'down'; size?: number; color: string }) {
  const p = stroke(color);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line x1={12} y1={4} x2={12} y2={20} {...p} strokeWidth={2.2} />
      {dir === 'up' ? <Polyline points="6,10 12,4 18,10" {...p} strokeWidth={2.2} /> : <Polyline points="6,14 12,20 18,14" {...p} strokeWidth={2.2} />}
    </Svg>
  );
}

export function Plus({ size = 24, color }: { size?: number; color: string }) {
  const p = stroke(color);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line x1={12} y1={5} x2={12} y2={19} {...p} strokeWidth={2.2} />
      <Line x1={5} y1={12} x2={19} y2={12} {...p} strokeWidth={2.2} />
    </Svg>
  );
}

export function Backspace({ size = 26, color }: { size?: number; color: string }) {
  const p = stroke(color);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9 5h11v14H9l-6-7z" {...p} />
      <Line x1={12} y1={9.5} x2={17} y2={14.5} {...p} />
      <Line x1={17} y1={9.5} x2={12} y2={14.5} {...p} />
    </Svg>
  );
}
