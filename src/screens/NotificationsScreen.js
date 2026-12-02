import React from 'react';
import { View, Text, Switch, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useReminders } from '../viewmodels/useReminders';
import { useTasks } from '../viewmodels/useTasks';
import { todayString, toDateString, addDays } from '../utils/dates';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { colors, spacing, radius, shadow, fonts } from '../theme';

export default function NotificationsScreen({ navigation }) {
  const { enabled, enable, disable, scheduledCount } = useReminders();
  const { tasks } = useTasks();

  const onToggle = async (value) => {
    try {
      if (value) await enable();
      else await disable();
    } catch (err) {
      Alert.alert('Reminders', err.message);
    }
  };

  const today = todayString();
  const weekLimit = toDateString(addDays(new Date(), 7));

  const withDate = tasks
    .filter((t) => !t.completed && t.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const overdue = withDate.filter((t) => t.dueDate < today);
  const soon = withDate.filter((t) => t.dueDate >= today && t.dueDate <= weekLimit);
  const later = withDate.filter((t) => t.dueDate > weekLimit);

  const Section = ({ title, items, color }) =>
    items.length === 0 ? null : (
      <View>
        <Text style={[styles.section, { color }]}>
          {title} ({items.length})
        </Text>
        {items.map((t) => (
          <Card
            key={t.id}
            accent={color}
            onPress={() => navigation.navigate('TaskDetails', { id: t.id })}
          >
            <View style={styles.rowInner}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{t.title}</Text>
                <Text style={styles.rowMeta}>
                  {[t.subject, `Due ${t.dueDate}`].filter(Boolean).join('  ·  ')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </Card>
        ))}
      </View>
    );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.settingCard}>
          <View style={{ flex: 1, paddingRight: spacing.md }}>
            <Text style={styles.settingTitle}>Task reminders</Text>
            <Text style={styles.settingText}>
              Get a notification the evening before (6 PM) and the morning of the due date (9 AM).
            </Text>
            {enabled && (
              <Text style={styles.settingCount}>{scheduledCount} reminders scheduled</Text>
            )}
          </View>
          <Switch
            value={enabled}
            onValueChange={onToggle}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#fff"
          />
        </View>

        <Section title="Overdue" items={overdue} color={colors.danger} />
        <Section title="Due in the next 7 days" items={soon} color="#9A6B12" />
        <Section title="Later" items={later} color={colors.textMuted} />

        {withDate.length === 0 && (
          <EmptyState
            icon="notifications-outline"
            text="No upcoming tasks. Add a due date to a task and it will appear here."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl },
  settingCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, ...shadow,
  },
  settingTitle: { fontFamily: fonts.heading, fontSize: 18, fontWeight: '700', color: colors.text },
  settingText: { color: colors.textMuted, marginTop: 4, fontSize: 13 },
  settingCount: { color: colors.primary, marginTop: 6, fontWeight: '700', fontSize: 13 },
  section: {
    fontFamily: fonts.heading, fontSize: 17, fontWeight: '700',
    marginTop: spacing.lg, marginBottom: spacing.sm,
  },
  rowInner: { flexDirection: 'row', alignItems: 'center' },
  rowTitle: { fontWeight: '700', color: colors.text, fontSize: 15 },
  rowMeta: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
});