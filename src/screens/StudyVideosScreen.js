import React, { useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, Image, ActivityIndicator, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStudyVideos } from '../viewmodels/useStudyVideos';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Highlight from '../components/Highlight';
import { colors, spacing, radius, fonts } from '../theme';

export default function StudyVideosScreen({ route }) {
  const subject = route.params?.subject || '';
  const { query, setQuery, videos, loading, error, searched, search, openVideo } =
    useStudyVideos(subject);

  // Search once when the screen opens
  useEffect(() => {
    if (query.trim()) search();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={() => openVideo(item)}>
      <View style={styles.thumbWrap}>
        {item.thumbnail ? (
          <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, { backgroundColor: colors.border }]} />
        )}
        <View style={styles.play}>
          <Ionicons name="play" size={22} color="#fff" />
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <View style={styles.channelRow}>
          <Ionicons name="logo-youtube" size={14} color={colors.danger} />
          <Text style={styles.channel} numberOfLines={1}>{item.channel}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <View style={styles.top}>
        <Highlight size={22}>Study videos</Highlight>
        <Text style={styles.topSub}>
          {subject ? `Find help for ${subject}.` : 'Search YouTube for anything you study.'}
        </Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="e.g. Derivatives explained"
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={search}
          returnKeyType="search"
        />
        <Button title="Search" onPress={search} disabled={loading} style={styles.searchBtn} />
      </View>

      {!!error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={20} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : (
        <FlatList
          data={videos}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            !error && searched ? (
              <EmptyState icon="videocam-outline" text="No videos found. Try different words." />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  top: { marginHorizontal: spacing.md, marginTop: spacing.md },
  topSub: { fontFamily: fonts.heading, fontStyle: 'italic', color: colors.textMuted, marginTop: 6 },

  searchRow: { flexDirection: 'row', paddingHorizontal: spacing.md, marginTop: spacing.md },
  input: {
    flex: 1, height: 48, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, backgroundColor: colors.card, fontSize: 16, color: colors.text,
  },
  searchBtn: { marginLeft: spacing.sm, paddingHorizontal: spacing.lg },

  errorBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dangerLight,
    borderRadius: radius.md, padding: spacing.md, marginHorizontal: spacing.md, marginTop: spacing.md,
  },
  errorText: { flex: 1, marginLeft: spacing.sm, color: colors.danger, fontWeight: '600' },

  list: { padding: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1,
    borderColor: colors.border, marginBottom: spacing.md, overflow: 'hidden',
  },
  thumbWrap: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.border },
  thumb: { width: '100%', height: '100%' },
  play: {
    position: 'absolute', alignSelf: 'center', top: '50%', marginTop: -24,
    width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center', justifyContent: 'center',
  },
  info: { padding: spacing.md },
  title: { fontFamily: fonts.heading, fontSize: 16, fontWeight: '700', color: colors.text },
  channelRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  channel: { color: colors.textMuted, fontSize: 13, marginLeft: 6, flex: 1 },
});