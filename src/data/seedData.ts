import type {
  AnalyticsRange,
  AnalyticsSnapshot,
  AnalyticsTab,
  AppSettings,
  CalendarEvent,
  GoalItem,
  NoteItem,
  NotificationItem,
  SSEUser,
  TaskItem,
} from '../types';

export const DEMO_SSE_USER: SSEUser = {
  id: 'sse_user_001',
  firstName: 'Ayesha',
  fullName: 'Ayesha Khan',
  email: 'ayesha.khan@gmail.com',
  streak: 7,
  provider: 'sse-accounts',
};

export const INITIAL_SETTINGS: AppSettings = {
  pushNotifications: true,
  dailyReminder: '08:30 AM',
  startWeekMonday: true,
  autoBackup: true,
};

export const INITIAL_TASKS: TaskItem[] = [
  { id: 't1', title: 'Finish UI Design Project', time: '09:00 AM', bucket: 'today', priority: 'High', category: 'Work', completed: true, homeFeatured: true },
  { id: 't2', title: 'Design landing page', time: '09:00 AM', bucket: 'today', priority: 'High', category: 'Work', completed: false },
  { id: 't3', title: 'Team Meeting', time: '11:00 AM', bucket: 'today', priority: 'High', category: 'Work', completed: false, homeFeatured: true },
  { id: 't4', title: 'Write project proposal', time: '11:00 AM', bucket: 'today', priority: 'Medium', category: 'Work', completed: false },
  { id: 't5', title: 'Update documentation', time: '04:00 PM', bucket: 'today', priority: 'Low', category: 'Learning', completed: false },
  { id: 't6', title: 'Plan next week', time: 'Tomorrow', bucket: 'upcoming', priority: 'Medium', category: 'Personal', completed: false },
  { id: 't7', title: 'Read a book', time: 'Tomorrow', bucket: 'upcoming', priority: 'Low', category: 'Learning', completed: false },
  { id: 't8', title: 'Morning workout session', time: '07:00 AM', bucket: 'today', priority: 'Medium', category: 'Health', completed: true },
  { id: 't9', title: 'Review client feedback', time: '08:15 AM', bucket: 'today', priority: 'High', category: 'Work', completed: true },
  { id: 't10', title: 'Sync design tokens', time: '08:45 AM', bucket: 'today', priority: 'Low', category: 'Work', completed: true },
  { id: 't11', title: 'Weekly grocery prep', time: 'Yesterday', bucket: 'completed', priority: 'Low', category: 'Personal', completed: true },
  { id: 't12', title: 'Hydration & stretches', time: 'Yesterday', bucket: 'completed', priority: 'Low', category: 'Health', completed: true },
];

export const CALENDAR_DAYS = [
  { dow: 'Mon', num: 21 },
  { dow: 'Tue', num: 22 },
  { dow: 'Wed', num: 23 },
  { dow: 'Thu', num: 24 },
  { dow: 'Fri', num: 25 },
  { dow: 'Sat', num: 26 },
  { dow: 'Sun', num: 27 },
];

export const INITIAL_EVENTS: CalendarEvent[] = [
  { id: 'e1', day: 23, time: '09:00 AM', title: 'Design Review', meta: '1 hour • Zoom', color: 'indigo' },
  { id: 'e2', day: 23, time: '11:00 AM', title: 'Team Meeting', meta: '1 hour • Office', color: 'emerald' },
  { id: 'e3', day: 23, time: '02:00 PM', title: 'Client Call', meta: '30 mins • Zoom', color: 'amber' },
  { id: 'e4', day: 23, time: '04:00 PM', title: 'Project Update', meta: '1 hour • Office', color: 'rose' },
  { id: 'e5', day: 21, time: '10:00 AM', title: 'Sprint Kickoff', meta: '45 mins • Zoom', color: 'indigo' },
  { id: 'e6', day: 21, time: '03:00 PM', title: 'UX Wireframe Sync', meta: '1 hour • Office', color: 'emerald' },
  { id: 'e7', day: 22, time: '09:30 AM', title: 'Product Roadmap', meta: '1 hour • Zoom', color: 'amber' },
  { id: 'e8', day: 24, time: '11:00 AM', title: 'Prototype Testing', meta: '1 hour • Lab', color: 'rose' },
  { id: 'e9', day: 25, time: '01:00 PM', title: 'Weekly Demo', meta: '45 mins • Zoom', color: 'indigo' },
];

export const INITIAL_GOALS: GoalItem[] = [
  { id: 'g1', title: 'Learn New Skills', done: 3, total: 5, icon: 'school-outline', color: 'indigo' },
  { id: 'g2', title: 'Get Fit & Healthy', done: 2, total: 4, icon: 'barbell-outline', color: 'emerald' },
  { id: 'g3', title: 'Financial Freedom', done: 1, total: 3, icon: 'wallet-outline', color: 'amber' },
  { id: 'g4', title: 'Travel the World', done: 0, total: 5, icon: 'airplane-outline', color: 'sky' },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'n1',
    title: 'Project Ideas',
    date: 'Apr 22, 2025',
    body: 'Build an all-in-one personal dashboard with daily progress rings, quick notes, and habit streaks.',
    icon: 'bulb-outline',
    colorId: 'amber',
    colorKey: 'amber',
  },
  {
    id: 'n2',
    title: 'Personal Growth',
    date: 'Apr 20, 2025',
    body: 'Read 20 pages every morning before checking messages. Reflect on weekly wins every Sunday.',
    icon: 'leaf-outline',
    colorId: 'mint',
    colorKey: 'emerald',
  },
  {
    id: 'n3',
    title: 'Travel Plans',
    date: 'Apr 18, 2025',
    body: 'Kyoto autumn itinerary: Arashiyama bamboo grove, Nishiki Market, Fushimi Inari at sunrise.',
    icon: 'airplane-outline',
    colorId: 'sky',
    colorKey: 'sky',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'nt1', title: 'Design Review in 30 mins', time: '08:30 AM', unread: true },
  { id: 'nt2', title: 'You hit a 7-day productivity streak!', time: 'Yesterday', unread: true },
  { id: 'nt3', title: 'Goal "Learn New Skills" reached 60%', time: 'Apr 21', unread: true },
];

export const ANALYTICS_DATA: Record<AnalyticsRange, Record<AnalyticsTab, AnalyticsSnapshot>> = {
  'This Week': {
    Overview: { score: 85, delta: '12%', sub: 'vs last week', series: [35, 52, 46, 68, 92, 74, 96] },
    Productivity: { score: 89, delta: '15%', sub: 'focus efficiency', series: [48, 60, 58, 76, 88, 84, 95] },
    Goals: { score: 78, delta: '9%', sub: 'milestone pace', series: [30, 42, 50, 62, 70, 74, 82] },
  },
  'This Month': {
    Overview: { score: 81, delta: '8%', sub: 'vs last month', series: [40, 48, 62, 71, 80, 78, 88] },
    Productivity: { score: 84, delta: '11%', sub: 'monthly average', series: [52, 58, 66, 72, 82, 85, 90] },
    Goals: { score: 74, delta: '6%', sub: '4 active goals', series: [25, 38, 46, 58, 65, 71, 76] },
  },
};

export const CATEGORY_BREAKDOWN = [
  { name: 'Work', pct: 45, color: '#5B5CE6' },
  { name: 'Personal', pct: 20, color: '#60A5FA' },
  { name: 'Health', pct: 15, color: '#34D399' },
  { name: 'Learning', pct: 10, color: '#FBBF24' },
  { name: 'Others', pct: 10, color: '#F472B6' },
];

export const DEFAULT_CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Others'];
