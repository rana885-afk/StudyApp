import React, { useState } from 'react';
import { View, Text, FlatList, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSchedule } from '../viewmodels/useSchedule';
import { useTasks } from '../viewmodels/useTasks';
import { formatTime12 } from '../utils/time';
import { dateStringForDayInWeek } from '../utils/dates';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { colors, spacing, radius, fonts, subjectColor } from '../theme';

const JS_DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export default function WeeklyScheduleScreen({ navigation }) {
  const { days, sessions, sessionsForDay } = useSchedule();
  const { tasks, toggleComplete } = useTasks();
  const [selectedDay, setSelectedDay] = useState(JS_DAY_NAMES[new Date().getDay()]);

  // Tasks whose due date falls on this day of the current week
  const tasksForDay = (day) => {
    const date = dateStringForDayInWeek(day, days[0]);
    if (!date) return [];
    return tasks.filter((t) => t.dueDate === date);
  };

  const weekTaskCount = days.reduce((sum, d) => sum + tasksForDay(d).length, 0);

  const daySessions = sessionsForDay(selectedDay);
  const dayTasks = tasksForDay(selectedDay);

  // One list: sessions first, then a "Tasks due" header, then the tasks
  const data = [
    ...daySessions.map((s) => ({ type: 'session', key: `s-${s.id}`, item: s })),
    ...(dayTasks.length > 0
      ? [{ type: 'header', key: 'tasks-header' }]
      : []),
    ...dayTasks.map((t) => ({ type: 'task', key: `t-${t.id}`, item: t })),
  ];

  const renderSession = (item) => {
    const color = subjectColor(item.subject);
    return (
      <Card
        accent={color}
        onPress={() => navigation.navigate('SessionDetails', { id: item.id })}
      >
        <View style={styles.cardRow}>
          <View style={styles.timeBox}>
            <Text style={[styles.time, { color }]}>{formatTime12(item.startTime)}</Text>
            <Text style={styles.timeTo}>to</Text>
            <Text style={[styles.time, { color }]}>{formatTime12(item.endTime)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.subject}>{item.subject}</Text>
            {!!item.notes && (
              <Text style={styles.notes} numberOfLines={1}>{item.notes}</Text>
            )}
          </View>
        </View>
      </Card>
    );
  };

  const renderTask = (item) => {
    const color = subjectColor(item.subject);
    return (
      <Card
        accent={color}
        onPress={() => navigation.navigate('TaskDetails', { id: item.id })}
      >
        <View style={styles.cardRow}>
          <TouchableOpacity
            onPress={() => toggleComplete(item.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel={item.completed ? 'Mark as pending' : 'Mark as completed'}
            style={styles.check}
          >
            <Ionicons
              name={item.completed ? 'checkmark-circle' : 'ellipse-outline'}
              size={26}
              color={item.completed ? colors.primary : colors.textMuted}
            />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.subject, item.completed && styles.done]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            {!!item.subject && (
              <Text style={[styles.notes, { color }]} numberOfLines={1}>{item.subject}</Text>
            )}
          </View>
        </View>
      </Card>
    );
  };

  const renderItem = ({ item: row }) => {
    if (row.type === 'header') {
      return <Text style={styles.sectionTitle}>Tasks due</Text>;
    }
    return row.type === 'session' ? renderSession(row.item) : renderTask(row.item);
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <Text style={styles.summary}>
        {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} planned
        {' · '}
        {weekTaskCount} {weekTaskCount === 1 ? 'task' : 'tasks'} due this week
      </Text>

      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayRow}
        >
          {days.map((day) => {
            const active = day === selectedDay;
            const count = sessionsForDay(day).length + tasksForDay(day).length;
            return (
              <TouchableOpacity
                key={day}
                style={[styles.dayTab, active && styles.dayTabActive]}
                onPress={() => setSelectedDay(day)}
              >
                <Text style={[styles.dayText, active && styles.dayTextActive]}>
                  {day.slice(0, 3)}
                </Text>
                <Text style={[styles.dayCount, active && styles.dayCountActive]}>{count}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <Text style={styles.dayTitle}>{selectedDay}</Text>

      <FlatList
        data={data}
        keyExtractor={(row) => row.key}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            text={`Nothing planned on ${selectedDay}. Tap + to add a study session.`}
          />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddStudySession', { day: selectedDay })}
        accessibilityLabel="Add session"
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  summary: {
    fontFamily: fonts.heading, fontSize: 15, color: colors.textMuted,
    marginHorizontal: spacing.md, marginTop: spacing.sm,
  },

  tabsWrap: { marginTop: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  dayRow: { paddingHorizontal: spacing.md },
  dayTab: {
    alignItems: 'center', paddingVertical: 8, paddingHorizontal: 14, marginRight: spacing.sm,
    borderBottomWidth: 3, borderBottomColor: 'transparent',
  },
  dayTabActive: { borderBottomColor: colors.primary },
  dayText: { color: colors.textMuted, fontWeight: '700' },
  dayTextActive: { color: colors.primary, fontWeight: '800' },
  dayCount: { color: colors.border, fontSize: 12, marginTop: 2, fontWeight: '700' },
  dayCountActive: { color: colors.primary },

  dayTitle: {
    fontFamily: fonts.heading, fontSize: 22, fontWeight: '700', color: colors.text,
    marginHorizontal: spacing.md, marginTop: spacing.md, marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.heading, fontSize: 14, fontWeight: '700', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 1,
    marginTop: spacing.md, marginBottom: spacing.xs,
  },
  list: { padding: spacing.md, paddingTop: spacing.sm, paddingBottom: 100 },

  cardRow: { flexDirection: 'row', alignItems: 'center' },
  timeBox: {
    alignItems: 'center', paddingRight: spacing.md, marginRight: spacing.md,
    borderRightWidth: 1, borderRightColor: colors.border,
  },
  check: { marginRight: spacing.md },
  time: { fontWeight: '800', fontSize: 13 },
  timeTo: { fontSize: 11, color: colors.textMuted },
  subject: { fontFamily: fonts.heading, fontSize: 17, fontWeight: '700', color: colors.text },
  done: { textDecorationLine: 'line-through', color: colors.textMuted },
  notes: { fontSize: 13, color: colors.textMuted, marginTop: 2 },

  fab: {
    position: 'absolute', right: spacing.lg, bottom: spacing.lg, width: 56, height: 56,
    borderRadius: radius.md, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
});