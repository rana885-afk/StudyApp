import React, { useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSubjects } from '../viewmodels/useSubjects';
import { useTasks } from '../viewmodels/useTasks';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Highlight from '../components/Highlight';
import { colors, spacing, radius, fonts, subjectColor } from '../theme';

export default function SubjectsListScreen({ navigation }) {
  const { subjects, addSubject } = useSubjects();
  const { tasks } = useTasks();
  const [name, setName] = useState('');

  const countFor = (subjectName) =>
    tasks.filter(
      (t) => t.subject.trim().toLowerCase() === subjectName.toLowerCase()
    ).length;

  const onAdd = () => {
    try {
      addSubject(name);
      setName('');
    } catch (err) {
      Alert.alert('Cannot add subject', err.message);
    }
  };

  const renderItem = ({ item }) => {
    const count = countFor(item.name);
    const color = subjectColor(item.name);
    return (
      <TouchableOpacity
        style={[styles.cover, { backgroundColor: color }]}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('SubjectDetails', { id: item.id })}
      >
        <View style={styles.spine} />
        <View style={styles.stitch} />
        <View style={styles.label}>
          <Text style={styles.subjectName} numberOfLines={2}>{item.name}</Text>
        </View>
        <Text style={styles.count}>
          {count} {count === 1 ? 'task' : 'tasks'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.top}>
        <Highlight size={22}>
          {subjects.length} {subjects.length === 1 ? 'notebook' : 'notebooks'}
        </Highlight>
        <Text style={styles.topSub}>One for every subject you study.</Text>
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          placeholder="New subject (e.g. Mathematics)"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="words"
          value={name}
          onChangeText={setName}
          onSubmitEditing={onAdd}
        />
        <Button title="Add" onPress={onAdd} style={styles.addBtn} />
      </View>

      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState icon="library-outline" text="No subjects yet. Add your first one above." />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  top: { marginHorizontal: spacing.md, marginTop: spacing.md },
  topSub: { fontFamily: fonts.heading, fontStyle: 'italic', color: colors.textMuted, marginTop: 6 },

  addRow: { flexDirection: 'row', paddingHorizontal: spacing.md, marginTop: spacing.md },
  input: {
    flex: 1, height: 48, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, backgroundColor: colors.card, fontSize: 16, color: colors.text,
  },
  addBtn: { marginLeft: spacing.sm, paddingHorizontal: spacing.lg },

  list: { padding: spacing.md, paddingBottom: spacing.xl },
  columns: { justifyContent: 'space-between' },

  // Notebook cover
  cover: {
    width: '48%', height: 140, marginBottom: spacing.md, padding: spacing.md,
    paddingLeft: spacing.lg + 6, justifyContent: 'space-between',
    borderTopLeftRadius: 4, borderBottomLeftRadius: 4, borderTopRightRadius: 12, borderBottomRightRadius: 12,
    overflow: 'hidden',
  },
  spine: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: 14,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  stitch: {
    position: 'absolute', left: 20, right: 8, top: 8, bottom: 8,
    borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.45)', borderRadius: 6,
  },
  label: {
    backgroundColor: '#FFFEFA', paddingVertical: 8, paddingHorizontal: 10,
    borderRadius: 3, marginTop: spacing.sm,
  },
  subjectName: { fontFamily: fonts.heading, fontSize: 15, fontWeight: '700', color: colors.text },
  count: { color: '#fff', fontWeight: '700', fontSize: 12, marginBottom: 4 },
});