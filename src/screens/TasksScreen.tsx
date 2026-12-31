import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { getPriorityBadgeColors, getPriorityColor } from '../utils/helpers';
import { isOverdue } from '../utils/tasks';
import type { TaskItem, TaskPriority } from '../types';

interface TasksScreenProps {
  initialFilter?: string;
  onAddTask: () => void;
  onEditTask: (task: TaskItem) => void;
}

const FILTER_TABS = ['All', 'Today', 'Upcoming', 'Overdue', 'Completed'];
const PRIORITY_ORDER: ('All' | TaskPriority)[] = ['All', 'High', 'Medium', 'Low'];

export const TasksScreen: React.FC<TasksScreenProps> = ({
  initialFilter = 'All',
  onAddTask,
  onEditTask,
}) => {
  const { isDark, theme } = useTheme();
  const { tasks, toggleTask, showToast } = useAppData();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState(initialFilter);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');

  const filtered = tasks.filter(t => {
    if (filter === 'All' && t.completed && !t.isUserAdded) return false;
    if (filter === 'Today' && (t.bucket !== 'today' || t.completed)) return false;
    if (filter === 'Upcoming' && (t.bucket !== 'upcoming' || t.completed)) return false;
    if (filter === 'Completed' && !t.completed) return false;
    if (filter === 'Overdue' && !isOverdue(t)) return false;
    if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return t.title.toLowerCase().includes(q) || t.priority.toLowerCase().includes(q);
    }
    return true;
  });

  const cyclePriority = () => {
    const next = PRIORITY_ORDER[(PRIORITY_ORDER.indexOf(priorityFilter) + 1) % PRIORITY_ORDER.length];
    setPriorityFilter(next);
    showToast(`Priority: ${next}`);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>My Tasks</Text>
        <Pressable
          onPress={onAddTask}
          style={[styles.addBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <AppIcon name="add" size={20} color={theme.brand} />
        </Pressable>
      </View>

      {/* Search + Priority Filter */}
      <View style={styles.searchRow}>
        <View style={[styles.searchBox, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
          <AppIcon name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search tasks..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.textPrimary }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <AppIcon name="close-circle" size={17} color={theme.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable
          onPress={cyclePriority}
          style={[
            styles.filterBtn,
            {
              backgroundColor: priorityFilter !== 'All' ? theme.brand : theme.surface,
              borderColor: priorityFilter !== 'All' ? theme.brand : theme.border,
            },
          ]}>
          <AppIcon
            name="options-outline"
            size={18}
            color={priorityFilter !== 'All' ? '#FFFFFF' : theme.textSecondary}
          />
        </Pressable>
      </View>

      {priorityFilter !== 'All' && (
        <View style={[styles.activeFilterBanner, { backgroundColor: theme.brandSoft }]}>
          <Text style={[styles.activeFilterText, { color: theme.brand }]}>
            Filtering priority: {priorityFilter}
          </Text>
          <Pressable onPress={() => setPriorityFilter('All')}>
            <Text style={[styles.activeFilterReset, { color: theme.brand }]}>Reset</Text>
          </Pressable>
        </View>
      )}

      {/* Segmented Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {FILTER_TABS.map(tab => {
          const active = filter === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setFilter(tab)}
              style={[
                styles.tabPill,
                { backgroundColor: active ? theme.brand : 'transparent' },
              ]}>
              <Text style={[styles.tabLabel, { color: active ? '#FFFFFF' : theme.textSecondary }]}>
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Task List */}
      <View style={{ gap: 10 }}>
        {filtered.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No tasks match this view</Text>
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
              Tap the + button to create a new task.
            </Text>
          </View>
        ) : (
          filtered.map(task => {
            const badge = getPriorityBadgeColors(task.priority, isDark);
            const ringColor = task.completed ? theme.success : getPriorityColor(task.priority);
            return (
              <View
                key={task.id}
                style={[styles.taskCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Pressable
                  onPress={() => toggleTask(task.id)}
                  style={[
                    styles.checkCircle,
                    {
                      borderColor: ringColor,
                      backgroundColor: task.completed ? theme.success : 'transparent',
                    },
                  ]}>
                  {task.completed && <AppIcon name="checkmark" size={13} color="#FFFFFF" />}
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
                  <View style={styles.metaRow}>
                    <AppIcon
                      name={task.bucket === 'upcoming' ? 'calendar-outline' : 'time-outline'}
                      size={12}
                      color={theme.textMuted}
                    />
                    <Text style={[styles.taskTime, { color: theme.textMuted }]}>{task.time}</Text>
                  </View>
                </Pressable>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.text }]}>{task.priority}</Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      <Text style={[styles.tip, { color: theme.textMuted }]}>
        Tap any task to edit, update, or delete it.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 25, fontWeight: '800', letterSpacing: -0.4 },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 13.5, paddingVertical: 0 },
  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFilterBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  activeFilterText: { fontSize: 12, fontWeight: '600' },
  activeFilterReset: { fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  tabRow: { flexDirection: 'row', gap: 6 },
  tabPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999 },
  tabLabel: { fontSize: 12.5, fontWeight: '600' },
  emptyCard: { borderRadius: 22, padding: 28, alignItems: 'center', borderWidth: 1 },
  emptyTitle: { fontSize: 14.5, fontWeight: '700' },
  emptySub: { fontSize: 12, marginTop: 4 },
  taskCard: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: { fontSize: 14, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  taskTime: { fontSize: 11.5 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  tip: { textAlign: 'center', fontSize: 11.5, marginTop: 4 },
});
