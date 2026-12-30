import Constants from 'expo-constants';
import type {
  AppSettings,
  CalendarEvent,
  GoalItem,
  NoteItem,
  SSEUser,
  TaskItem,
} from '../types';

export interface SyncPayload {
  profile?: Partial<SSEUser>;
  tasks?: TaskItem[];
  events?: CalendarEvent[];
  goals?: GoalItem[];
  notes?: NoteItem[];
  categories?: string[];
  settings?: AppSettings;
}

export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  const fromExtra = (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined)?.trim();
  const raw = fromEnv || fromExtra || '';
  return raw.replace(/\/+$/, '');
}

export function isBackendConfigured(): boolean {
  return getApiBaseUrl().length > 0;
}

async function apiRequest<T>(
  path: string,
  token: string | null,
  options: RequestInit = {},
): Promise<T | null> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl || !token) return null;

  try {
    const res = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
    if (!res.ok) return null;
    if (res.status === 204) return null;
    return (await res.json()) as T;
  } catch {
    // Offline-first: keep local state intact when backend is unreachable
    return null;
  }
}

export function syncFromServer(token: string | null): Promise<SyncPayload | null> {
  return apiRequest<SyncPayload>('/api/sync', token, { method: 'GET' });
}

export function updateProfileOnServer(
  token: string | null,
  updates: { fullName?: string; email?: string; streak?: number },
): Promise<unknown> {
  return apiRequest('/api/me', token, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

// Tasks
export function createTaskOnServer(token: string | null, task: TaskItem): Promise<unknown> {
  return apiRequest('/api/tasks', token, {
    method: 'POST',
    body: JSON.stringify(task),
  });
}

export function updateTaskOnServer(
  token: string | null,
  id: string,
  updates: Partial<TaskItem>,
): Promise<unknown> {
  return apiRequest(`/api/tasks/${encodeURIComponent(id)}`, token, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function deleteTaskOnServer(token: string | null, id: string): Promise<unknown> {
  return apiRequest(`/api/tasks/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

// Events
export function createEventOnServer(token: string | null, event: CalendarEvent): Promise<unknown> {
  return apiRequest('/api/events', token, {
    method: 'POST',
    body: JSON.stringify(event),
  });
}

export function updateEventOnServer(
  token: string | null,
  id: string,
  updates: Partial<CalendarEvent>,
): Promise<unknown> {
  return apiRequest(`/api/events/${encodeURIComponent(id)}`, token, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function deleteEventOnServer(token: string | null, id: string): Promise<unknown> {
  return apiRequest(`/api/events/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

// Goals
export function createGoalOnServer(token: string | null, goal: GoalItem): Promise<unknown> {
  return apiRequest('/api/goals', token, {
    method: 'POST',
    body: JSON.stringify(goal),
  });
}

export function updateGoalOnServer(
  token: string | null,
  id: string,
  updates: Partial<GoalItem>,
): Promise<unknown> {
  return apiRequest(`/api/goals/${encodeURIComponent(id)}`, token, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function deleteGoalOnServer(token: string | null, id: string): Promise<unknown> {
  return apiRequest(`/api/goals/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

// Notes
export function upsertNoteOnServer(token: string | null, note: NoteItem): Promise<unknown> {
  return apiRequest(`/api/notes/${encodeURIComponent(note.id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(note),
  });
}

export function deleteNoteOnServer(token: string | null, id: string): Promise<unknown> {
  return apiRequest(`/api/notes/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

// Categories & Settings
export function updateCategoriesOnServer(
  token: string | null,
  categories: string[],
): Promise<unknown> {
  return apiRequest('/api/categories', token, {
    method: 'PUT',
    body: JSON.stringify({ categories }),
  });
}

export function updateSettingsOnServer(
  token: string | null,
  updates: Partial<AppSettings>,
): Promise<unknown> {
  return apiRequest('/api/settings', token, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}
