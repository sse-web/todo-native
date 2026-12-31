import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { CalendarEvent, TaskItem } from '../types';
import { fromISODate } from '../utils/helpers';

const CHANNEL_ID = 'sse-todo-reminders';
const DAILY_REMINDER_TAG = 'sse-todo-daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let configured = false;

export async function configureNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Tasks, Goals & Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 150, 200],
        lightColor: '#5B5CE6',
        sound: 'default',
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let status = existing.status;
    if (status !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      status = requested.status;
    }
    configured = status === 'granted';
    return configured;
  } catch {
    return false;
  }
}

function parseTime12hParts(timeStr: string): { hours: number; minutes: number } | null {
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return { hours, minutes };
}

function parseTaskTriggerDate(task: TaskItem): Date | null {
  const parts = parseTime12hParts(task.time);
  if (!parts) return null;

  const base = fromISODate(task.dueDate ?? '');
  const target = new Date(base.getFullYear(), base.getMonth(), base.getDate(), parts.hours, parts.minutes);
  return target.getTime() > Date.now() + 5_000 ? target : null;
}

export async function cancelScheduledNotification(id?: string): Promise<void> {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // ignore if already fired or invalid
  }
}

export async function scheduleTaskNotification(
  task: TaskItem,
  enabled: boolean,
): Promise<string | undefined> {
  if (!enabled || task.completed) return undefined;
  const ok = configured || (await configureNotifications());
  if (!ok) return undefined;

  const triggerDate = parseTaskTriggerDate(task);
  if (!triggerDate) return undefined;

  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `Task Due: ${task.title}`,
        body: `${task.priority} priority • ${task.category} (${task.time})`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    return undefined;
  }
}

export async function scheduleEventNotification(
  event: CalendarEvent,
  enabled: boolean,
): Promise<string | undefined> {
  if (!enabled) return undefined;
  const ok = configured || (await configureNotifications());
  if (!ok) return undefined;

  const parts = parseTime12hParts(event.time);
  if (!parts) return undefined;

  const base = event.date ? fromISODate(event.date) : new Date();
  const eventTime = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    parts.hours,
    parts.minutes,
    0,
    0,
  );
  const now = Date.now();
  // Fire 10 minutes before the event, or at exact event time if within 10 mins
  const reminderMs = eventTime.getTime() - 10 * 60 * 1000;
  const fireAt = reminderMs > now + 5_000 ? new Date(reminderMs) : eventTime;
  if (fireAt.getTime() <= now + 5_000) return undefined;

  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming Event: ${event.title}`,
        body: `${event.time}${event.meta ? ` • ${event.meta}` : ''}`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireAt,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    return undefined;
  }
}

export async function scheduleDailyReminder(timeStr: string, enabled: boolean): Promise<void> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (item.content.data?.tag === DAILY_REMINDER_TAG) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    if (!enabled) return;
    const ok = configured || (await configureNotifications());
    if (!ok) return;

    const parts = parseTime12hParts(timeStr);
    if (!parts) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'SSE To-Do Daily Check-in',
        body: 'Review today’s tasks, calendar events, and goal progress.',
        sound: true,
        data: { tag: DAILY_REMINDER_TAG },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: parts.hours,
        minute: parts.minutes,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    // non-fatal on unsupported environments
  }
}

export async function sendInstantNotification(
  title: string,
  body: string,
  enabled: boolean,
): Promise<void> {
  if (!enabled) return;
  const ok = configured || (await configureNotifications());
  if (!ok) return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
  } catch {
    // ignore
  }
}
