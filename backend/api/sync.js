const { authenticateRequest } = require('../lib/sseAuth');
const { handlePreflight, sendError, stripMeta } = require('../lib/http');
const {
  DEFAULT_CATEGORIES,
  UserProfile,
  Task,
  CalendarEvent,
  Goal,
  Note,
} = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    const { userId } = user;
    const [profile, tasks, events, goals, notes] = await Promise.all([
      UserProfile.findOne({ userId }).lean(),
      Task.find({ userId }).sort({ createdAt: -1 }).lean(),
      CalendarEvent.find({ userId }).sort({ day: 1, time: 1 }).lean(),
      Goal.find({ userId }).sort({ createdAt: 1 }).lean(),
      Note.find({ userId }).sort({ updatedAt: -1 }).lean(),
    ]);

    return res.status(200).json({
      profile: profile
        ? {
            id: profile.userId,
            firstName: profile.firstName,
            fullName: profile.fullName,
            email: profile.email,
            avatarUrl: profile.avatarUrl,
            streak: profile.streak,
            provider: 'sse-accounts',
          }
        : undefined,
      tasks: tasks.map(stripMeta),
      events: events.map(stripMeta),
      goals: goals.map(stripMeta),
      notes: notes.map(stripMeta),
      categories: profile?.categories?.length ? profile.categories : DEFAULT_CATEGORIES,
      settings: profile?.settings,
    });
  } catch (err) {
    return sendError(res, err);
  }
};
