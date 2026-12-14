import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoalCard } from '../../src/components/GoalCard';
import { Heading } from '../../src/components/Heading';
import { PillButton } from '../../src/components/PillButton';
import { ProgressRing } from '../../src/components/ProgressRing';
import { SyncBadge } from '../../src/components/SyncBadge';
import { SyncBanner } from '../../src/components/SyncBanner';
import {
  START_DATE,
  dayNumber,
  devIgnoreStart,
  formatLong,
  greeting,
  lastNDays,
  todayKey,
  weekdayShort,
  EDIT_WINDOW_DAYS,
} from '../../src/lib/dates';
import { NOTE_MAX, parseMoney, parseWeight } from '../../src/lib/format';
import { currentStreak } from '../../src/lib/stats';
import { maybeAskForReminder, rescheduleReminders } from '../../src/notifications';
import { emptyGoals, useForge } from '../../src/store';
import { requestSync } from '../../src/sync';
import { capsLabel, colors, fonts, fontSize, radius, softShadow, spacing } from '../../src/theme';
import { GOAL_KEYS, GoalKey } from '../../src/types';

export default function TodayScreen() {
  const router = useRouter();
  const entries = useForge((s) => s.entries);
  const saveDay = useForge((s) => s.saveDay);
  const online = useForge((s) => s.online);
  const showToast = useForge((s) => s.showToast);

  const today = todayKey();
  const [date, setDate] = useState(today);
  const entry = entries[date];
  const isToday = date === today;

  const [goals, setGoals] = useState<Record<GoalKey, boolean>>(emptyGoals());
  const [money, setMoney] = useState('');
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const [showPast, setShowPast] = useState(false);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Prefill from the saved entry whenever the day (or its saved version) changes.
  useEffect(() => {
    setGoals(entry ? { ...entry.goals } : emptyGoals());
    setMoney(entry?.money != null ? String(entry.money) : '');
    setWeight(entry?.weight != null ? entry.weight.toFixed(1) : '');
    setNote(entry?.note ?? '');
    setNoteOpen(!!entry?.note);
    setError(null);
  }, [date, entry?.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => {
    if (lockTimer.current) clearTimeout(lockTimer.current);
  }, []);

  const done = GOAL_KEYS.filter((k) => goals[k]).length;
  const noFapStreak = useMemo(() => {
    // Live preview: streak as it would be with the current draft for this day.
    const preview = { ...entries, [date]: { ...(entry ?? { date, money: null, weight: null, note: '', updatedAt: 0, synced: false }), goals } };
    return currentStreak(isToday ? preview : entries, 'noFap', today);
  }, [entries, goals, date, entry, isToday, today]);

  const pastDays = lastNDays(today, EDIT_WINDOW_DAYS + 1).filter((d) => devIgnoreStart() || d >= START_DATE);
  const hasAnyEntry = Object.keys(entries).length > 0;

  async function onSave() {
    const m = parseMoney(money);
    const w = parseWeight(weight);
    if (m === undefined) return setError('Money must be a number of 0 or more.');
    if (w === undefined) return setError('Weight must be between 30 and 200 kg.');
    setError(null);
    const isFirstSave = !hasAnyEntry;
    await saveDay(date, { goals, money: m, weight: w, note: note.trim() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setLocked(true);
    if (lockTimer.current) clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => setLocked(false), 2000);
    if (!online) showToast('Offline — saved on phone. Will sync later.');
    requestSync();
    if (isFirstSave) maybeAskForReminder();
    else if (isToday) rescheduleReminders();
  }

  const buttonLabel = locked
    ? 'Day locked in ✓'
    : entry
      ? isToday
        ? 'Update Today'
        : 'Update Day'
      : isToday
        ? 'Save Today'
        : 'Save Day';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.flex}>
              <Text style={styles.greeting}>{greeting()}</Text>
              <Text style={styles.date}>{formatLong(today)}</Text>
            </View>
            <SyncBadge />
          </View>

          <SyncBanner />

          <Text style={styles.dayTitle}>
            <Text style={styles.dayAccent}>Day {Math.max(1, dayNumber(date))}</Text> of {date.slice(0, 4)}
          </Text>
          {!isToday && (
            <Pressable onPress={() => setDate(today)} hitSlop={12}>
              <Text style={styles.editingPast}>Editing {formatLong(date)} · back to today</Text>
            </Pressable>
          )}

          {!hasAnyEntry && (
            <View style={styles.emptyCard}>
              <Heading accent="waiting." before="Day one is" />
              <PillButton label="Start night check-in" variant="dark" small onPress={() => router.push('/checkin')} />
            </View>
          )}

          <View style={styles.ringWrap}>
            <ProgressRing value={done} total={GOAL_KEYS.length} />
          </View>

          <View style={styles.list}>
            {GOAL_KEYS.map((k) => (
              <GoalCard
                key={k}
                goal={k}
                done={goals[k]}
                streak={k === 'noFap' ? noFapStreak : undefined}
                onToggle={() => setGoals((g) => ({ ...g, [k]: !g[k] }))}
              />
            ))}
          </View>

          {/* Quick entry */}
          <View style={styles.quickRow}>
            <View style={styles.quickCard}>
              <Text style={styles.caps}>{isToday ? 'Money spent today' : 'Money spent'}</Text>
              <View style={styles.inputRow}>
                <Text style={styles.unit}>₹</Text>
                <TextInput
                  value={money}
                  onChangeText={setMoney}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.line}
                  style={styles.bigInput}
                  maxLength={9}
                  accessibilityLabel="Money spent in rupees"
                />
              </View>
            </View>
            <View style={styles.quickCard}>
              <Text style={styles.caps}>{isToday ? 'Weight today' : 'Weight'}</Text>
              <View style={styles.inputRow}>
                <TextInput
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  placeholder="00.0"
                  placeholderTextColor={colors.line}
                  style={styles.bigInput}
                  maxLength={5}
                  accessibilityLabel="Weight in kilograms"
                />
                <Text style={styles.unitSmall}>kg</Text>
              </View>
            </View>
          </View>

          {/* Note */}
          {noteOpen ? (
            <View style={styles.noteBox}>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="A short note about today"
                placeholderTextColor={colors.muted}
                multiline
                maxLength={NOTE_MAX}
                style={styles.noteInput}
              />
              <Text style={styles.counter}>
                {note.length}/{NOTE_MAX}
              </Text>
            </View>
          ) : (
            <Pressable onPress={() => setNoteOpen(true)} hitSlop={12} style={styles.linkWrap}>
              <Text style={styles.link}>+ Add note</Text>
            </Pressable>
          )}

          {error && <Text style={styles.error}>{error}</Text>}

          {/* Past days */}
          <Pressable onPress={() => setShowPast((v) => !v)} hitSlop={12} style={styles.linkWrap}>
            <Text style={styles.linkMuted}>{showPast ? 'Hide past days' : 'Edit a past day'}</Text>
          </Pressable>
          {showPast && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {pastDays.map((d) => {
                const sel = d === date;
                const [, , dd] = d.split('-');
                return (
                  <Pressable
                    key={d}
                    onPress={() => setDate(d)}
                    style={[styles.chip, sel && styles.chipSel]}
                    accessibilityLabel={formatLong(d)}
                  >
                    <Text style={[styles.chipDay, sel && styles.chipTextSel]}>
                      {d === today ? 'Today' : weekdayShort(d)}
                    </Text>
                    <Text style={[styles.chipNum, sel && styles.chipTextSel]}>{Number(dd)}</Text>
                    <View style={[styles.chipDot, entries[d] && styles.chipDotOn]} />
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </ScrollView>

        <View style={styles.sticky} pointerEvents="box-none">
          <PillButton label={buttonLabel} onPress={onSave} style={styles.saveBtn} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  flex: { flex: 1 },
  content: { padding: spacing.screen, paddingBottom: 120, gap: spacing.gap },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.gap },
  greeting: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodyLg, color: colors.black },
  date: { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.muted, marginTop: 2 },
  dayTitle: { fontFamily: fonts.serif, fontSize: fontSize.displaySm, color: colors.black, marginTop: spacing.sm },
  dayAccent: { fontFamily: fonts.serifItalic, color: colors.terracotta },
  editingPast: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.terracotta },
  emptyCard: {
    backgroundColor: colors.ivoryDeep,
    borderRadius: radius.card,
    padding: spacing.screen,
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  ringWrap: { alignItems: 'center', paddingVertical: spacing.sm },
  list: { gap: spacing.gap },
  quickRow: { flexDirection: 'row', gap: spacing.gap, marginTop: spacing.sm },
  quickCard: {
    flex: 1,
    backgroundColor: colors.ivory,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
    ...softShadow,
  },
  caps: { ...capsLabel, fontSize: fontSize.capsSm, color: colors.muted },
  inputRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  unit: { fontFamily: fonts.serif, fontSize: fontSize.headingSm, color: colors.terracotta },
  unitSmall: { fontFamily: fonts.sans, fontSize: fontSize.body, color: colors.muted },
  bigInput: {
    flex: 1,
    fontFamily: fonts.serif,
    fontSize: fontSize.heading,
    color: colors.black,
    padding: 0,
    minHeight: 44,
  },
  noteBox: { backgroundColor: colors.ivoryDeep, borderRadius: radius.card, padding: spacing.md },
  noteInput: {
    fontFamily: fonts.sans,
    fontSize: fontSize.body,
    color: colors.black,
    minHeight: 64,
    textAlignVertical: 'top',
    padding: 0,
  },
  counter: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted, alignSelf: 'flex-end' },
  linkWrap: { minHeight: 32, justifyContent: 'center' },
  link: { fontFamily: fonts.sansMedium, fontSize: fontSize.body, color: colors.terracotta },
  linkMuted: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.muted, textDecorationLine: 'underline' },
  error: { fontFamily: fonts.sansMedium, fontSize: fontSize.bodySm, color: colors.terracotta },
  chips: { gap: spacing.sm, paddingVertical: 4 },
  chip: {
    width: 56,
    paddingVertical: 10,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    gap: 2,
  },
  chipSel: { backgroundColor: colors.black, borderColor: colors.black },
  chipDay: { fontFamily: fonts.sans, fontSize: fontSize.capsSm, color: colors.muted },
  chipNum: { fontFamily: fonts.serif, fontSize: 22, color: colors.black },
  chipTextSel: { color: colors.ivory },
  chipDot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  chipDotOn: { backgroundColor: colors.terracotta },
  sticky: { position: 'absolute', left: spacing.screen, right: spacing.screen, bottom: spacing.md },
  saveBtn: { shadowColor: colors.shadow, shadowOpacity: 0.12, shadowRadius: 16, elevation: 4 },
});
