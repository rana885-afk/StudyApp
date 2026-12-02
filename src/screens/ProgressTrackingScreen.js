import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useProgress } from '../viewmodels/useProgress';
import { useTasks } from '../viewmodels/useTasks';
import Card from '../components/Card';
import Highlight from '../components/Highlight';
import { colors, spacing, radius, fonts, subjectColor } from '../theme';

function message(percent) {
  if (percent === 0) return 'A fresh page. Start with one small task.';
  if (percent < 40) return 'Good start. Keep turning the pages.';
  if (percent < 80) return 'Over halfway there. Keep going!';
  if (percent < 100) return 'Almost there. Finish strong.';
  return 'Perfect score. Time for a break!';
}

function level(completed) {
  if (completed >= 15) return 'Scholar';
  if (completed >= 5) return 'Bookworm';
  return 'Page turner';
}

export default function ProgressTrackingScreen({ navigation }) {
  const { percent, completed, pending, completedThisWeek, last7, bySubject } = useProgress();
  const { tasks } = useTasks();

  const recent = tasks
    .filter((t) => t.completed)
    .sort((a, b) =>
      (b.completedAt || b.createdAt).localeCompare(a.completedAt || a.createdAt)
    )
    .slice(0, 5);

  const maxCount = Math.max(1, ...last7.map((d) => d.count));

  // Days in a row with at least one completed task (today may still be empty)
  let streak = 0;
  for (let i = last7.length - 1; i >= 0; i--) {
    if (last7[i].count > 0) streak++;
    else if (i !== last7.length - 1) break;
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.levelBadge}>
            <Ionicons name="ribbon-outline" size={14} color="#3D2B05" />
            <Text style={styles.levelText}>{level(completed)}</Text>
          </View>
          <Text style={styles.percent}>{percent}%</Text>
          <Text style={styles.heroLabel}>of your tasks are completed</Text>
          <View style={styles.heroBarBg}>
            <View style={[styles.heroBarFill, { width: `${percent}%` }]} />
          </View>
          <Text style={styles.heroMsg}>{message(percent)}</Text>
        </View>

        <View style={styles.statsRow}>
          {[
            { n: completed, l: 'Completed', bg: colors.successLight, tilt: '-2deg' },
            { n: pending, l: 'Pending', bg: colors.primaryLight, tilt: '1.5deg' },
            { n: completedThisWeek, l: 'This week', bg: colors.accentLight, tilt: '-1deg' },
          ].map((s, i) => (
            <View
              key={s.l}
              style={[
                styles.note,
                { backgroundColor: s.bg, transform: [{ rotate: s.tilt }] },
                i === 2 && { marginRight: 0 },
              ]}
            >
              <Text style={styles.noteNumber}>{s.n}</Text>
              <Text style={styles.noteLabel}>{s.l}</Text>
            </View>
          ))}
        </View>

        <View style={styles.streak}>
          <Text style={styles.fire}>🔥</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.streakTitle}>
              {streak > 0 ? `${streak}-day streak` : 'No streak yet'}
            </Text>
            <Text style={styles.streakSub}>
              {streak > 0
                ? 'Complete a task today to keep it alive.'
                : 'Complete a task today to start one.'}
            </Text>
          </View>
        </View>

        <Highlight style={styles.sectionGap}>Last 7 days</Highlight>
        <View style={styles.chart}>
          {last7.map((d) => {
            const best = d.count > 0 && d.count === maxCount;
            return (
              <View key={d.key} style={styles.chartCol}>
                <Text style={styles.chartCount}>{best ? '⭐' : d.count}</Text>
                <View
                  style={[
                    styles.chartBar,
                    {
                      height: Math.max(4, (d.count / maxCount) * 80),
                      opacity: d.count ? 1 : 0.25,
                      backgroundColor: best ? colors.accent : colors.primary,
                    },
                  ]}
                />
                <Text style={styles.chartLabel}>{d.label}</Text>
              </View>
            );
          })}
        </View>

        <Highlight style={styles.sectionGap}>By subject</Highlight>
        {bySubject.length === 0 ? (
          <Text style={styles.empty}>Add some tasks to see your progress.</Text>
        ) : (
          bySubject.map((s) => (
            <View key={s.name} style={styles.subjectRow}>
              <View style={styles.subjectTop}>
                <Text style={styles.subjectName}>{s.name}</Text>
                <Text style={styles.subjectCount}>
                  {s.done}/{s.total}  ·  {s.percent}%
                </Text>
              </View>
              <View style={styles.barBg}>
                <View
                  style={[styles.barFill, { width: `${s.percent}%`, backgroundColor: subjectColor(s.name) }]}
                />
              </View>
            </View>
          ))
        )}

        <Highlight style={styles.sectionGap}>Recently completed</Highlight>
        {recent.length === 0 ? (
          <Text style={styles.empty}>No completed tasks yet.</Text>
        ) : (
          recent.map((t) => (
            <Card
              key={t.id}
              accent={colors.success}
              onPress={() => navigation.navigate('TaskDetails', { id: t.id })}
            >
              <View style={styles.recentRow}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                <Text style={styles.recentTitle}>{t.title}</Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl },

  hero: {
    backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg,
    alignItems: 'center',
  },
  levelBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent,
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.sm,
    transform: [{ rotate: '-2deg' }],
  },
  levelText: { color: '#3D2B05', fontWeight: '800', fontSize: 11, letterSpacing: 1.5, marginLeft: 4, textTransform: 'uppercase' },
  percent: { fontFamily: fonts.heading, fontSize: 58, fontWeight: '700', color: '#fff', marginTop: spacing.sm },
  heroLabel: { color: '#FBE6DA', marginBottom: spacing.md },
  heroBarBg: {
    height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.25)',
    alignSelf: 'stretch', overflow: 'hidden',
  },
  heroBarFill: { height: 8, borderRadius: 4, backgroundColor: '#fff' },
  heroMsg: { fontFamily: fonts.heading, fontStyle: 'italic', color: '#fff', marginTop: spacing.md, textAlign: 'center' },

  statsRow: { flexDirection: 'row', marginTop: spacing.lg },
  note: {
    flex: 1, borderRadius: 4, padding: spacing.md, marginRight: spacing.sm,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  noteNumber: { fontFamily: fonts.heading, fontSize: 30, fontWeight: '700', color: colors.text },
  noteLabel: { fontSize: 12, color: colors.textMuted },

  streak: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, marginTop: spacing.md,
  },
  fire: { fontSize: 32, marginRight: spacing.md },
  streakTitle: { fontFamily: fonts.heading, fontSize: 18, fontWeight: '700', color: colors.text },
  streakSub: { color: colors.textMuted, fontSize: 13, marginTop: 2 },

  sectionGap: { marginTop: spacing.lg, marginBottom: spacing.sm },

  chart: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    height: 150, backgroundColor: colors.card, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md,
  },
  chartCol: { alignItems: 'center', flex: 1, justifyContent: 'flex-end' },
  chartCount: { fontSize: 12, color: colors.textMuted, marginBottom: 4 },
  chartBar: { width: 20, borderRadius: 4 },
  chartLabel: { fontSize: 12, color: colors.textMuted, marginTop: 6 },

  subjectRow: { marginBottom: spacing.md },
  subjectTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  subjectName: { fontWeight: '700', color: colors.text },
  subjectCount: { color: colors.textMuted, fontSize: 13 },
  barBg: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },

  recentRow: { flexDirection: 'row', alignItems: 'center' },
  recentTitle: { flex: 1, color: colors.text, fontWeight: '600', marginLeft: spacing.sm },
  empty: { color: colors.textMuted },
});