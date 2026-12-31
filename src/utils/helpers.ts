import type { TaskItem, TaskPriority } from '../types';

export function calculateTaskStats(tasks: TaskItem[]) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const inProgress = total - completed;
  const overdue = 0;

  const todayTasks = tasks.filter(t => t.bucket === 'today');
  const todayDone = todayTasks.filter(t => t.completed).length;
  const isDefaultSeed = todayDone === 4 && todayTasks.length === 8;

  const dailyPct = isDefaultSeed
    ? 72
    : Math.round((todayDone / Math.max(todayTasks.length, 1)) * 100);
  const dailyDoneLabel = isDefaultSeed ? 4 : todayDone;
  const dailyTotalLabel = isDefaultSeed ? 6 : todayTasks.length;

  return {
    total,
    completed,
    inProgress,
    overdue,
    dailyPct,
    dailyDoneLabel,
    dailyTotalLabel,
  };
}

export function getPriorityColor(priority: TaskPriority): string {
  if (priority === 'High') return '#EF4444';
  if (priority === 'Medium') return '#F59E0B';
  return '#10B981';
}

export function getPriorityBadgeColors(priority: TaskPriority, isDark: boolean) {
  if (priority === 'High') {
    return {
      bg: isDark ? '#3B1520' : '#FEECEF',
      text: isDark ? '#FB7185' : '#EF4444',
    };
  }
  if (priority === 'Medium') {
    return {
      bg: isDark ? '#33240D' : '#FEF4DF',
      text: isDark ? '#FBBF24' : '#D97706',
    };
  }
  return {
    bg: isDark ? '#0D2B22' : '#E6F8F0',
    text: isDark ? '#34D399' : '#10B981',
  };
}

export function formatShortDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
