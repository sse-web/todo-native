const { authenticateRequest } = require('../lib/sseAuth');
const { handlePreflight, sendError } = require('../lib/http');
const { UserProfile } = require('../lib/models');

/**
 * Read-only profile endpoint. Name, email, and profile photo are strictly
 * sourced from SSE Accounts OAuth and cannot be modified by clients.
 */
module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  if (req.method !== 'GET') {
    return res
      .status(405)
      .json({ error: 'Profile details are managed by SSE Accounts and cannot be modified here.' });
  }

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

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
      provider: 'sse-accounts',
    });
  } catch (err) {
    return sendError(res, err);
  }
};
