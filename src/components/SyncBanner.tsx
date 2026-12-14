import { StyleSheet, Text, View } from 'react-native';
import { useForge } from '../store';
import { flushQueue } from '../sync';
import { colors, fonts, fontSize, radius, spacing } from '../theme';
import { PillButton } from './PillButton';

/** Terracotta-outlined banner after 3+ failed syncs. */
export function SyncBanner() {
  const failCount = useForge((s) => s.failCount);
  const pending = useForge((s) => s.queue.length);
  const busy = useForge((s) => s.syncStatus === 'syncing');
  if (failCount < 3 || pending === 0) return null;
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>
        {pending} {pending === 1 ? 'day is' : 'days are'} saved on your phone but not in the Sheet yet.
      </Text>
      <PillButton label="Retry" variant="outline" small loading={busy} onPress={() => flushQueue()} />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderWidth: 1.5,
    borderColor: colors.terracotta,
    borderRadius: radius.card,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
  },
  text: { flex: 1, fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.black },
});
