import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../viewmodels/useTasks';
import { todayString } from '../utils/dates';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { colors, spacing, radius, shadow, fonts } from '../theme';

const PRIORITY_COLORS = { Low: colors.success, Medium: colors.accent, High: colors.danger };

function InfoRow({ icon, label, value, last }) {
  return (
    <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
      <Ionicons name={icon} size={18} color={colors.primary} style={{ marginRight: spacing.md }} />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value || '-'}</Text>
      </View>
    </View>
  );
}

export default function TaskDetailsScreen({ navigation, route }) {
  const { getTask } = useTasks();
  const task = getTask(route.params?.id);

  // The task may have just been deleted
  if (!task) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState icon="help-circle-outline" text="This task no longer exists." />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const overdue = !task.completed && task.dueDate && task.dueDate < todayString();
  const status = task.completed
    ? { text: 'Completed', color: colors.success, bg: colors.successLight }
    : overdue
    ? { text: 'Overdue', color: colors.danger, bg: colors.dangerLight }
    : { text: 'Pending', color: colors.primary, bg: colors.primaryLight };
  const accent = PRIORITY_COLORS[task.priority] || colors.border;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.accent, { backgroundColor: accent }]} />
          <View style={styles.heroBody}>
            <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
              <Text style={[styles.statusText, { color: status.color }]}>{status.text}</Text>
            </View>
            <Text style={styles.title}>{task.title}</Text>
            <Text style={styles.priority}>{task.priority} priority</Text>
          </View>
        </View>

        <View style={styles.card}>
          <InfoRow icon="book-outline" label="Subject" value={task.subject} />
          <InfoRow icon="calendar-outline" label="Due date" value={task.dueDate} />
          <InfoRow icon="document-text-outline" label="Notes" value={task.notes} />
          <InfoRow
            icon="time-outline"
            label="Created"
            value={task.createdAt ? task.createdAt.slice(0, 10) : ''}
            last
          />
        </View>

        <Button
          title="Edit task"
          icon="create-outline"
          onPress={() => navigation.navigate('AddEditTask', { id: task.id })}
        />

        <Text style={styles.hint}>To complete or delete a task, go back to the Tasks list.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl },

  hero: {
    flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.md,
    overflow: 'hidden', marginBottom: spacing.md, ...shadow,
  },
  accent: { width: 6 },
  heroBody: { flex: 1, padding: spacing.lg },
  statusPill: {
    alignSelf: 'flex-start', borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 4,
  },
  statusText: { fontWeight: '800', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  title: {
    fontFamily: fonts.heading, fontSize: 26, fontWeight: '700',
    color: colors.text, marginTop: spacing.md,
  },
  priority: { color: colors.textMuted, marginTop: spacing.sm, fontSize: 13 },

  card: {
    backgroundColor: colors.card, borderRadius: radius.md,
    paddingHorizontal: spacing.md, marginBottom: spacing.lg, ...shadow,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  rowLabel: { fontSize: 11, color: colors.textMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 2 },
  rowValue: { fontSize: 16, color: colors.text, fontWeight: '600' },

  hint: { textAlign: 'center', color: colors.textMuted, fontSize: 12, marginTop: spacing.md },
  backBtn: { alignSelf: 'center', marginTop: spacing.lg },
  backText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
});