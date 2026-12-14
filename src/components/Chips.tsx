import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, fontSize, radius } from '../theme';

export function Chips<T extends string>({ options, value, onChange }: { options: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.row}>
      {options.map((o) => {
        const sel = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            style={[styles.chip, sel && styles.sel]}
            accessibilityRole="button"
            accessibilityState={{ selected: sel }}
          >
            <Text style={[styles.text, sel && styles.selText]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 16, minHeight: 36, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line },
  sel: { backgroundColor: colors.black, borderColor: colors.black },
  text: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.black },
  selText: { color: colors.ivory },
});
