import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressRing } from '../components/ProgressRing';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { ACCENT_MAP } from '../theme/colors';
import { calculateTaskStats } from '../utils/helpers';
import type { AccentColor, ScreenName, TaskItem } from '../types';

interface HomeScreenProps {
  onNavigate: (screen: ScreenName, taskFilter?: string) => void;
  onAddTask: () => void;
  onEditTask: (task: TaskItem) => void;
  onOpenNotifications: () => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning,';
  if (hour < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onAddTask,
  onEditTask,
  onOpenNotifications,
}) => {
  const { isDark, theme } = useTheme();
  const { user } = useAuth();
  const { tasks, notifications, toggleTask } = useAppData();
  const insets = useSafeAreaInsets();

  const stats = calculateTaskStats(tasks);
  const unreadCount = notifications.filter(n => n.unread).length;
  const homeTasks = tasks.filter(t => t.homeFeatured || t.isUserAdded).slice(0, 4);

  const avatarSource = user?.avatarUrl
    ? { uri: user.avatarUrl }
    : require('../../assets/avatar-default.png');

  const kpis: {
    label: string;
    value: number;
    icon: string;
    color: AccentColor;
    targetFilter: string;
  }[] = [
    { label: 'Total Tasks', value: stats.total, icon: 'checkmark-circle-outline', color: 'sky', targetFilter: 'All' },
    { label: 'In Progress', value: stats.inProgress, icon: 'time-outline', color: 'indigo', targetFilter: 'Today' },
    { label: 'Completed', value: stats.completed, icon: 'ribbon-outline', color: 'emerald', targetFilter: 'Completed' },
    { label: 'Overdue', value: stats.overdue, icon: 'alert-circle-outline', color: 'rose', targetFilter: 'All' },
  ];

  const quickActions: {
    label: string;
    icon: string;
    color: AccentColor;
    onPress: () => void;
  }[] = [
    { label: 'Add Task', icon: 'checkbox-outline', color: 'indigo', onPress: onAddTask },
    { label: 'New Note', icon: 'document-text-outline', color: 'amber', onPress: () => onNavigate('notes') },
    { label: 'Calendar', icon: 'calendar-outline', color: 'sky', onPress: () => onNavigate('calendar') },
    { label: 'Goals', icon: 'flag-outline', color: 'rose', onPress: () => onNavigate('goals') },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}>
      {/* Greeting Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greetingSub, { color: theme.textSecondary }]}>
            {getTimeGreeting()}
          </Text>
          <Text style={[styles.greetingName, { color: theme.textPrimary }]}>
            {user?.firstName || 'there'} 👋
          </Text>
          <Text style={[styles.greetingHint, { color: theme.textMuted }]}>
            Here's what's happening today.
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={onOpenNotifications}
            style={[styles.iconBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <AppIcon name="notifications-outline" size={20} color={theme.textPrimary} />
            {unreadCount > 0 && <View style={styles.dot} />}
          </Pressable>
          <Pressable onPress={() => onNavigate('profile')} style={styles.avatarWrap}>
            <Image source={avatarSource} style={styles.avatar} />
          </Pressable>
        </View>
      </View>

      {/* Daily Progress Card */}
      <Pressable
        onPress={() => onNavigate('analytics')}
        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Daily Progress</Text>
          <AppIcon name="chevron-forward" size={18} color={theme.textMuted} />
        </View>
        <View style={styles.progressRow}>
          <ProgressRing percentage={stats.dailyPct} size={86} strokeWidth={8} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.progressHeadline, { color: theme.textPrimary }]}>
              {stats.dailyDoneLabel} of {stats.dailyTotalLabel} tasks done
            </Text>
            <Text style={[styles.progressCopy, { color: theme.textSecondary }]}>
              {stats.dailyTotalLabel === 0
                ? 'Add your first task to start tracking progress.'
                : stats.dailyPct === 100
                  ? 'All caught up! Great job today.'
                  : "Keep going!\nYou're doing great!"}
            </Text>
          </View>
        </View>
      </Pressable>

      {/* 2x2 KPI Grid */}
      <View style={styles.kpiGrid}>
        {kpis.map(k => {
          const acc = ACCENT_MAP[k.color];
          return (
            <Pressable
              key={k.label}
              onPress={() => onNavigate('tasks', k.targetFilter)}
              style={[styles.kpiCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.kpiIcon, { backgroundColor: isDark ? acc.darkBg : acc.lightBg }]}>
                <AppIcon name={k.icon} size={20} color={isDark ? acc.darkText : acc.lightText} />
              </View>
              <View>
                <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>{k.label}</Text>
                <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>{k.value}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Quick Actions */}
      <View>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Quick Actions</Text>
        <View style={styles.qaRow}>
          {quickActions.map(qa => {
            const acc = ACCENT_MAP[qa.color];
            return (
              <Pressable key={qa.label} onPress={qa.onPress} style={styles.qaItem}>
                <View style={[styles.qaIconBox, { backgroundColor: isDark ? acc.darkBg : acc.lightBg }]}>
                  <AppIcon name={qa.icon} size={22} color={isDark ? acc.darkText : acc.lightText} />
                </View>
                <Text style={[styles.qaLabel, { color: theme.textSecondary }]}>{qa.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Today's Tasks */}
      <View>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginBottom: 0 }]}>
            Today's Tasks
          </Text>
          <Pressable onPress={() => onNavigate('tasks', 'All')}>
            <Text style={[styles.seeAll, { color: theme.brand }]}>See All</Text>
          </Pressable>
        </View>
        <View style={{ gap: 10, marginTop: 10 }}>
          {homeTasks.length === 0 ? (
            <Pressable
              onPress={onAddTask}
              style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <AppIcon name="checkbox-outline" size={26} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No tasks yet</Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                Tap to create your first task for today.
              </Text>
            </Pressable>
          ) : (
            homeTasks.map(task => (
              <View
                key={task.id}
                style={[styles.taskCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Pressable
                  onPress={() => toggleTask(task.id)}
                  style={[
                    styles.checkCircle,
                    task.completed
                      ? { backgroundColor: theme.success, borderColor: theme.success }
                      : { borderColor: theme.textMuted },
                  ]}>
                  {task.completed && <AppIcon name="checkmark" size={14} color="#FFFFFF" />}
                </Pressable>
                <Pressable onPress={() => onEditTask(task)} style={{ flex: 1 }}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.taskTitle,
                      {
                        color: task.completed ? theme.textMuted : theme.textPrimary,
                        textDecorationLine: task.completed ? 'line-through' : 'none',
                      },
                    ]}>
                    {task.title}
                  </Text>
                  <Text style={[styles.taskTime, { color: theme.textMuted }]}>{task.time}</Text>
                </Pressable>
                <Pressable onPress={() => onEditTask(task)} style={styles.editIconBtn}>
                  <AppIcon name="pencil-outline" size={16} color={theme.textMuted} />
                </Pressable>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greetingSub: { fontSize: 13.5, fontWeight: '500' },
  greetingName: { fontSize: 25, fontWeight: '800', letterSpacing: -0.4 },
  greetingHint: { fontSize: 12, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 4 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  avatarWrap: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  card: { borderRadius: 24, padding: 16, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 14.5, fontWeight: '700' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  progressHeadline: { fontSize: 14, fontWeight: '700' },
  progressCopy: { fontSize: 12.5, lineHeight: 18 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kpiCard: {
    width: '48%',
    borderRadius: 20,
    padding: 13,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  kpiIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  kpiLabel: { fontSize: 11, fontWeight: '500' },
  kpiValue: { fontSize: 19, fontWeight: '800', marginTop: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { fontSize: 12.5, fontWeight: '700' },
  qaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  qaItem: { alignItems: 'center', gap: 7, width: '23%' },
  qaIconBox: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  qaLabel: { fontSize: 11.5, fontWeight: '500' },
  emptyCard: {
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    gap: 5,
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  emptySub: { fontSize: 12, textAlign: 'center' },
  taskCard: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: { fontSize: 14, fontWeight: '600' },
  taskTime: { fontSize: 11.5, marginTop: 2 },
  editIconBtn: { padding: 6 },
});
