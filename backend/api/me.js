const { authenticateRequest } = require('../lib/sseAuth');
const { getBody, handlePreflight, sendError } = require('../lib/http');
const { UserProfile } = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    if (req.method === 'GET') {
      const profile = await UserProfile.findOne({ userId: user.userId }).lean();
      if (!profile) return res.status(404).json({ error: 'Profile not found' });
      return res.status(200).json({
        id: profile.userId,
        firstName: profile.firstName,
        fullName: profile.fullName,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
        streak: profile.streak,
        categories: profile.categories,
        settings: profile.settings,
      });
    }

    if (req.method === 'PATCH') {
      const body = getBody(req);
      const updates = {};
      if (typeof body.fullName === 'string' && body.fullName.trim()) {
        updates.fullName = body.fullName.trim();
        updates.firstName = updates.fullName.split(/\s+/)[0] || updates.fullName;
      }
      if (typeof body.email === 'string' && body.email.trim()) {
        updates.email = body.email.trim();
      }
      if (typeof body.streak === 'number' && Number.isFinite(body.streak)) {
        updates.streak = Math.max(0, Math.floor(body.streak));
      }

      const profile = await UserProfile.findOneAndUpdate(
        { userId: user.userId },
        { $set: updates },
        { new: true, lean: true },
      );
      return res.status(200).json(profile);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return sendError(res, err);
  }
};
