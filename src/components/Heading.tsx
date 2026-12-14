import { StyleSheet, Text } from 'react-native';
import { colors, fonts, fontSize } from '../theme';

interface Props {
  /** Text before the accent word. */
  before?: string;
  /** Terracotta italic accent word. */
  accent: string;
  /** Text after the accent word. */
  after?: string;
}

/** Serif heading with one italic terracotta accent word, e.g. "Your *Streaks*". */
export function Heading({ before, accent, after }: Props) {
  return (
    <Text style={styles.heading}>
      {before ? `${before} ` : ''}
      <Text style={styles.accent}>{accent}</Text>
      {after ? ` ${after}` : ''}
    </Text>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: fonts.serif, fontSize: fontSize.heading, color: colors.black },
  accent: { fontFamily: fonts.serifItalic, color: colors.terracotta },
});
