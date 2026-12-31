import type {
  AppSettings,
  CalendarEvent,
  GoalItem,
  NoteItem,
  NotificationItem,
  TaskItem,
} from '../types';

export const INITIAL_SETTINGS: AppSettings = {
  pushNotifications: true,
  dailyReminder: '08:30 AM',
  startWeekMonday: true,
  autoBackup: true,
};

export const INITIAL_TASKS: TaskItem[] = [];
export const INITIAL_EVENTS: CalendarEvent[] = [];
export const INITIAL_GOALS: GoalItem[] = [];
export const INITIAL_NOTES: NoteItem[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export const DEFAULT_CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Others'];
