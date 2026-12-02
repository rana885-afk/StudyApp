import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, fonts } from '../theme';

export default function AuthLayout({
  title, subtitle, children, footerText, footerLink, onFooterPress,
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.tape}>
  <Text style={styles.tapeText}>STUDYAPP</Text>
</View>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.rule} />
          <Text style={styles.subtitle}>{subtitle}</Text>

          {children}

          <View style={styles.footer}>
            <Text style={styles.footerText}>{footerText} </Text>
            <TouchableOpacity onPress={onFooterPress}>
              <Text style={styles.link}>{footerLink}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
 tape: {
  alignSelf: 'flex-start', backgroundColor: colors.accent, paddingHorizontal: 14,
  paddingVertical: 4, transform: [{ rotate: '-3deg' }], marginBottom: spacing.sm,
},
tapeText: { color: '#3D2B05', fontWeight: '800', letterSpacing: 3, fontSize: 12 },
  title: {
    fontFamily: fonts.heading, fontSize: 34, fontWeight: '700',
    color: colors.text, marginTop: spacing.sm,
  },
  rule: { width: 48, height: 3, backgroundColor: colors.primary, marginTop: spacing.md },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: spacing.md, marginBottom: spacing.xl },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  footerText: { color: colors.textMuted },
  link: { color: colors.primary, fontWeight: '800' },
});