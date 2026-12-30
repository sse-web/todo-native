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
import { loadJSON, saveJSON } from '../services/storage';
import { formatShortDate } from '../utils/helpers';
import type {
  AppSettings,
  CalendarEvent,
  GoalItem,
  NoteItem,
  NotificationItem,
  TaskItem,
} from '../types';

const STORAGE_KEY = 'sse_todo_app_data_v1';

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
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);
  const [goals, setGoals] = useState<GoalItem[]>(INITIAL_GOALS);
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    loadJSON<{
      tasks?: TaskItem[];
      events?: CalendarEvent[];
      goals?: GoalItem[];
      notes?: NoteItem[];
      categories?: string[];
      settings?: AppSettings;
    }>(STORAGE_KEY)
      .then(data => {
        if (data?.tasks) setTasks(data.tasks);
        if (data?.events) setEvents(data.events);
        if (data?.goals) setGoals(data.goals);
        if (data?.notes) setNotes(data.notes);
        if (data?.categories && data.categories.length > 0) setCategories(data.categories);
        if (data?.settings) setSettings(data.settings);
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void saveJSON(STORAGE_KEY, { tasks, events, goals, notes, categories, settings });
  }, [tasks, events, goals, notes, categories, settings, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 2200);
  };

  // Tasks
  const addTask = (task: Omit<TaskItem, 'id' | 'completed'>) => {
    setTasks(prev => [
      { ...task, id: `t_${Date.now()}`, completed: false, homeFeatured: true, isUserAdded: true },
      ...prev,
    ]);
    showToast('Task added');
  };

  const updateTask = (id: string, updates: Partial<TaskItem>) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
    showToast('Task updated');
  };

  const toggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== id) return t;
        const completed = !t.completed;
        showToast(completed ? 'Task completed!' : 'Task marked active');
        return { ...t, completed };
      }),
    );
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    showToast('Task deleted');
  };

  // Events
  const addEvent = (event: Omit<CalendarEvent, 'id'>) => {
    setEvents(prev => [...prev, { ...event, id: `e_${Date.now()}` }]);
    showToast('Event scheduled');
  };

  const updateEvent = (id: string, updates: Partial<CalendarEvent>) => {
    setEvents(prev => prev.map(e => (e.id === id ? { ...e, ...updates } : e)));
    showToast('Event updated');
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    showToast('Event deleted');
  };

  // Goals
  const addGoal = (goal: Omit<GoalItem, 'id' | 'done'>) => {
    setGoals(prev => [...prev, { ...goal, id: `g_${Date.now()}`, done: 0 }]);
    showToast('Goal created');
  };

  const updateGoal = (id: string, updates: Partial<GoalItem>) => {
    setGoals(prev =>
      prev.map(g => {
        if (g.id !== id) return g;
        const total = Math.max(1, updates.total ?? g.total);
        const done = Math.min(total, updates.done ?? g.done);
        return { ...g, ...updates, total, done };
      }),
    );
    showToast('Goal updated');
  };

  const stepGoal = (id: string, delta: number) => {
    setGoals(prev =>
      prev.map(g => {
        if (g.id !== id) return g;
        const done = Math.max(0, Math.min(g.total, g.done + delta));
        return { ...g, done };
      }),
    );
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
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
    showToast('Note saved');
    return created;
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    showToast('Note deleted');
  };

  // Categories CRUD
  addCategory: (name: string) => boolean;
  deleteCategory: (name: string) => void;
  // Categories
  const addCategory = (name: string): boolean => {
    const clean = name.trim();
    if (!clean) return false;
    const exists = categories.some(c => c.toLowerCase() === clean.toLowerCase());
    if (exists) {
      showToast(`"${clean}" already exists`);
      return false;
    }
    setCategories(prev => [...prev, clean]);
    showToast(`Category "${clean}" added`);
    return true;
  };

  const deleteCategory = (name: string) => {
    if (DEFAULT_CATEGORIES.includes(name)) return;
    setCategories(prev => prev.filter(c => c !== name));
    showToast(`Category "${name}" removed`);
  };

  // Notifications & Settings
  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    showToast('All notifications read');
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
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
