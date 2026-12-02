import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, fonts } from '../theme';

// Heading with a highlighter stroke behind it
export default function Highlight({ children, style, size = 19 }) {
  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.mark} />
      <Text style={[styles.text, { fontSize: size }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'flex-start' },
  mark: {
    position: 'absolute', left: -4, right: -4, bottom: 2, height: 11,
    backgroundColor: colors.accent, opacity: 0.45,
  },
  text: { fontFamily: fonts.heading, fontWeight: '700', color: colors.text },
});