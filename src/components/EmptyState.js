import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fonts } from '../theme';

export default function EmptyState({ icon = 'book-outline', text, actionLabel, onAction }) {
  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={44} color={colors.border} />
      <Text style={styles.text}>{text}</Text>
      {actionLabel ? (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.action}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 56, paddingHorizontal: spacing.lg },
  text: {
    fontFamily: fonts.heading, textAlign: 'center', color: colors.textMuted,
    fontSize: 16, marginTop: spacing.md,
  },
  action: { color: colors.primary, fontWeight: '800', marginTop: spacing.sm },
});