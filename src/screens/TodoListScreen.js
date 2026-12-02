import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../viewmodels/useTasks';
import { todayString } from '../utils/dates';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Highlight from '../components/Highlight';
import { colors, spacing, radius, fonts, subjectColor } from '../theme';

const PRIORITY_COLORS = { Low: colors.success, Medium: colors.accent, High: colors.danger };

const FILTERS = [
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Done' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'all', label: 'All' },
];

export default function TodoListScreen({ navigation }) {
  const { pendingTasks, completedTasks, toggleComplete, deleteTask } = useTasks();
  const [filter, setFilter] = useState('pending');
  const [query, setQuery] = useState('');

  const todayStr = todayString();
  const isOverdue = (t) => !t.completed && t.dueDate && t.dueDate < todayStr;

  const counts = useMemo(
    () => ({
      pending: pendingTasks.length,
      completed: completedTasks.length,
      overdue: pendingTasks.filter(isOverdue).length,
      all: pendingTasks.length + completedTasks.length,
    }),
    [pendingTasks, completedTasks]
  );

  const data = useMemo(() => {
    let list;
    if (filter === 'pending') list = pendingTasks;
    else if (filter === 'completed') list = completedTasks;
    else if (filter === 'overdue') list = pendingTasks.filter(isOverdue);
    else list = [...pendingTasks, ...completedTasks];

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.subject || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [filter, query, pendingTasks, completedTasks]);

  const confirmDelete = (task) =>
    Alert.alert('Delete task', `Delete "${task.title}"? This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTask(task.id) },
    ]);

  const emptyMessage = () => {
    if (query.trim()) return 'No tasks match your search.';
    if (filter === 'pending') return 'All caught up. Tap + to add a task.';
    if (filter === 'completed') return 'Nothing completed yet. You got this.';
    if (filter === 'overdue') return 'No overdue tasks. Nice work.';
    return 'No tasks yet. Tap + to add one.';
  };

  const renderItem = ({ item }) => {
    const late = isOverdue(item);
    return (
      <Card
       accent={item.completed ? colors.border : item.subject ? subjectColor(item.subject) : colors.border}
        onPress={() => navigation.navigate('TaskDetails', { id: item.id })}
      >
        <View style={styles.cardRow}>
          <TouchableOpacity
            style={[styles.check, item.completed && styles.checkDone]}
            onPress={() => toggleComplete(item.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel={item.completed ? 'Mark as pending' : 'Mark as completed'}
          >
            {item.completed && <Ionicons name="checkmark" size={16} color="#fff" />}
          </TouchableOpacity>

          <View style={styles.cardBody}>
            <Text style={[styles.taskTitle, item.completed && styles.taskDone]} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={styles.metaRow}>
              {late && <Text style={[styles.stamp, styles.stampRed]}>OVERDUE</Text>}
              {item.completed && <Text style={[styles.stamp, styles.stampGreen]}>DONE</Text>}
              <Text style={styles.meta} numberOfLines={1}>
                {[
                  item.subject,
                  item.dueDate ? `Due ${item.dueDate}` : null,
                  item.priority ? `${item.priority} priority` : null,
                ]
                  .filter(Boolean)
                  .join('  ·  ')}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => confirmDelete(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Delete task"
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.top}>
        <Highlight size={22}>{counts.pending} to do</Highlight>
        <Text style={styles.topSub}>
          {counts.overdue > 0
            ? `${counts.overdue} overdue. Start with those.`
            : counts.pending === 0
            ? 'A clean page. Enjoy it.'
            : 'Nothing overdue. Keep it that way.'}
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks or subjects"
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {f.label} {counts[f.key]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<EmptyState icon="reader-outline" text={emptyMessage()} />}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddEditTask')}
        accessibilityLabel="Add task"
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  top: { marginHorizontal: spacing.md, marginTop: spacing.md },
  topSub: { fontFamily: fonts.heading, fontStyle: 'italic', color: colors.textMuted, marginTop: 6 },

  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    marginHorizontal: spacing.md, marginTop: spacing.md,
    paddingHorizontal: spacing.md, height: 44,
  },
  searchInput: { flex: 1, marginLeft: spacing.sm, color: colors.text, fontSize: 15 },

  filters: {
    flexDirection: 'row', marginHorizontal: spacing.md, marginTop: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  tab: { paddingVertical: 10, marginRight: spacing.lg, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.primary },
  tabText: { color: colors.textMuted, fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: colors.primary, fontWeight: '800' },

  list: { padding: spacing.md, paddingBottom: 100 },

  cardRow: { flexDirection: 'row', alignItems: 'center' },
  check: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.textMuted,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  checkDone: { backgroundColor: colors.success, borderColor: colors.success },
  cardBody: { flex: 1, marginRight: spacing.sm },
  taskTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  taskDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  meta: { flex: 1, fontSize: 12, color: colors.textMuted },

  // Rubber-stamp look
  stamp: {
    fontSize: 10, fontWeight: '800', letterSpacing: 1.5, borderWidth: 1.5, borderRadius: 3,
    paddingHorizontal: 5, paddingVertical: 1, marginRight: 8, transform: [{ rotate: '-4deg' }],
  },
  stampRed: { color: colors.danger, borderColor: colors.danger },
  stampGreen: { color: colors.success, borderColor: colors.success },

  fab: {
    position: 'absolute', right: spacing.lg, bottom: spacing.lg, width: 56, height: 56,
    borderRadius: radius.md, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
});