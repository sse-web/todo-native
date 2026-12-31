import type { TaskItem, TaskPriority } from '../types';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function calculateTaskStats(tasks: TaskItem[]) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const inProgress = total - completed;
  const now = Date.now();
  const overdue = tasks.filter(t => {
    const m = t.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (t.completed || !t.dueDate || !m) return false;
    const due = fromISODate(t.dueDate);
    due.setHours((Number(m[1]) % 12) + (m[3].toUpperCase() === 'PM' ? 12 : 0), Number(m[2]), 0, 0);
    return due.getTime() < now;
  }).length;

  const todayTasks = tasks.filter(t => t.bucket === 'today');
  const todayDone = todayTasks.filter(t => t.completed).length;
  const dailyPct =
    todayTasks.length === 0 ? 0 : Math.round((todayDone / todayTasks.length) * 100);

  return {
    total,
    completed,
    inProgress,
    overdue,
    dailyPct,
    dailyDoneLabel: todayDone,
    dailyTotalLabel: todayTasks.length,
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

/** Local YYYY-MM-DD key (avoids UTC off-by-one shifts). */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromISODate(iso: string): Date {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return new Date();
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0, 0);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12, 0, 0, 0);
  return next;
}

/** Returns the 7 Date objects for the week containing `anchor`. */
export function getWeekDates(anchor: Date, startWeekMonday = true): Date[] {
  const dow = anchor.getDay(); // 0=Sun..6=Sat
  const offsetToStart = startWeekMonday ? (dow === 0 ? -6 : 1 - dow) : -dow;
  const start = addDays(anchor, offsetToStart);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getShortDayName(date: Date): string {
  return DAYS_SHORT[date.getDay()];
}

/**
 * Formats the week header:
 * - Same month: "December 2026"
 * - Spans two months: "Dec 2026 - Jan 2027" (or "Nov 2026 - Dec 2026")
 */
export function formatWeekHeader(weekDates: Date[]): string {
  if (weekDates.length === 0) return '';
  const first = weekDates[0];
  const last = weekDates[weekDates.length - 1];
  const m1 = first.getMonth();
  const y1 = first.getFullYear();
  const m2 = last.getMonth();
  const y2 = last.getFullYear();

  if (m1 === m2 && y1 === y2) {
    return `${MONTHS_FULL[m1]} ${y1}`;
  }
  return `${MONTHS_SHORT[m1]} ${y1} - ${MONTHS_SHORT[m2]} ${y2}`;
}

export function formatReadableISODate(iso: string): string {
  const d = fromISODate(iso);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/** Consecutive days, ending today or yesterday, with at least one completed task. */
export function calculateStreak(tasks: TaskItem[]): number {
  const days = new Set(
    tasks.filter(t => t.completed && t.completedAt).map(t => toISODate(new Date(t.completedAt!))),
  );
  let day = new Date();
  if (!days.has(toISODate(day))) day = addDays(day, -1);
  let streak = 0;
  while (days.has(toISODate(day))) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}
