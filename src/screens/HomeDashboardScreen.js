import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../viewmodels/useTasks';
import { useSchedule } from '../viewmodels/useSchedule';
import { useProgress } from '../viewmodels/useProgress';
import { todayString, dayName } from '../utils/dates';
import { formatTime12 } from '../utils/time';
import Button from '../components/Button';
import { colors, spacing, radius, shadow, fonts } from '../theme';

const TIPS = [
  'Study in short bursts. 25 focused minutes beat 2 distracted hours.',
  'Explain it out loud as if teaching a friend. Gaps show up fast.',
  'Review yesterday’s notes for 5 minutes before starting something new.',
  'Start with the hardest subject while your mind is fresh.',
  'A tidy desk, a glass of water, phone in another room. Ready.',
  'Small progress counts. Finish one task, then pick the next.',
  'Sleep is part of studying. Memory is stored while you rest.',
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function nowHHMM() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function HomeDashboardScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { pendingTasks, error: tasksError, clearError } = useTasks();
  const { sessionsForDay } = useSchedule();
  const { percent } = useProgress();

  const today = new Date();
  const todayStr = todayString();
  const todaySessions = [...sessionsForDay(dayName(today))].sort((a, b) =>
    String(a.startTime).localeCompare(String(b.startTime))
  );
  const nextSession = todaySessions.find((s) => String(s.startTime) >= nowHHMM());

  const dueToday = pendingTasks.filter((t) => t.dueDate === todayStr);
  const overdue = pendingTasks.filter((t) => t.dueDate && t.dueDate < todayStr);
  const dueSoon = pendingTasks
    .filter((t) => t.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  const firstName = (user?.name || 'there').split(' ')[0];
  const initial = firstName.charAt(0).toUpperCase();

  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];
  const filled = Math.round(percent / 10);

  const confirmLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: signOut },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.date}>
              {dayName(today)}, {todayStr}
            </Text>
            <Text style={styles.hello}>
              {greeting()}, {firstName}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Notifications')}
            accessibilityLabel="Reminders"
          >
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.avatar}
            onPress={confirmLogout}
            accessibilityLabel="Account"
          >
            <Text style={styles.avatarText}>{initial}</Text>
          </TouchableOpacity>
        </View>

        {/* Storage error (tap to dismiss) */}
        {!!tasksError && (
          <TouchableOpacity style={styles.errorCard} onPress={clearError}>
            <Ionicons name="warning" size={22} color={colors.danger} />
            <Text style={styles.alertText}>{tasksError}</Text>
            <Ionicons name="close" size={18} color={colors.danger} />
          </TouchableOpacity>
        )}

        {/* Notebook page hero */}
        <View style={styles.paper}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={[styles.ruled, { top: 58 + i * 30 }]} />
          ))}
          <View style={styles.marginLine} />

          <View style={styles.tape}>
            <Text style={styles.tapeText}>{nextSession ? 'UP NEXT' : 'TODAY'}</Text>
          </View>

          <View style={styles.paperBody}>
            {nextSession ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('SessionDetails', { id: nextSession.id })}
              >
                <Text style={styles.heroTitle}>{nextSession.subject}</Text>
                <Text style={styles.heroMeta}>
                  {formatTime12(nextSession.startTime)} - {formatTime12(nextSession.endTime)}
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                <Text style={styles.heroTitle}>A free page ahead</Text>
                <Text style={styles.heroMeta}>No more sessions today. Plan one or start a focus round.</Text>
              </>
            )}

            <View style={styles.segments}>
              {Array.from({ length: 10 }).map((_, i) => (
                <View
                  key={i}
                  style={[styles.segment, i < filled && { backgroundColor: colors.success }]}
                />
              ))}
            </View>
            <Text style={styles.heroProgress}>{percent}% of your tasks completed</Text>

            <Button
              title="Start focus"
              icon="play"
              onPress={() => navigation.navigate('PomodoroTimer')}
              style={styles.heroBtn}
            />
          </View>
        </View>

        {/* Sticky-note stats */}
        <View style={styles.statsRow}>
          <StatNote
            icon="list"
            tint={colors.primary}
            bg={colors.primaryLight}
            value={pendingTasks.length}
            label="Pending"
            tilt="-2deg"
          />
          <StatNote
            icon="today"
            tint="#9A6B12"
            bg={colors.accentLight}
            value={dueToday.length}
            label="Due today"
            tilt="1.5deg"
          />
          <StatNote
            icon="time"
            tint={colors.success}
            bg={colors.successLight}
            value={todaySessions.length}
            label="Sessions"
            tilt="-1deg"
            last
          />
        </View>

        {overdue.length > 0 && (
          <TouchableOpacity
            style={styles.alertCard}
            onPress={() => navigation.navigate('TodoList')}
          >
            <Ionicons name="alert-circle" size={22} color={colors.danger} />
            <Text style={styles.alertText}>
              You have {overdue.length} overdue {overdue.length === 1 ? 'task' : 'tasks'}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.danger} />
          </TouchableOpacity>
        )}

        {/* Study tip */}
        <View style={styles.tip}>
          <Ionicons name="bulb-outline" size={22} color="#9A6B12" />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={styles.tipLabel}>STUDY TIP</Text>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        </View>

        {/* Today's sessions */}
        <SectionHeader title="Today's study sessions" />
        {todaySessions.length === 0 ? (
          <EmptyCard
            emoji="📖"
            text="Nothing scheduled for today."
            action="Add a session"
            onPress={() => navigation.navigate('AddStudySession')}
          />
        ) : (
          todaySessions.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={styles.row}
              onPress={() => navigation.navigate('SessionDetails', { id: s.id })}
            >
              <View style={styles.rowDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{s.subject}</Text>
                <Text style={styles.rowMeta}>
                  {formatTime12(s.startTime)} - {formatTime12(s.endTime)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))
        )}

        {/* Coming up */}
        <SectionHeader title="Coming up" />
        {dueSoon.length === 0 ? (
          <EmptyCard
            emoji="🎯"
            text="No tasks with a due date yet."
            action="Add a task"
            onPress={() => navigation.navigate('AddEditTask')}
          />
        ) : (
          dueSoon.map((t) => {
            const late = t.dueDate < todayStr;
            return (
              <TouchableOpacity
                key={t.id}
                style={styles.row}
                onPress={() => navigation.navigate('TaskDetails', { id: t.id })}
              >
                <View
                  style={[styles.rowDot, { backgroundColor: late ? colors.danger : colors.accent }]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{t.title}</Text>
                  <Text style={[styles.rowMeta, late && { color: colors.danger }]}>
                    {late ? 'Overdue · ' : 'Due '}
                    {t.dueDate}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatNote({ icon, tint, bg, value, label, tilt, last }) {
  return (
    <View
      style={[
        styles.note,
        { backgroundColor: bg, transform: [{ rotate: tilt }] },
        last && { marginRight: 0 },
      ]}
    >
      <Ionicons name={icon} size={18} color={tint} />
      <Text style={styles.noteNumber}>{value}</Text>
      <Text style={styles.noteLabel}>{label}</Text>
    </View>
  );
}

// Heading with a highlighter stroke behind it
function SectionHeader({ title }) {
  return (
    <View style={styles.sectionWrap}>
      <View style={styles.highlight} />
      <Text style={styles.section}>{title}</Text>
    </View>
  );
}

function EmptyCard({ emoji, text, action, onPress }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>{emoji}</Text>
      <Text style={styles.emptyText}>{text}</Text>
      <TouchableOpacity onPress={onPress}>
        <Text style={styles.emptyAction}>{action}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  date: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  hello: {
    fontFamily: fonts.heading, fontSize: 26, fontWeight: '700',
    color: colors.text, marginTop: 2,
  },
  iconBtn: {
    width: 42, height: 42, borderRadius: radius.pill, backgroundColor: colors.card,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm, ...shadow,
  },
  avatar: {
    width: 42, height: 42, borderRadius: radius.pill, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 17 },

  // Notebook page
  paper: {
    backgroundColor: '#FFFEFA', borderRadius: radius.sm, borderWidth: 1,
    borderColor: colors.border, marginTop: spacing.sm,
  },
  ruled: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#EFE6D3' },
  marginLine: {
    position: 'absolute', top: 0, bottom: 0, left: 44, width: 2, backgroundColor: '#EBB5A0',
  },
  tape: {
    position: 'absolute', top: -12, left: 64, backgroundColor: colors.accent,
    paddingHorizontal: 16, paddingVertical: 5, transform: [{ rotate: '-3deg' }], opacity: 0.92,
  },
  tapeText: { color: '#3D2B05', fontWeight: '800', fontSize: 11, letterSpacing: 2 },
  paperBody: { padding: spacing.lg, paddingTop: spacing.lg + 6, paddingLeft: 60 },
  heroTitle: { fontFamily: fonts.heading, fontSize: 26, fontWeight: '700', color: colors.text },
  heroMeta: { color: colors.textMuted, marginTop: 4, fontSize: 14, lineHeight: 20 },
  segments: { flexDirection: 'row', marginTop: spacing.lg },
  segment: {
    flex: 1, height: 8, borderRadius: 2, backgroundColor: colors.border, marginRight: 3,
  },
  heroProgress: { color: colors.textMuted, fontSize: 12, marginTop: 6 },
  heroBtn: { alignSelf: 'flex-start', marginTop: spacing.md, height: 44 },

  // Sticky notes
  statsRow: { flexDirection: 'row', marginTop: spacing.lg },
  note: {
    flex: 1, borderRadius: 4, padding: spacing.md, marginRight: spacing.sm,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  noteNumber: {
    fontFamily: fonts.heading, fontSize: 30, fontWeight: '700',
    color: colors.text, marginTop: spacing.sm,
  },
  noteLabel: { fontSize: 12, color: colors.textMuted },

  alertCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dangerLight,
    borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md,
  },
  errorCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dangerLight,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md,
  },
  alertText: { flex: 1, marginLeft: spacing.sm, color: colors.danger, fontWeight: '700' },

  tip: {
    flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.accentLight,
    borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md,
  },
  tipLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, color: '#9A6B12' },
  tipText: {
    fontFamily: fonts.heading, fontStyle: 'italic', color: colors.text,
    fontSize: 15, lineHeight: 21, marginTop: 3,
  },

  // Highlighter heading
  sectionWrap: { alignSelf: 'flex-start', marginTop: spacing.lg, marginBottom: spacing.sm },
  highlight: {
    position: 'absolute', left: -4, right: -4, bottom: 2, height: 11,
    backgroundColor: colors.accent, opacity: 0.45,
  },
  section: { fontFamily: fonts.heading, fontSize: 19, fontWeight: '700', color: colors.text },

  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, ...shadow,
  },
  rowDot: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary,
    marginRight: spacing.md,
  },
  rowTitle: { fontWeight: '700', color: colors.text, fontSize: 15 },
  rowMeta: { color: colors.textMuted, fontSize: 13, marginTop: 2 },

  empty: {
    backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.lg,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
  },
  emptyEmoji: { fontSize: 30, marginBottom: 4 },
  emptyText: { color: colors.textMuted },
  emptyAction: { color: colors.primary, fontWeight: '800', marginTop: spacing.sm },
});