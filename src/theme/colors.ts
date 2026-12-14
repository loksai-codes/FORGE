/**
 * FORGE colour tokens. Only three hues exist in this app:
 * Warm Ivory, Electric Black and Terracotta. Everything else is an
 * opacity variant of one of them. Never hard-code hex in components.
 */
export const palette = {
  ivory: '#F3EFE6',
  black: '#292929',
  terracotta: '#E78260',
} as const;

const BLACK_RGB = '41, 41, 41';
const IVORY_RGB = '243, 239, 230';
const TERRACOTTA_RGB = '231, 130, 96';

export const blackAlpha = (a: number) => `rgba(${BLACK_RGB}, ${a})`;
export const ivoryAlpha = (a: number) => `rgba(${IVORY_RGB}, ${a})`;
export const terracottaAlpha = (a: number) => `rgba(${TERRACOTTA_RGB}, ${a})`;

export const colors = {
  ...palette,
  /** black 6% over ivory — inputs, empty heatmap cells */
  ivoryDeep: blackAlpha(0.06),
  /** black 55% — subtitles, labels */
  muted: blackAlpha(0.55),
  /** black 12% — dividers, borders, ring track */
  line: blackAlpha(0.12),
  /** ivory 55% — muted text on black cards */
  ivoryMuted: ivoryAlpha(0.55),
  /** terracotta levels — heatmap, chart fill, banners */
  terracotta15: terracottaAlpha(0.15),
  terracotta25: terracottaAlpha(0.25),
  terracotta50: terracottaAlpha(0.5),
  terracotta75: terracottaAlpha(0.75),
  /** soft shadow colour */
  shadow: palette.black,
} as const;

export type ColorToken = keyof typeof colors;
