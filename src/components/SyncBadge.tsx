import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useForge } from '../store';
import { flushQueue, isConfigured } from '../sync';
import { colors, fonts, fontSize, radius } from '../theme';

/** "Synced" · "Saved on phone" · "Not synced — tap to retry" */
export function SyncBadge() {
  const pending = useForge((s) => s.queue.length);
  const failCount = useForge((s) => s.failCount);
  const status = useForge((s) => s.syncStatus);
  const hasEntries = useForge((s) => Object.keys(s.entries).length > 0);

  if (!hasEntries) return null;

  let label = 'Synced';
  let tone: 'ok' | 'local' | 'fail' = 'ok';
  if (pending > 0) {
    if (failCount > 0 && isConfigured()) {
      label = 'Not synced — tap to retry';
      tone = 'fail';
    } else {
      label = status === 'syncing' ? 'Syncing…' : 'Saved on phone';
      tone = 'local';
    }
  }

  return (
    <Pressable
      onPress={() => flushQueue()}
      disabled={tone !== 'fail'}
      hitSlop={8}
      accessibilityRole={tone === 'fail' ? 'button' : 'text'}
      style={[styles.badge, tone === 'fail' && styles.fail, tone === 'ok' && styles.ok]}
    >
      <View style={[styles.dot, tone === 'ok' ? styles.dotOk : tone === 'fail' ? styles.dotFail : styles.dotLocal]} />
      <Text style={[styles.text, tone === 'ok' && styles.textOk]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.ivoryDeep,
    flexShrink: 1,
  },
  ok: { backgroundColor: colors.black },
  fail: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.terracotta },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotOk: { backgroundColor: colors.terracotta },
  dotLocal: { backgroundColor: colors.muted },
  dotFail: { backgroundColor: colors.terracotta },
  text: { fontFamily: fonts.sansMedium, fontSize: fontSize.capsSm, color: colors.black },
  textOk: { color: colors.ivory },
});
