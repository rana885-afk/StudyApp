import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, radius } from '../theme';

// Flat paper card with an optional colored edge on the left
export default function Card({ children, onPress, accent, style }) {
  const Wrapper = onPress ? TouchableOpacity : View;
  const extra = onPress ? { activeOpacity: 0.85, onPress } : {};
  return (
    <Wrapper style={[styles.card, style]} {...extra}>
      {accent ? <View style={[styles.accent, { backgroundColor: accent }]} /> : null}
      <View style={styles.body}>{children}</View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  accent: { width: 5 },
  body: { flex: 1, padding: spacing.md },
});