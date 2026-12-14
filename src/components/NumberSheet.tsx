import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { capsLabel, colors, fonts, fontSize, radius, spacing } from '../theme';
import { BottomSheet } from './BottomSheet';
import { PillButton } from './PillButton';

interface Props {
  visible: boolean;
  title: string;
  label: string;
  unit: string;
  initial: string;
  onClose: () => void;
  /** Return an error message to keep the sheet open, or null when saved. */
  onSave: (text: string) => Promise<string | null> | string | null;
}

/** Bottom sheet with one numeric input (e.g. weight). */
export function NumberSheet({ visible, title, label, unit, initial, onClose, onSave }: Props) {
  const [text, setText] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (visible) {
      setText(initial);
      setError(null);
    }
  }, [visible, initial]);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.caps}>{label}</Text>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          keyboardType="decimal-pad"
          autoFocus
          placeholder="0.0"
          placeholderTextColor={colors.line}
          style={styles.input}
          maxLength={6}
        />
        <Text style={styles.unit}>{unit}</Text>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      <PillButton
        label="Save"
        onPress={async () => {
          const err = await onSave(text);
          if (err) setError(err);
          else onClose();
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  caps: { ...capsLabel, color: colors.muted },
  title: { fontFamily: fonts.serif, fontSize: fontSize.headingSm, color: colors.black },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: colors.ivoryDeep,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  input: { flex: 1, fontFamily: fonts.serif, fontSize: 44, color: colors.black, paddingVertical: spacing.sm },
  unit: { fontFamily: fonts.sans, fontSize: fontSize.bodyLg, color: colors.muted },
  error: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.terracotta },
});
