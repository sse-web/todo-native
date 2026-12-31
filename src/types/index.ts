export type ScreenName =
  | 'onboarding'
  | 'home'
  | 'analytics'
  | 'tasks'
  | 'calendar'
  | 'goals'
  | 'profile'
  | 'notes';

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskBucket = 'today' | 'upcoming' | 'completed';
export type TaskCategory = string;
export type AccentColor = 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose';
export type NoteColorId = 'white' | 'sky' | 'mint' | 'amber' | 'pink' | 'lavender';

export interface SSEUser {
  id: string;
  firstName: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  streak: number;
  provider: 'sse-accounts';
}

export interface TaskItem {
  id: string;
  title: string;
  time: string;
  /** YYYY-MM-DD */
  dueDate?: string;
  bucket: TaskBucket;
  priority: TaskPriority;
  category: TaskCategory;
  completed: boolean;
  completedAt?: string;
  homeFeatured?: boolean;
  isUserAdded?: boolean;
  notificationId?: string;
}

export interface CalendarEvent {
  id: string;
  /** ISO local date string: YYYY-MM-DD */
  date?: string;
  /** Day of month (1-31) kept for backward compatibility */
  day: number;
  time: string;
  title: string;
  meta: string;
  color: AccentColor;
  notificationId?: string;
}

export interface GoalItem {
  id: string;
  title: string;
  done: number;
  total: number;
  icon: string;
  color: AccentColor;
}

export interface NoteItem {
  id: string;
  title: string;
  date: string;
  body: string;
  icon: string;
  colorId: NoteColorId;
  colorKey: AccentColor;
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  unread: boolean;
}

export interface AppSettings {
  pushNotifications: boolean;
  dailyReminder: string;
  startWeekMonday: boolean;
  autoBackup: boolean;
}

export type AnalyticsTab = 'Overview' | 'Productivity' | 'Goals';
export type AnalyticsRange = 'This Week' | 'This Month';
