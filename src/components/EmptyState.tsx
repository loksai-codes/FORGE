import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { Heading } from './Heading';
import { PillButton } from './PillButton';

/** "Day one is *waiting*." + check-in button. */
export function EmptyState() {
  const router = useRouter();
  return (
    <View style={styles.card}>
      <Heading before="Day one is" accent="waiting." />
      <PillButton label="Start night check-in" variant="dark" small onPress={() => router.push('/checkin')} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.ivoryDeep, borderRadius: radius.card, padding: spacing.screen, gap: spacing.md, alignItems: 'flex-start' },
});
