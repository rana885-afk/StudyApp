import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTimer, MIN_MINUTES, MAX_MINUTES, clampMinutes } from '../viewmodels/useTimer';
import { colors, spacing, radius, shadow, fonts } from '../theme';

const PRESETS = [
  { label: '25 / 5', study: 25, rest: 5 },
  { label: '50 / 10', study: 50, rest: 10 },
  { label: '90 / 15', study: 90, rest: 15 },
];

function DurationControl({ label, value, onChange, tint, disabled }) {
  const [text, setText] = useState(String(value));

  // Keep the box in sync when value changes from +/- buttons or presets
  useEffect(() => {
    setText(String(value));
  }, [value]);

  const onType = (t) => {
    const digits = t.replace(/[^0-9]/g, '').slice(0, 3);
    setText(digits);
    if (digits && parseInt(digits, 10) >= MIN_MINUTES) onChange(clampMinutes(digits));
  };

  return (
    <View style={[styles.durBox, disabled && { opacity: 0.5 }]}>
      <Text style={[styles.durLabel, { color: tint }]}>{label}</Text>
      <View style={styles.durRow}>
        <TouchableOpacity
          style={styles.stepBtn}
          onPress={() => onChange(clampMinutes(value - 5))}
          disabled={disabled}
        >
          <Ionicons name="remove" size={18} color={colors.text} />
        </TouchableOpacity>
        <TextInput
          style={styles.durInput}
          value={text}
          onChangeText={onType}
          onBlur={() => setText(String(value))}
          keyboardType="number-pad"
          editable={!disabled}
          selectTextOnFocus
        />
        <TouchableOpacity
          style={styles.stepBtn}
          onPress={() => onChange(clampMinutes(value + 5))}
          disabled={disabled}
        >
          <Ionicons name="add" size={18} color={colors.text} />
        </TouchableOpacity>
      </View>
      <Text style={styles.durUnit}>minutes</Text>
    </View>
  );
}

export default function PomodoroTimerScreen() {
  const {
    mode, isRunning, completedSessions, display, progress,
    studyMin, breakMin, setStudyMinutes, setBreakMinutes,
    start, pause, reset, switchMode,
  } = useTimer();

  const isStudy = mode === 'study';
  const tint = isStudy ? colors.primary : colors.success;

  const applyPreset = (p) => {
    switchMode('study');
    setStudyMinutes(p.study);
    setBreakMinutes(p.rest);
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Mode switch */}
        <View style={styles.modes}>
          {[
            { key: 'study', label: `Study · ${studyMin} min` },
            { key: 'break', label: `Break · ${breakMin} min` },
          ].map((m) => {
            const active = mode === m.key;
            return (
              <TouchableOpacity
                key={m.key}
                style={[styles.modeBtn, active && styles.modeActive]}
                onPress={() => switchMode(m.key)}
              >
                <Text style={[styles.modeText, active && styles.modeTextActive]}>{m.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Timer card */}
        <View style={[styles.timerCard, { backgroundColor: tint }]}>
          <Text style={styles.modeLabel}>{isStudy ? '🍅 FOCUS TIME' : '☕ BREAK TIME'}</Text>
          <Text style={styles.time}>{display}</Text>
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>

          {/* One tomato per completed focus session */}
          <View style={styles.tomatoRow}>
            {Array.from({ length: Math.min(completedSessions, 8) }).map((_, i) => (
              <Text key={i} style={styles.tomato}>🍅</Text>
            ))}
          </View>
          <Text style={styles.roundsText}>
            {completedSessions === 0
              ? 'No tomatoes yet. Start your first round!'
              : `${completedSessions} focus ${completedSessions === 1 ? 'session' : 'sessions'} completed`}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity style={styles.sideBtn} onPress={reset} accessibilityLabel="Reset">
            <Ionicons name="refresh" size={22} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.mainBtn, { backgroundColor: tint }]}
            onPress={isRunning ? pause : start}
            accessibilityLabel={isRunning ? 'Pause' : 'Start'}
          >
            <Ionicons name={isRunning ? 'pause' : 'play'} size={32} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sideBtn}
            onPress={() => switchMode(isStudy ? 'break' : 'study')}
            accessibilityLabel="Skip"
          >
            <Ionicons name="play-skip-forward" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Customize */}
        <Text style={styles.section}>Customize your session</Text>
        <View style={styles.durWrap}>
          <DurationControl
            label="STUDY"
            value={studyMin}
            onChange={setStudyMinutes}
            tint={colors.primary}
            disabled={isRunning}
          />
          <DurationControl
            label="BREAK"
            value={breakMin}
            onChange={setBreakMinutes}
            tint={colors.success}
            disabled={isRunning}
          />
        </View>
        <Text style={styles.hint}>
          Any value from {MIN_MINUTES} to {MAX_MINUTES} minutes. Pause the timer to edit.
        </Text>

        <Text style={styles.section}>Quick presets</Text>
        <View style={styles.presets}>
          {PRESETS.map((p) => (
            <TouchableOpacity
              key={p.label}
              style={[styles.preset, isRunning && { opacity: 0.5 }]}
              onPress={() => applyPreset(p)}
              disabled={isRunning}
            >
              <Text style={styles.presetText}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl },

  modes: {
    flexDirection: 'row', backgroundColor: colors.border, borderRadius: radius.md,
    padding: 4, marginBottom: spacing.md,
  },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center' },
  modeActive: { backgroundColor: colors.card, ...shadow },
  modeText: { color: colors.textMuted, fontWeight: '700' },
  modeTextActive: { color: colors.text },

  timerCard: {
    borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center', borderWidth: 0,
  },
  modeLabel: { color: 'rgba(255,255,255,0.85)', fontWeight: '800', letterSpacing: 2, fontSize: 12 },
  time: {
    fontFamily: fonts.heading, color: '#fff', fontSize: 76, fontWeight: '700',
    marginVertical: spacing.sm, letterSpacing: 2,
  },
  barBg: {
    alignSelf: 'stretch', height: 6, borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden',
  },
  barFill: { height: 6, borderRadius: 3, backgroundColor: '#fff' },
  tomatoRow: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: spacing.sm,
  },
  tomato: { fontSize: 20, marginHorizontal: 2 },
  roundsText: { color: 'rgba(255,255,255,0.9)', marginTop: spacing.sm, fontSize: 13 },

  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.lg,
  },
  mainBtn: {
    width: 72, height: 72, borderRadius: radius.lg, alignItems: 'center',
    justifyContent: 'center', marginHorizontal: spacing.lg,
  },
  sideBtn: {
    width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.card,
    alignItems: 'center', justifyContent: 'center', ...shadow,
  },

  section: {
    fontFamily: fonts.heading, fontSize: 19, fontWeight: '700', color: colors.text,
    marginTop: spacing.lg, marginBottom: spacing.sm,
  },
  durWrap: { flexDirection: 'row' },
  durBox: {
    flex: 1, backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, marginRight: spacing.sm, alignItems: 'center', ...shadow,
  },
  durLabel: { fontWeight: '800', fontSize: 12, letterSpacing: 1.5 },
  durRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  stepBtn: {
    width: 32, height: 32, borderRadius: radius.sm, backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  durInput: {
    minWidth: 56, textAlign: 'center', fontFamily: fonts.heading, fontSize: 28,
    fontWeight: '700', color: colors.text, marginHorizontal: spacing.xs,
  },
  durUnit: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  hint: { color: colors.textMuted, fontSize: 12, marginTop: spacing.sm },

  presets: { flexDirection: 'row' },
  preset: {
    paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.md,
    backgroundColor: colors.primaryLight, marginRight: spacing.sm,
  },
  presetText: { color: colors.primary, fontWeight: '800' },
});