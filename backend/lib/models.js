const mongoose = require('mongoose');

const DEFAULT_CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Others'];

const UserProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    firstName: { type: String, default: 'User' },
    fullName: { type: String, default: 'SSE User' },
    email: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    streak: { type: Number, default: 0, min: 0 },
    categories: { type: [String], default: () => [...DEFAULT_CATEGORIES] },
    settings: {
      pushNotifications: { type: Boolean, default: true },
      dailyReminder: { type: String, default: '08:30 AM' },
      startWeekMonday: { type: Boolean, default: true },
      autoBackup: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

const TaskSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    time: { type: String, default: '09:00 AM' },
    dueDate: { type: String },
    completedAt: { type: String },
    bucket: { type: String, enum: ['today', 'upcoming', 'completed'], default: 'today' },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    category: { type: String, default: 'Work' },
    completed: { type: Boolean, default: false },
    homeFeatured: { type: Boolean, default: true },
    isUserAdded: { type: Boolean, default: true },
  },
  { timestamps: true },
);
TaskSchema.index({ userId: 1, id: 1 }, { unique: true });

const CalendarEventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    date: { type: String, default: '' },
    day: { type: Number, required: true, min: 1, max: 31 },
    time: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    meta: { type: String, default: '' },
    color: {
      type: String,
      enum: ['indigo', 'emerald', 'amber', 'sky', 'rose'],
      default: 'indigo',
    },
  },
  { timestamps: true },
);
CalendarEventSchema.index({ userId: 1, id: 1 }, { unique: true });

const GoalSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    done: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 10, min: 1 },
    icon: { type: String, default: 'flag-outline' },
    color: {
      type: String,
      enum: ['indigo', 'emerald', 'amber', 'sky', 'rose'],
      default: 'indigo',
    },
  },
  { timestamps: true },
);
GoalSchema.index({ userId: 1, id: 1 }, { unique: true });

const NoteSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    date: { type: String, default: '' },
    body: { type: String, default: '' },
    icon: { type: String, default: 'document-text-outline' },
    colorId: {
      type: String,
      enum: ['white', 'sky', 'mint', 'amber', 'pink', 'lavender'],
      default: 'white',
    },
    colorKey: {
      type: String,
      enum: ['indigo', 'emerald', 'amber', 'sky', 'rose'],
      default: 'indigo',
    },
  },
  { timestamps: true },
);
NoteSchema.index({ userId: 1, id: 1 }, { unique: true });

// Guard against OverwriteModelError across warm Vercel serverless invocations
const UserProfile = mongoose.models.UserProfile || mongoose.model('UserProfile', UserProfileSchema);
const Task = mongoose.models.Task || mongoose.model('Task', TaskSchema);
const CalendarEvent =
  mongoose.models.CalendarEvent || mongoose.model('CalendarEvent', CalendarEventSchema);
const Goal = mongoose.models.Goal || mongoose.model('Goal', GoalSchema);
const Note = mongoose.models.Note || mongoose.model('Note', NoteSchema);

module.exports = {
  DEFAULT_CATEGORIES,
  UserProfile,
  Task,
  CalendarEvent,
  Goal,
  Note,
};
