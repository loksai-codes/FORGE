import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, fonts, fontSize, radius, touchTarget } from '../theme';

type Variant = 'primary' | 'dark' | 'outline' | 'ghost';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}

const BG: Record<Variant, string> = {
  primary: colors.terracotta,
  dark: colors.black,
  outline: 'transparent',
  ghost: 'transparent',
};
const FG: Record<Variant, string> = {
  primary: colors.black,
  dark: colors.ivory,
  outline: colors.black,
  ghost: colors.black,
};

export function PillButton({ label, onPress, variant = 'primary', disabled, loading, icon, style, small }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        { backgroundColor: BG[variant] },
        variant === 'outline' && styles.outline,
        (pressed || disabled) && styles.dim,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={FG[variant]} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, small && styles.labelSmall, { color: FG[variant] }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    borderRadius: radius.pill,
    paddingHorizontal: 24,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { minHeight: touchTarget, paddingHorizontal: 18 },
  outline: { borderWidth: 1.5, borderColor: colors.black },
  dim: { opacity: 0.7 },
  label: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodyLg },
  labelSmall: { fontSize: fontSize.body },
});
