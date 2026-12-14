import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, ivoryAlpha, radius } from '../theme';
import { Backspace } from './icons';

interface Props {
  value: string;
  onChange: (v: string) => void;
  allowDecimal: boolean;
  maxDecimals?: number;
  maxLength?: number;
}

/** Black keypad with ivory keys. */
export function Keypad({ value, onChange, allowDecimal, maxDecimals = 1, maxLength = 7 }: Props) {
  const press = (k: string) => {
    Haptics.selectionAsync().catch(() => {});
    if (k === 'del') return onChange(value.slice(0, -1));
    if (k === '.') {
      if (!allowDecimal || value.includes('.')) return;
      return onChange(value === '' ? '0.' : value + '.');
    }
    if (value.length >= maxLength) return;
    const [, dec] = value.split('.');
    if (dec !== undefined && dec.length >= maxDecimals) return;
    if (value === '0') return onChange(k);
    onChange(value + k);
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', allowDecimal ? '.' : '', '0', 'del'];
  return (
    <View style={styles.pad}>
      {keys.map((k, i) =>
        k === '' ? (
          <View key={i} style={styles.key} />
        ) : (
          <Pressable
            key={i}
            onPress={() => press(k)}
            style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={k === 'del' ? 'Delete' : k}
          >
            {k === 'del' ? <Backspace color={colors.ivory} /> : <Text style={styles.text}>{k}</Text>}
          </Pressable>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    backgroundColor: colors.black,
    borderRadius: radius.card,
    padding: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  key: { width: '33.333%', height: 60, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  pressed: { backgroundColor: ivoryAlpha(0.1) },
  text: { fontFamily: fonts.serif, fontSize: 30, color: colors.ivory },
});
