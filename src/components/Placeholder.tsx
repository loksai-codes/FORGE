import { StyleSheet, Text, View } from 'react-native';
import { capsLabel, colors, fonts, fontSize, radius, softShadow, spacing } from '../theme';
import { Heading } from './Heading';
import { Screen } from './Screen';

interface Props {
  label: string;
  before?: string;
  accent: string;
  after?: string;
  note: string;
}

/** Temporary themed screen used until each tab is built. */
export function Placeholder({ label, before, accent, after, note }: Props) {
  return (
    <Screen>
      <Text style={styles.caps}>{label}</Text>
      <Heading before={before} accent={accent} after={after} />
      <View style={styles.card}>
        <Text style={styles.body}>{note}</Text>
      </View>
      <View style={styles.darkCard}>
        <Text style={styles.darkText}>Coming soon</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  caps: { ...capsLabel, color: colors.muted },
  card: {
    backgroundColor: colors.ivory,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.screen,
    ...softShadow,
  },
  body: { fontFamily: fonts.sans, fontSize: fontSize.body, color: colors.muted },
  darkCard: { backgroundColor: colors.black, borderRadius: radius.card, padding: spacing.screen },
  darkText: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.ivory },
});
