const { authenticateRequest } = require('../lib/sseAuth');
const { getBody, getQueryId, handlePreflight, sendError, stripMeta } = require('../lib/http');
const { Goal } = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    const idParam = getQueryId(req);

    if (req.method === 'GET') {
      const goals = await Goal.find({ userId: user.userId }).sort({ createdAt: 1 }).lean();
      return res.status(200).json(goals.map(stripMeta));
    }

    if (req.method === 'POST') {
      const body = getBody(req);
      const id = body.id || `g_${Date.now()}`;
      const total = Math.max(1, Number(body.total) || 10);
      const done = Math.max(0, Math.min(total, Number(body.done) || 0));
      const doc = await Goal.findOneAndUpdate(
        { userId: user.userId, id },
        {
          $set: {
            id,
            userId: user.userId,
            title: String(body.title || '').trim() || 'Untitled Goal',
            done,
            total,
            icon: String(body.icon || 'flag-outline'),
            color: body.color || 'indigo',
          },
        },
        { upsert: true, new: true },
      );
      return res.status(201).json(stripMeta(doc));
    }

    if (req.method === 'PATCH') {
      if (!idParam) return res.status(400).json({ error: 'Goal id is required' });
      const body = getBody(req);
      const allowed = ['title', 'done', 'total', 'icon', 'color'];
      const updates = {};
      for (const key of allowed) {
        if (body[key] !== undefined) updates[key] = body[key];
      }
      const doc = await Goal.findOneAndUpdate(
        { userId: user.userId, id: idParam },
        { $set: updates },
        { new: true },
      );
      if (!doc) return res.status(404).json({ error: 'Goal not found' });
      return res.status(200).json(stripMeta(doc));
    }

    if (req.method === 'DELETE') {
      if (!idParam) return res.status(400).json({ error: 'Goal id is required' });
      await Goal.deleteOne({ userId: user.userId, id: idParam });
      return res.status(204).end();
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return sendError(res, err);
  }
};
