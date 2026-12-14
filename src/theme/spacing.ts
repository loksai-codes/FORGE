import { colors } from './colors';

export const spacing = {
  xs: 4,
  sm: 8,
  gap: 12,
  md: 16,
  screen: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  card: 20,
  pill: 999,
  cell: 3,
} as const;

/** Minimum touch target (px). */
export const touchTarget = 48;

/** Very soft shadow for not-done cards. Completed (black) cards have none. */
export const softShadow = {
  shadowColor: colors.shadow,
  shadowOpacity: 0.06,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;
