const { authenticateRequest } = require('../lib/sseAuth');
const { getBody, handlePreflight, sendError } = require('../lib/http');
const { DEFAULT_CATEGORIES, UserProfile } = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    const body = getBody(req);
    const raw = Array.isArray(body.categories) ? body.categories : DEFAULT_CATEGORIES;
    const cleaned = Array.from(new Set(raw.map(c => String(c || '').trim()).filter(Boolean)));
    const categories = cleaned.length > 0 ? cleaned : DEFAULT_CATEGORIES;

    await UserProfile.updateOne({ userId: user.userId }, { $set: { categories } });
    return res.status(200).json({ categories });
  } catch (err) {
    return sendError(res, err);
  }
};
