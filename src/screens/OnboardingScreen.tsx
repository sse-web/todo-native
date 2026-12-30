import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppIcon } from '../components/AppIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

interface OnboardingScreenProps {
  onGetStarted: () => void;
  onOpenSSELogin: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onGetStarted,
  onOpenSSELogin,
}) => {
  const { isDark, theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[theme.onboardingTop, theme.onboardingBottom]}
      style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.topContent}>
        {/* Brand 4-dot square icon */}
        <View style={[styles.logoBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.logoGrid}>
            <View style={[styles.logoDot, { backgroundColor: theme.brand }]} />
            <View style={[styles.logoDot, { backgroundColor: theme.brand, opacity: 0.7 }]} />
            <View style={[styles.logoDot, { backgroundColor: theme.brand, opacity: 0.7 }]} />
            <View style={[styles.logoDot, { backgroundColor: theme.brand }]} />
          </View>
        </View>

        <Text style={[styles.heading, { color: theme.textPrimary }]}>
          Your Life,{'\n'}
          <Text style={{ color: theme.brand }}>Organized{'\n'}</Text>
          in One Place
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Track your goals, manage your tasks, and see your progress — all synced with your SSE Account.
        </Text>
      </View>

      <View style={styles.heroWrap}>
        <Image
          source={require('../../assets/onboarding-hero.png')}
          style={[styles.heroImage, { opacity: isDark ? 0.9 : 1 }]}
          resizeMode="cover"
        />
      </View>

      <View
        style={[
          styles.ctaSheet,
          {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
            paddingBottom: Math.max(insets.bottom, 24),
          },
        ]}>
        <Pressable
          onPress={onGetStarted}
          style={({ pressed }) => [
            styles.primaryBtn,
            {
              backgroundColor: isDark ? theme.brand : theme.navy,
              opacity: pressed ? 0.92 : 1,
            },
          ]}>
          <Text style={styles.primaryBtnText}>Get Started</Text>
          <AppIcon name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>

        <View style={styles.loginRow}>
          <Text style={[styles.loginPrompt, { color: theme.textSecondary }]}>
            Already have an SSE Account?
          </Text>
          <Pressable onPress={onOpenSSELogin}>
            <Text style={[styles.loginLink, { color: theme.brand }]}>Log In</Text>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topContent: { paddingHorizontal: 24 },
  logoBox: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  logoGrid: { width: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  logoDot: { width: 9, height: 9, borderRadius: 3 },
  heading: {
    fontSize: 33,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 300,
  },
  heroWrap: {
    flex: 1,
    minHeight: 240,
    marginTop: 12,
    overflow: 'hidden',
  },
  heroImage: { width: '100%', height: '100%' },
  ctaSheet: {
    marginTop: -22,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 26,
    borderTopWidth: 1,
  },
  primaryBtn: {
    borderRadius: 999,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '700' },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginTop: 16,
  },
  loginPrompt: { fontSize: 12.5 },
  loginLink: { fontSize: 12.5, fontWeight: '700' },
});
