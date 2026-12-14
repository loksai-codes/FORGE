import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { GOAL_COPY } from '../lib/goals';
import { colors, fonts, fontSize, ivoryAlpha, radius, softShadow, spacing } from '../theme';
import { GoalKey } from '../types';
import { Check, Flame, GoalIcon } from './icons';

interface Props {
  goal: GoalKey;
  done: boolean;
  onToggle: () => void;
  streak?: number;
  disabled?: boolean;
}

/** Ivory card when not done, black card when done. Flips (200 ms) on change. */
export function GoalCard({ goal, done, onToggle, streak, disabled }: Props) {
  const [shown, setShown] = useState(done);
  const flip = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (done === shown) return;
    Animated.timing(flip, { toValue: 0, duration: 100, useNativeDriver: true }).start(() => {
      setShown(done);
      Animated.timing(flip, { toValue: 1, duration: 100, useNativeDriver: true }).start();
    });
  }, [done, shown, flip]);

  const copy = GOAL_COPY[goal];
  const fg = shown ? colors.ivory : colors.black;
  const rotateX = flip.interpolate({ inputRange: [0, 1], outputRange: ['90deg', '0deg'] });

  return (
    <Animated.View style={{ transform: [{ perspective: 800 }, { rotateX }] }}>
      <Pressable
        disabled={disabled}
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          onToggle();
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done, disabled }}
        accessibilityLabel={copy.title}
        style={({ pressed }) => [styles.card, shown ? styles.cardDone : styles.cardTodo, pressed && styles.pressed]}
      >
        <View style={[styles.iconWrap, { backgroundColor: shown ? ivoryAlpha(0.1) : colors.ivoryDeep }]}>
          <GoalIcon goal={goal} color={fg} />
        </View>
        <View style={styles.text}>
          <Text style={[styles.title, { color: fg }]}>{copy.title}</Text>
          <Text style={[styles.subtitle, { color: shown ? colors.ivoryMuted : colors.muted }]}>{copy.subtitle}</Text>
        </View>
        {streak !== undefined && (
          <View style={[styles.chip, { backgroundColor: shown ? ivoryAlpha(0.1) : colors.terracotta15 }]}>
            <Flame size={13} />
            <Text style={[styles.chipText, { color: fg }]}>{streak}</Text>
          </View>
        )}
        <View style={[styles.check, shown ? styles.checkDone : styles.checkTodo]}>
          {shown && <Check color={colors.black} />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
    borderRadius: radius.card,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    minHeight: 72,
  },
  cardTodo: { backgroundColor: colors.ivory, borderWidth: 1, borderColor: colors.line, ...softShadow },
  cardDone: { backgroundColor: colors.black, borderWidth: 1, borderColor: colors.black },
  pressed: { opacity: 0.85 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodyLg },
  subtitle: { fontFamily: fonts.sans, fontSize: fontSize.bodySm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  chipText: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm },
  check: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  checkTodo: { borderWidth: 1.5, borderColor: colors.black },
  checkDone: { backgroundColor: colors.terracotta },
});
