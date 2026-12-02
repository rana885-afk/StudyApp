import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import AuthInput from '../components/AuthInput';
import Button from '../components/Button';
import Highlight from '../components/Highlight';
import StickyNoteInput from '../components/StickyNoteInput';
import { useSchedule } from '../viewmodels/useSchedule';
import { useSubjects } from '../viewmodels/useSubjects';
import { parseTime12, formatTime12 } from '../utils/time';
import { colors, spacing, radius } from '../theme';

export default function AddStudySessionScreen({ navigation, route }) {
  const { days, addSession, updateSession, getSession } = useSchedule();
  const { subjects } = useSubjects();
  const editId = route.params?.id;
  const existing = editId ? getSession(editId) : null;

  const [subject, setSubject] = useState(existing?.subject ?? '');
  const [day, setDay] = useState(existing?.day ?? route.params?.day ?? days[0]);
  const [startTime, setStartTime] = useState(formatTime12(existing?.startTime));
  const [endTime, setEndTime] = useState(formatTime12(existing?.endTime));
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    const start24 = parseTime12(startTime);
    const end24 = parseTime12(endTime);

    if (!subject.trim()) {
      e.subject = 'Pick a subject.';
    } else if (!subjects.some((s) => s.name.toLowerCase() === subject.trim().toLowerCase())) {
      e.subject = 'Choose one of your subjects.';
    }
    if (!start24) e.startTime = 'Use h:mm AM/PM (e.g. 4:30 PM).';
    if (!end24) e.endTime = 'Use h:mm AM/PM (e.g. 6:00 PM).';
    if (start24 && end24 && end24 <= start24) {
      e.endTime = 'End time must be after start time.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSave = () => {
    if (!validate()) return;
    const data = {
      subject: subject.trim(),
      day,
      startTime: parseTime12(startTime), // saved as 24h
      endTime: parseTime12(endTime),
      notes: notes.trim(),
    };
    if (existing) {
      updateSession(existing.id, data);
    } else {
      addSession(data);
    }
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Highlight size={28} style={styles.header}>
          {existing ? 'Edit session' : 'New study session'}
        </Highlight>
        <Text style={styles.sub}>
          {existing ? 'Change when and what you study.' : 'Block out the time so it actually happens.'}
        </Text>

        <Text style={styles.label}>Subject</Text>
        {subjects.length === 0 ? (
          <Text style={styles.hint}>
            You have no subjects yet. Add one from the Subjects tab first.
          </Text>
        ) : (
          <View style={styles.dayWrap}>
            {subjects.map((s) => {
              const active = subject.trim().toLowerCase() === s.name.toLowerCase();
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSubject(s.name)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{s.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        {!!errors.subject && <Text style={styles.errorText}>{errors.subject}</Text>}

        <Text style={styles.label}>Day</Text>
        <View style={styles.dayWrap}>
          {days.map((d) => {
            const active = day === d;
            return (
              <TouchableOpacity
                key={d}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setDay(d)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {d.slice(0, 3)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.timeRow}>
          <View style={styles.timeCol}>
            <AuthInput
              label="Start time"
              placeholder="4:30 PM"
              autoCapitalize="characters"
              value={startTime}
              onChangeText={setStartTime}
              error={errors.startTime}
            />
          </View>
          <View style={styles.timeCol}>
            <AuthInput
              label="End time"
              placeholder="6:00 PM"
              autoCapitalize="characters"
              value={endTime}
              onChangeText={setEndTime}
              error={errors.endTime}
            />
          </View>
        </View>

        <StickyNoteInput
          label="Notes (optional)"
          placeholder="What will you study?"
          autoCapitalize="sentences"
          value={notes}
          onChangeText={setNotes}
        />

        <Button title={existing ? 'Save changes' : 'Add session'} onPress={onSave} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  header: { marginTop: spacing.xs },
  sub: { color: colors.textMuted, marginTop: spacing.sm, marginBottom: spacing.lg },
  label: {
    fontSize: 11, fontWeight: '800', letterSpacing: 1.2,
    color: colors.textMuted, textTransform: 'uppercase', marginBottom: spacing.sm,
  },
  hint: { color: colors.textMuted, marginBottom: spacing.md },
  errorText: { color: colors.danger, fontSize: 13, marginBottom: spacing.md },
  dayWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md },
  chip: {
    paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card,
    marginRight: spacing.sm, marginBottom: spacing.sm,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textMuted, fontWeight: '700' },
  chipTextActive: { color: '#fff' },
  timeRow: { flexDirection: 'row' },
  timeCol: { flex: 1, marginRight: spacing.sm },
});