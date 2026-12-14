import { StyleSheet, Text, View } from 'react-native';
import { useForge } from '../store';
import { colors, fonts, fontSize, radius } from '../theme';

/** Small black toast, e.g. "Offline — saved on phone. Will sync later." */
export function Toast({ bottom = 100 }: { bottom?: number }) {
  const toast = useForge((s) => s.toast);
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom }]}>
      <View style={styles.toast}>
        <Text style={styles.text}>{toast}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 20 },
  toast: { backgroundColor: colors.black, borderRadius: radius.pill, paddingHorizontal: 18, paddingVertical: 12 },
  text: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.ivory, textAlign: 'center' },
});
