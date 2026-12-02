import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, spacing, fonts } from '../theme';

// A yellow sticky note you can type on
export default function StickyNoteInput({ label = 'Notes', style, ...rest }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.pin} />
      <View style={[styles.note, style]}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          style={styles.input}
          placeholderTextColor="#B59A5B"
          multiline
          textAlignVertical="top"
          {...rest}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg, paddingTop: 8 },
  note: {
    backgroundColor: '#FBEFC4', borderRadius: 3, padding: spacing.md,
    minHeight: 110, borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)',
    transform: [{ rotate: '-0.8deg' }],
  },
  pin: {
    position: 'absolute', top: 0, alignSelf: 'center', zIndex: 2,
    width: 14, height: 14, borderRadius: 7, backgroundColor: colors.primary,
    borderWidth: 2, borderColor: '#fff',
  },
  label: {
    fontSize: 11, fontWeight: '800', letterSpacing: 1.2, color: '#9A6B12',
    textTransform: 'uppercase', marginBottom: 4,
  },
  input: {
    fontFamily: fonts.heading, fontSize: 16, color: colors.text,
    minHeight: 70, padding: 0,
  },
});