import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSubjects } from '../viewmodels/useSubjects';
import { useTasks } from '../viewmodels/useTasks';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { colors, spacing, radius, fonts, subjectColor } from '../theme';

export default function SubjectDetailsScreen({ navigation, route }) {
  const { getSubject, deleteSubject } = useSubjects();
  const { tasks, toggleComplete } = useTasks();
  const subject = getSubject(route.params?.id);

  // The subject may have just been deleted
  if (!subject) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState icon="help-circle-outline" text="This subject no longer exists." />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const color = subjectColor(subject.name);

  const subjectTasks = tasks.filter(
    (t) => t.subject.trim().toLowerCase() === subject.name.toLowerCase()
  );
  const doneCount = subjectTasks.filter((t) => t.completed).length;
  const percent = subjectTasks.length ? Math.round((doneCount / subjectTasks.length) * 100) : 0;

  const onDelete = () => {
    Alert.alert(
      'Delete subject',
      'The subject will be removed. Its tasks will not be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteSubject(subject.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <Card
      accent={item.completed ? colors.border : color}
      onPress={() => navigation.navigate('TaskDetails', { id: item.id })}
    >
      <View style={styles.taskRow}>
        <TouchableOpacity
          style={[styles.check, item.completed && styles.checkDone]}
          onPress={() => toggleComplete(item.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {item.completed && <Ionicons name="checkmark" size={16} color="#fff" />}
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.taskTitle, item.completed && styles.taskDone]}>{item.title}</Text>
          {!!item.dueDate && <Text style={styles.meta}>Due {item.dueDate}</Text>}
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      {/* Notebook cover */}
      <View style={[styles.banner, { backgroundColor: color }]}>
        <View style={styles.spine} />
        <View style={styles.label}>
          <Text style={styles.bannerTitle}>{subject.name}</Text>
        </View>
        <Text style={styles.bannerSub}>
          {doneCount} of {subjectTasks.length} tasks completed
        </Text>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${percent}%` }]} />
        </View>
      </View>

      <FlatList
        data={subjectTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="reader-outline"
            text={`No tasks yet. When you add a task, type "${subject.name}" in its Subject field.`}
          />
        }
        ListFooterComponent={
          <View>
            <Button
              title="Study videos on YouTube"
              icon="logo-youtube"
              onPress={() => navigation.navigate('StudyVideos', { subject: subject.name })}
              style={{ marginTop: spacing.lg }}
            />
            <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
              <Text style={styles.deleteText}>Delete subject</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  banner: {
    padding: spacing.lg, paddingLeft: spacing.lg + 14, overflow: 'hidden',
    borderBottomRightRadius: 16,
  },
  spine: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: 14,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  label: {
    alignSelf: 'flex-start', backgroundColor: '#FFFEFA',
    paddingVertical: 8, paddingHorizontal: 14, borderRadius: 3,
  },
  bannerTitle: { fontFamily: fonts.heading, fontSize: 26, fontWeight: '700', color: colors.text },
  bannerSub: { fontSize: 14, color: '#fff', fontWeight: '600', marginTop: spacing.md },
  barBg: {
    height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)',
    marginTop: spacing.sm, overflow: 'hidden',
  },
  barFill: { height: 6, borderRadius: 3, backgroundColor: '#fff' },

  list: { padding: spacing.md, paddingBottom: spacing.xl },
  taskRow: { flexDirection: 'row', alignItems: 'center' },
  check: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.textMuted,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  checkDone: { backgroundColor: colors.success, borderColor: colors.success },
  taskTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  taskDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    height: 48, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.danger,
    marginTop: spacing.md,
  },
  deleteText: { color: colors.danger, fontSize: 15, fontWeight: '700', marginLeft: 8 },
  backBtn: { alignSelf: 'center', marginTop: spacing.lg },
  backText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
});