import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  INITIAL_EVENTS,
  INITIAL_GOALS,
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_TASKS,
} from '../data/seedData';
import {
  createEventOnServer,
  createGoalOnServer,
  createTaskOnServer,
  deleteEventOnServer,
  deleteGoalOnServer,
  deleteNoteOnServer,
  deleteTaskOnServer,
  isBackendConfigured,
  syncFromServer,
  updateCategoriesOnServer,
  updateEventOnServer,
  updateGoalOnServer,
  updateSettingsOnServer,
  updateTaskOnServer,
  upsertNoteOnServer,
} from '../services/api';
import {
  cancelScheduledNotification,
  configureNotifications,
  scheduleDailyReminder,
  scheduleEventNotification,
  scheduleTaskNotification,
  sendInstantNotification,
} from '../services/notifications';
import { loadJSON, saveJSON } from '../services/storage';
import { formatShortDate } from '../utils/helpers';
import { useAuth } from './AuthContext';
import type {
  AppSettings,
  CalendarEvent,
  GoalItem,
  NoteItem,
  NotificationItem,
  TaskItem,
} from '../types';

// Bumped to v2 so legacy v1 demo seed data is cleanly cleared
const STORAGE_KEY = 'sse_todo_app_data_v2';

interface AppDataContextValue {
  tasks: TaskItem[];
  events: CalendarEvent[];
  goals: GoalItem[];
  notes: NoteItem[];
  notifications: NotificationItem[];
  categories: string[];
  settings: AppSettings;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  // Tasks CRUD
  addTask: (task: Omit<TaskItem, 'id' | 'completed'>) => void;
  updateTask: (id: string, updates: Partial<TaskItem>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  // Events CRUD
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  // Goals CRUD
  addGoal: (goal: Omit<GoalItem, 'id' | 'done'>) => void;
  updateGoal: (id: string, updates: Partial<GoalItem>) => void;
  stepGoal: (id: string, delta: number) => void;
  deleteGoal: (id: string) => void;
  // Notes CRUD
  saveNote: (note: Partial<NoteItem> & { title: string; body: string }) => NoteItem;
  deleteNote: (id: string) => void;
  // Categories CRUD
  addCategory: (name: string) => boolean;
  deleteCategory: (name: string) => void;
  // Notifications & Settings
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { accessToken } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);
  const [goals, setGoals] = useState<GoalItem[]>(INITIAL_GOALS);
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const pushInAppNotification = (title: string, time = 'Just now') => {
    const item: NotificationItem = {
      id: `nt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      time,
      unread: true,
    };
    setNotifications(prev => [item, ...prev].slice(0, 30));
  };

  // Hydrate from local AsyncStorage first (offline-first)
  useEffect(() => {
    loadJSON<{
      tasks?: TaskItem[];
      events?: CalendarEvent[];
      goals?: GoalItem[];
      notes?: NoteItem[];
      notifications?: NotificationItem[];
      categories?: string[];
      settings?: AppSettings;
    }>(STORAGE_KEY)
      .then(data => {
        if (data?.tasks) setTasks(data.tasks);
        if (data?.events) setEvents(data.events);
        if (data?.goals) setGoals(data.goals);
        if (data?.notes) setNotes(data.notes);
        if (data?.notifications) setNotifications(data.notifications);
        if (data?.categories && data.categories.length > 0) setCategories(data.categories);
        if (data?.settings) setSettings(data.settings);
      })
      .finally(() => setHydrated(true));
  }, []);

  // Configure local notifications & daily reminder once hydrated
  useEffect(() => {
    if (!hydrated) return;
    void configureNotifications().then(() => {
      void scheduleDailyReminder(settings.dailyReminder, settings.pushNotifications);
    });
  }, [hydrated, settings.dailyReminder, settings.pushNotifications]);

  // Background sync from Vercel backend when signed in
  useEffect(() => {
    if (!hydrated || !accessToken || !isBackendConfigured()) return;
    let cancelled = false;
    syncFromServer(accessToken).then(remote => {
      if (cancelled || !remote) return;
      if (Array.isArray(remote.tasks)) setTasks(remote.tasks);
      if (Array.isArray(remote.events)) setEvents(remote.events);
      if (Array.isArray(remote.goals)) setGoals(remote.goals);
      if (Array.isArray(remote.notes)) setNotes(remote.notes);
      if (remote.categories && remote.categories.length > 0) setCategories(remote.categories);
      if (remote.settings) setSettings(prev => ({ ...prev, ...remote.settings }));
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, accessToken]);

  useEffect(() => {
    if (!hydrated) return;
    void saveJSON(STORAGE_KEY, {
      tasks,
      events,
      goals,
      notes,
      notifications,
      categories,
      settings,
    });
  }, [tasks, events, goals, notes, notifications, categories, settings, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 2200);
  };

  // Tasks
  const addTask = (task: Omit<TaskItem, 'id' | 'completed'>) => {
    const created: TaskItem = {
      ...task,
      id: `t_${Date.now()}`,
      completed: false,
      homeFeatured: true,
      isUserAdded: true,
    };
    setTasks(prev => [created, ...prev]);
    void createTaskOnServer(accessToken, created);
    void scheduleTaskNotification(created, settings.pushNotifications).then(notificationId => {
      if (!notificationId) return;
      setTasks(prev => prev.map(t => (t.id === created.id ? { ...t, notificationId } : t)));
    });
    pushInAppNotification(`Task scheduled: ${created.title}`, created.time);
    showToast('Task added');
  };

  const updateTask = (id: string, updates: Partial<TaskItem>) => {
    let target: TaskItem | undefined;
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== id) return t;
        target = { ...t, ...updates };
        return target;
      }),
    );
    void updateTaskOnServer(accessToken, id, updates);
    if (target) {
      const updated = target;
      void cancelScheduledNotification(updated.notificationId).then(async () => {
        const nextNotifId = await scheduleTaskNotification(updated, settings.pushNotifications);
        if (nextNotifId !== updated.notificationId) {
          setTasks(prev =>
            prev.map(t => (t.id === id ? { ...t, notificationId: nextNotifId } : t)),
          );
        }
      });
    }
    showToast('Task updated');
  };

  const toggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== id) return t;
        const completed = !t.completed;
        const nextTask = { ...t, completed };
        void updateTaskOnServer(accessToken, id, { completed });
        if (completed) {
          void cancelScheduledNotification(t.notificationId);
          pushInAppNotification(`Completed task: ${t.title}`);
        } else {
          void scheduleTaskNotification(nextTask, settings.pushNotifications);
        }
        showToast(completed ? 'Task completed!' : 'Task marked active');
        return nextTask;
      }),
    );
  };

  const deleteTask = (id: string) => {
    const existing = tasks.find(t => t.id === id);
    if (existing?.notificationId) {
      void cancelScheduledNotification(existing.notificationId);
    }
    setTasks(prev => prev.filter(t => t.id !== id));
    void deleteTaskOnServer(accessToken, id);
    showToast('Task deleted');
  };

  // Events
  const addEvent = (event: Omit<CalendarEvent, 'id'>) => {
    const created: CalendarEvent = { ...event, id: `e_${Date.now()}` };
    setEvents(prev => [...prev, created]);
    void createEventOnServer(accessToken, created);
    void scheduleEventNotification(created, settings.pushNotifications).then(notificationId => {
      if (!notificationId) return;
      setEvents(prev => prev.map(e => (e.id === created.id ? { ...e, notificationId } : e)));
    });
    pushInAppNotification(`Event scheduled: ${created.title}`, created.time);
    showToast('Event scheduled');
  };

  const updateEvent = (id: string, updates: Partial<CalendarEvent>) => {
    let target: CalendarEvent | undefined;
    setEvents(prev =>
      prev.map(e => {
        if (e.id !== id) return e;
        target = { ...e, ...updates };
        return target;
      }),
    );
    void updateEventOnServer(accessToken, id, updates);
    if (target) {
      const updated = target;
      void cancelScheduledNotification(updated.notificationId).then(async () => {
        const nextNotifId = await scheduleEventNotification(updated, settings.pushNotifications);
        if (nextNotifId !== updated.notificationId) {
          setEvents(prev =>
            prev.map(e => (e.id === id ? { ...e, notificationId: nextNotifId } : e)),
          );
        }
      });
    }
    showToast('Event updated');
  };

  const deleteEvent = (id: string) => {
    const existing = events.find(e => e.id === id);
    if (existing?.notificationId) {
      void cancelScheduledNotification(existing.notificationId);
    }
    setEvents(prev => prev.filter(e => e.id !== id));
    void deleteEventOnServer(accessToken, id);
    showToast('Event deleted');
  };

  // Goals
  const addGoal = (goal: Omit<GoalItem, 'id' | 'done'>) => {
    const created: GoalItem = { ...goal, id: `g_${Date.now()}`, done: 0 };
    setGoals(prev => [...prev, created]);
    void createGoalOnServer(accessToken, created);
    pushInAppNotification(`New goal created: ${created.title}`);
    showToast('Goal created');
  };

  const updateGoal = (id: string, updates: Partial<GoalItem>) => {
    setGoals(prev =>
      prev.map(g => {
        if (g.id !== id) return g;
        const total = Math.max(1, updates.total ?? g.total);
        const done = Math.min(total, updates.done ?? g.done);
        const next = { ...g, ...updates, total, done };
        void updateGoalOnServer(accessToken, id, { ...updates, total, done });
        if (done === total && g.done < total) {
          pushInAppNotification(`Goal achieved: ${next.title}!`);
          void sendInstantNotification(
            'Goal Completed!',
            `You finished "${next.title}" (${done}/${total}).`,
            settings.pushNotifications,
          );
        }
        return next;
      }),
    );
    showToast('Goal updated');
  };

  const stepGoal = (id: string, delta: number) => {
    setGoals(prev =>
      prev.map(g => {
        if (g.id !== id) return g;
        const done = Math.max(0, Math.min(g.total, g.done + delta));
        void updateGoalOnServer(accessToken, id, { done });
        if (done === g.total && g.done < g.total) {
          pushInAppNotification(`Goal achieved: ${g.title}!`);
          void sendInstantNotification(
            'Goal Completed!',
            `You finished "${g.title}" (${done}/${g.total}).`,
            settings.pushNotifications,
          );
        } else if (delta > 0 && done >= Math.ceil(g.total / 2) && g.done < Math.ceil(g.total / 2)) {
          pushInAppNotification(`Halfway through "${g.title}" (${done}/${g.total})`);
        }
        return { ...g, done };
      }),
    );
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
    void deleteGoalOnServer(accessToken, id);
    showToast('Goal deleted');
  };

  // Notes
  const saveNote = (payload: Partial<NoteItem> & { title: string; body: string }): NoteItem => {
    if (payload.id) {
      let updated!: NoteItem;
      setNotes(prev =>
        prev.map(n => {
          if (n.id !== payload.id) return n;
          updated = { ...n, ...payload, date: formatShortDate() };
          void upsertNoteOnServer(accessToken, updated);
          return updated;
        }),
      );
      showToast('Note updated');
      return updated;
    }
    const created: NoteItem = {
      id: `n_${Date.now()}`,
      title: payload.title,
      body: payload.body,
      date: formatShortDate(),
      icon: payload.icon ?? 'document-text-outline',
      colorId: payload.colorId ?? 'white',
      colorKey: payload.colorKey ?? 'indigo',
    };
    setNotes(prev => [created, ...prev]);
    void upsertNoteOnServer(accessToken, created);
    showToast('Note saved');
    return created;
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    void deleteNoteOnServer(accessToken, id);
    showToast('Note deleted');
  };

  // Categories
  const addCategory = (name: string): boolean => {
    const clean = name.trim();
    if (!clean) return false;
    const exists = categories.some(c => c.toLowerCase() === clean.toLowerCase());
    if (exists) {
      showToast(`"${clean}" already exists`);
      return false;
    }
    const next = [...categories, clean];
    setCategories(next);
    void updateCategoriesOnServer(accessToken, next);
    showToast(`Category "${clean}" added`);
    return true;
  };

  const deleteCategory = (name: string) => {
    if (DEFAULT_CATEGORIES.includes(name)) return;
    const next = categories.filter(c => c !== name);
    setCategories(next);
    void updateCategoriesOnServer(accessToken, next);
    showToast(`Category "${name}" removed`);
  };

  // Notifications & Settings
  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    showToast('All notifications read');
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      void scheduleDailyReminder(next.dailyReminder, next.pushNotifications);
      return next;
    });
    void updateSettingsOnServer(accessToken, updates);
    showToast('Settings updated');
  };

  return (
    <AppDataContext.Provider
      value={{
        tasks,
        events,
        goals,
        notes,
        notifications,
        categories,
        settings,
        toastMessage,
        showToast,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        addEvent,
        updateEvent,
        deleteEvent,
        addGoal,
        updateGoal,
        stepGoal,
        deleteGoal,
        saveNote,
        deleteNote,
        addCategory,
        deleteCategory,
        markAllNotificationsRead,
        updateSettings,
      }}>
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
