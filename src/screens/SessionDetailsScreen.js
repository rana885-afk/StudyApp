import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSchedule } from '../viewmodels/useSchedule';
import { formatTime12 } from '../utils/time';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { colors, spacing, radius, shadow, fonts } from '../theme';

function Row({ label, value, last }) {
  return (
    <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || '-'}</Text>
    </View>
  );
}

export default function SessionDetailsScreen({ navigation, route }) {
  const { getSession, deleteSession } = useSchedule();
  const session = getSession(route.params?.id);

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState icon="help-circle-outline" text="This session no longer exists." />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const onDelete = () => {
    Alert.alert('Delete session', 'Are you sure you want to delete this session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteSession(session.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{session.subject}</Text>
        <View style={styles.rule} />

        <View style={styles.timePill}>
          <Ionicons name="time-outline" size={16} color={colors.primary} />
          <Text style={styles.timeText}>
            {session.day}  ·  {formatTime12(session.startTime)} - {formatTime12(session.endTime)}
          </Text>
        </View>

        <View style={styles.card}>
          <Row label="Subject" value={session.subject} />
          <Row label="Day" value={session.day} />
          <Row label="Start time" value={formatTime12(session.startTime)} />
          <Row label="End time" value={formatTime12(session.endTime)} />
          <Row label="Notes" value={session.notes} last />
        </View>

        <Button
          title="Edit session"
          icon="create-outline"
          onPress={() => navigation.navigate('AddStudySession', { id: session.id })}
        />

        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
          <Text style={styles.deleteText}>Delete session</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { fontFamily: fonts.heading, fontSize: 32, fontWeight: '700', color: colors.text },
  rule: { width: 40, height: 3, backgroundColor: colors.primary, marginTop: spacing.sm },
  timePill: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: radius.sm, marginTop: spacing.md, marginBottom: spacing.lg,
  },
  timeText: { color: colors.primary, fontWeight: '700', marginLeft: 6 },
  card: {
    backgroundColor: colors.card, borderRadius: radius.md,
    paddingHorizontal: spacing.md, marginBottom: spacing.lg, ...shadow,
  },
  row: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: 11, color: colors.textMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 2 },
  rowValue: { fontSize: 16, color: colors.text, fontWeight: '600' },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    height: 48, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.danger,
    marginTop: spacing.sm,
  },
  deleteText: { color: colors.danger, fontSize: 15, fontWeight: '700', marginLeft: 8 },
  backBtn: { alignSelf: 'center', marginTop: spacing.lg },
  backText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
});