import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import AuthInput from '../components/AuthInput';
import Button from '../components/Button';
import Highlight from '../components/Highlight';
import StickyNoteInput from '../components/StickyNoteInput';
import { useTasks } from '../viewmodels/useTasks';
import { PRIORITIES } from '../models/Task';
import { colors, spacing, radius } from '../theme';

const PRIORITY_COLORS = { Low: colors.success, Medium: colors.accent, High: colors.danger };

export default function AddEditTaskScreen({ navigation, route }) {
  const { addTask, updateTask, getTask } = useTasks();
  const editId = route.params?.id;
  const existing = editId ? getTask(editId) : null;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [subject, setSubject] = useState(existing?.subject ?? '');
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? '');
  const [priority, setPriority] = useState(existing?.priority ?? 'Medium');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = 'Task title is required.';
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate.trim())) {
      e.dueDate = 'Use the format YYYY-MM-DD (e.g. 2026-11-05).';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSave = () => {
    if (!validate()) return;
    const data = { title, subject, dueDate: dueDate.trim(), priority, notes };
    if (existing) {
      updateTask(existing.id, { ...data, title: title.trim(), subject: subject.trim(), notes: notes.trim() });
    } else {
      addTask(data);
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
          {existing ? 'Edit task' : 'New task'}
        </Highlight>
        <Text style={styles.sub}>
          {existing ? 'Update the details below.' : 'Write it down so you can stop remembering it.'}
        </Text>

        <AuthInput
          label="Title"
          placeholder="e.g. Finish chapter 3"
          autoCapitalize="sentences"
          value={title}
          onChangeText={setTitle}
          error={errors.title}
        />
        <AuthInput
          label="Subject"
          placeholder="e.g. Mathematics"
          autoCapitalize="words"
          value={subject}
          onChangeText={setSubject}
        />
        <AuthInput
          label="Due date"
          placeholder="YYYY-MM-DD"
          keyboardType="numbers-and-punctuation"
          value={dueDate}
          onChangeText={setDueDate}
          error={errors.dueDate}
        />

        <Text style={styles.label}>Priority</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((p) => {
            const active = priority === p;
            const tint = PRIORITY_COLORS[p] || colors.primary;
            return (
              <TouchableOpacity
                key={p}
                style={[styles.chip, active && { backgroundColor: tint, borderColor: tint }]}
                onPress={() => setPriority(p)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{p}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <StickyNoteInput
          label="Notes (optional)"
          placeholder="Anything to remember..."
          autoCapitalize="sentences"
          value={notes}
          onChangeText={setNotes}
        />

        <Button title={existing ? 'Save changes' : 'Add task'} onPress={onSave} />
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
  priorityRow: { flexDirection: 'row', marginBottom: spacing.lg },
  chip: {
    flex: 1, paddingVertical: 10, borderRadius: radius.md, alignItems: 'center',
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card, marginRight: spacing.sm,
  },
  chipText: { color: colors.textMuted, fontWeight: '700' },
  chipTextActive: { color: '#fff' },
});