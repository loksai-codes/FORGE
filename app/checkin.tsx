import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Flame } from '../src/components/icons';
import { Keypad } from '../src/components/Keypad';
import { PillButton } from '../src/components/PillButton';
import { dayNumber, todayKey } from '../src/lib/dates';
import { parseMoney, parseWeight } from '../src/lib/format';
import { overallBestStreak, score } from '../src/lib/stats';
import { rescheduleReminders } from '../src/notifications';
import { emptyGoals, useForge } from '../src/store';
import { requestSync } from '../src/sync';
import { capsLabel, colors, fonts, fontSize, radius, spacing } from '../src/theme';
import { GoalKey } from '../src/types';

type Step =
  | { kind: 'goal'; goal: GoalKey; q: string; avoid: boolean }
  | { kind: 'money'; q: string }
  | { kind: 'weight'; q: string };

const STEPS: Step[] = [
  { kind: 'goal', goal: 'amazon', q: 'Did you prep for Amazon today?', avoid: false },
  { kind: 'goal', goal: 'leanBody', q: 'Were you on track for 65 kg lean today?', avoid: false },
  { kind: 'goal', goal: 'accent', q: 'Did you practise your American accent?', avoid: false },
  { kind: 'goal', goal: 'noDelivery', q: 'Did you avoid ordering food online?', avoid: true },
  { kind: 'goal', goal: 'noJunk', q: 'Did you avoid junk food?', avoid: true },
  { kind: 'goal', goal: 'noFap', q: 'Did you stay on NoFap today?', avoid: false },
  { kind: 'money', q: 'How much did you spend today?' },
  { kind: 'weight', q: "What's your weight today?" },
];

export default function CheckinScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const today = todayKey();
  const existing = useForge((s) => s.entries[today]);
  const saveDay = useForge((s) => s.saveDay);
  const online = useForge((s) => s.online);
  const showToast = useForge((s) => s.showToast);

  const [goals, setGoals] = useState<Record<GoalKey, boolean>>(existing ? { ...existing.goals } : emptyGoals());
  const [answered, setAnswered] = useState<Partial<Record<GoalKey, boolean>>>(existing ? { ...existing.goals } : {});
  const [money, setMoney] = useState(existing?.money != null ? String(existing.money) : '');
  const [weight, setWeight] = useState(existing?.weight != null ? existing.weight.toFixed(1) : '');
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState<{ score: number; best: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);

  const goTo = (i: number) => {
    const n = Math.max(0, Math.min(STEPS.length - 1, i));
    setStep(n);
    setError(null);
    scroller.current?.scrollTo({ x: n * width, animated: true });
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setStep(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const answer = (goal: GoalKey, value: boolean) => {
    Haptics.selectionAsync().catch(() => {});
    setGoals((g) => ({ ...g, [goal]: value }));
    setAnswered((a) => ({ ...a, [goal]: value }));
    setTimeout(() => goTo(step + 1), 150);
  };

  const initialMoney = existing?.money != null ? String(existing.money) : '';
  const initialWeight = existing?.weight != null ? existing.weight.toFixed(1) : '';

  async function finish(over: { money?: string; weight?: string } = {}) {
    const m = parseMoney(over.money ?? money);
    const w = parseWeight(over.weight ?? weight);
    if (m === undefined) {
      goTo(6);
      return setError('Enter a valid amount.');
    }
    if (w === undefined) {
      goTo(7);
      return setError('Weight must be between 30 and 200 kg.');
    }
    const entry = await saveDay(today, { goals, money: m, weight: w });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (!online) showToast('Offline — saved on phone. Will sync later.');
    requestSync();
    rescheduleReminders();
    setFinished({ score: score(entry), best: overallBestStreak(useForge.getState().entries) });
  }

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (finished) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.final}>
          <Flame size={64} />
          <Text style={styles.finalTitle}>
            Day <Text style={styles.accent}>locked</Text> in.
          </Text>
          <View style={styles.finalStats}>
            <View style={styles.finalStat}>
              <Text style={styles.finalNum}>{finished.score}/6</Text>
              <Text style={styles.finalLabel}>Today's score</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.finalStat}>
              <Text style={styles.finalNum}>{finished.best}</Text>
              <Text style={styles.finalLabel}>Best streak</Text>
            </View>
          </View>
        </View>
        <View style={styles.footer}>
          <PillButton label="Done" onPress={close} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <Pressable onPress={close} hitSlop={12} accessibilityRole="button">
          <Text style={styles.close}>Close</Text>
        </Pressable>
        <Text style={styles.caps}>
          Day {Math.max(1, dayNumber(today))} · step {step + 1} of {STEPS.length}
        </Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View key={i} style={[styles.dot, i <= step && styles.dotOn, i === step && styles.dotCurrent]} />
        ))}
      </View>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        keyboardShouldPersistTaps="handled"
      >
        {STEPS.map((s, i) => (
          <View key={i} style={[styles.page, { width }]}>
            <Text style={styles.question}>{s.q}</Text>

            {s.kind === 'goal' && (
              <View style={styles.answers}>
                <PillButton
                  label={s.avoid ? 'Yes ✓' : 'Yes'}
                  onPress={() => answer(s.goal, true)}
                  style={answered[s.goal] === false ? styles.faded : undefined}
                />
                <PillButton
                  label="No"
                  variant={answered[s.goal] === false ? 'dark' : 'outline'}
                  onPress={() => answer(s.goal, false)}
                />
              </View>
            )}

            {s.kind !== 'goal' && (
              <View style={styles.numberWrap}>
                <View style={styles.display}>
                  {s.kind === 'money' && <Text style={styles.unitBig}>₹</Text>}
                  <Text style={styles.number} numberOfLines={1} adjustsFontSizeToFit>
                    {(s.kind === 'money' ? money : weight) || '0'}
                  </Text>
                  {s.kind === 'weight' && <Text style={styles.unitKg}>kg</Text>}
                </View>
                {error && step === i && <Text style={styles.error}>{error}</Text>}
                <Keypad
                  value={s.kind === 'money' ? money : weight}
                  onChange={s.kind === 'money' ? setMoney : setWeight}
                  allowDecimal={s.kind === 'weight'}
                  maxLength={s.kind === 'money' ? 7 : 5}
                />
                <View style={styles.numberActions}>
                  <Pressable
                    hitSlop={12}
                    onPress={() => {
                      // Skip keeps whatever was already logged for today (or leaves it empty).
                      if (s.kind === 'money') setMoney(initialMoney);
                      else setWeight(initialWeight);
                      if (i === STEPS.length - 1) finish({ weight: initialWeight });
                      else goTo(i + 1);
                    }}
                  >
                    <Text style={styles.skip}>Skip</Text>
                  </Pressable>
                  <PillButton
                    label={i === STEPS.length - 1 ? 'Lock in day' : 'Next'}
                    onPress={() => (i === STEPS.length - 1 ? finish() : goTo(i + 1))}
                    small
                  />
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
  },
  close: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.muted },
  caps: { ...capsLabel, color: colors.muted },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.terracotta50 },
  dotCurrent: { backgroundColor: colors.terracotta, width: 22 },
  page: { flex: 1, paddingHorizontal: spacing.screen, paddingTop: spacing.xl, gap: spacing.xl },
  question: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 46, color: colors.black },
  answers: { gap: spacing.gap, marginTop: 'auto', marginBottom: spacing.xxl },
  faded: { opacity: 0.55 },
  numberWrap: { flex: 1, gap: spacing.md, paddingBottom: spacing.md },
  display: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6 },
  unitBig: { fontFamily: fonts.serif, fontSize: 40, color: colors.terracotta },
  number: { fontFamily: fonts.serif, fontSize: 80, color: colors.black, maxWidth: '75%' },
  unitKg: { fontFamily: fonts.sans, fontSize: fontSize.bodyLg, color: colors.muted },
  numberActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skip: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.muted, textDecorationLine: 'underline' },
  error: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.terracotta, textAlign: 'center' },
  final: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.screen },
  finalTitle: { fontFamily: fonts.serif, fontSize: fontSize.displayLg, color: colors.black, textAlign: 'center' },
  accent: { fontFamily: fonts.serifItalic, color: colors.terracotta },
  finalStats: {
    flexDirection: 'row',
    backgroundColor: colors.black,
    borderRadius: radius.card,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignSelf: 'stretch',
  },
  finalStat: { flex: 1, alignItems: 'center', gap: 4 },
  finalNum: { fontFamily: fonts.serif, fontSize: fontSize.display, color: colors.terracotta },
  finalLabel: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.ivoryMuted },
  divider: { width: 1, backgroundColor: 'transparent', borderLeftWidth: 1, borderColor: colors.ivoryMuted, opacity: 0.4 },
  footer: { padding: spacing.screen },
});
