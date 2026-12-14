import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import { Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

/** Font map passed to useFonts() in the root layout. */
export const fontAssets = {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
  Inter_400Regular,
  Inter_500Medium,
};

export const fonts = {
  serif: 'InstrumentSerif_400Regular',
  serifItalic: 'InstrumentSerif_400Regular_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
} as const;

export const fontSize = {
  displayLg: 64,
  display: 52,
  displaySm: 44,
  heading: 32,
  headingSm: 28,
  bodyLg: 16,
  body: 15,
  bodySm: 14,
  caps: 12,
  capsSm: 11,
} as const;

/** Small caps label: Inter Medium, uppercase, letter-spacing 1.2 */
export const capsLabel = {
  fontFamily: fonts.sansMedium,
  fontSize: fontSize.caps,
  letterSpacing: 1.2,
  textTransform: 'uppercase',
} as const;
