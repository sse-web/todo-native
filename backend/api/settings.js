const { authenticateRequest } = require('../lib/sseAuth');
const { getBody, handlePreflight, sendError } = require('../lib/http');
const { UserProfile } = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'PATCH') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    const body = getBody(req);
    const allowed = ['pushNotifications', 'dailyReminder', 'startWeekMonday', 'autoBackup'];
    const updates = {};
    for (const key of allowed) {
      if (body[key] !== undefined) {
        updates[`settings.${key}`] = body[key];
      }
    }

    const profile = await UserProfile.findOneAndUpdate(
      { userId: user.userId },
      { $set: updates },
      { new: true, lean: true },
    );
    return res.status(200).json(profile?.settings || {});
  } catch (err) {
    return sendError(res, err);
  }
};
