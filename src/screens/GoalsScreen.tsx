import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppIcon } from '../components/AppIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { ACCENT_MAP } from '../theme/colors';
import type { GoalItem } from '../types';

interface GoalsScreenProps {
  onAddGoal: () => void;
  onEditGoal: (goal: GoalItem) => void;
}

export const GoalsScreen: React.FC<GoalsScreenProps> = ({ onAddGoal, onEditGoal }) => {
  const { isDark, theme } = useTheme();
  const { goals } = useAppData();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Goals</Text>
        <Pressable onPress={onAddGoal} style={styles.addBtn}>
          <AppIcon name="add" size={24} color={theme.textPrimary} />
        </Pressable>
      </View>

      {/* Hero Mountain Banner */}
      <View style={styles.bannerWrap}>
        <Image
          source={require('../../assets/goals-banner.png')}
          style={styles.bannerImg}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(13,19,38,0.95)', 'rgba(13,19,38,0.65)', 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.bannerOverlay}>
          <Text style={styles.bannerTitle}>Build a Better You</Text>
          <Text style={styles.bannerSub}>
            Set goals, track progress,{'\n'}make it happen!
          </Text>
        </LinearGradient>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>My Goals</Text>

      <View style={{ gap: 12 }}>
        {goals.length === 0 && (
          <Pressable onPress={onAddGoal}>
            <Text style={[styles.goalMeta, { color: theme.textMuted }]}>
              No goals yet. Tap here to create your first one.
            </Text>
          </Pressable>
        )}
        {goals.map(g => {
          const acc = ACCENT_MAP[g.color];
          const pct = Math.round((g.done / Math.max(g.total, 1)) * 100);
          return (
            <Pressable
              key={g.id}
              onPress={() => onEditGoal(g)}
              style={[styles.goalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.iconBox, { backgroundColor: isDark ? acc.darkBg : acc.lightBg }]}>
                <AppIcon
                  name={g.icon as string}
                  size={22}
                  color={isDark ? acc.darkText : acc.lightText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.goalTitle, { color: theme.textPrimary }]}>{g.title}</Text>
                <Text style={[styles.goalMeta, { color: theme.textMuted }]}>
                  {g.done}/{g.total} completed
                </Text>
                <View style={[styles.track, { backgroundColor: theme.surfaceMuted }]}>
                  <View style={[styles.fill, { width: `${pct}%`, backgroundColor: acc.solid }]} />
                </View>
              </View>
              <AppIcon name="chevron-forward" size={18} color={theme.textMuted} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 25, fontWeight: '800', letterSpacing: -0.4 },
  addBtn: { padding: 4 },
  bannerWrap: { height: 130, borderRadius: 24, overflow: 'hidden', backgroundColor: '#161F3B' },
  bannerImg: { width: '100%', height: '100%' },
  bannerOverlay: { ...StyleSheet.absoluteFillObject, padding: 20, justifyContent: 'center' },
  bannerTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  bannerSub: { color: 'rgba(226,232,240,0.9)', fontSize: 12, lineHeight: 17, marginTop: 6 },
  sectionTitle: { fontSize: 15.5, fontWeight: '700' },
  goalCard: {
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  goalTitle: { fontSize: 14.5, fontWeight: '700' },
  goalMeta: { fontSize: 11.5, marginTop: 2 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', marginTop: 8 },
  fill: { height: '100%', borderRadius: 3 },
});
