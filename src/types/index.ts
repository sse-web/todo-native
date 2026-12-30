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
export type TaskCategory = 'Work' | 'Personal' | 'Health' | 'Learning' | 'Others';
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
  bucket: TaskBucket;
  priority: TaskPriority;
  category: TaskCategory;
  completed: boolean;
  homeFeatured?: boolean;
  isUserAdded?: boolean;
}

export interface CalendarEvent {
  id: string;
  day: number;
  time: string;
  title: string;
  meta: string;
  color: AccentColor;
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

export interface AnalyticsSnapshot {
  score: number;
  delta: string;
  sub: string;
  series: number[];
}

export type AnalyticsTab = 'Overview' | 'Productivity' | 'Goals';
export type AnalyticsRange = 'This Week' | 'This Month';
