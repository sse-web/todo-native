const { authenticateRequest } = require('../lib/sseAuth');
const { getBody, getQueryId, handlePreflight, sendError, stripMeta } = require('../lib/http');
const { Task } = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    const idParam = getQueryId(req);

    if (req.method === 'GET') {
      const tasks = await Task.find({ userId: user.userId }).sort({ createdAt: -1 }).lean();
      return res.status(200).json(tasks.map(stripMeta));
    }

    if (req.method === 'POST') {
      const body = getBody(req);
      const id = body.id || `t_${Date.now()}`;
      const doc = await Task.findOneAndUpdate(
        { userId: user.userId, id },
        {
          $set: {
            id,
            userId: user.userId,
            title: String(body.title || '').trim() || 'Untitled Task',
            time: String(body.time || '09:00 AM'),
            dueDate: body.dueDate,
            completedAt: body.completedAt,
            bucket: body.bucket || 'today',
            priority: body.priority || 'Medium',
            category: String(body.category || 'Work'),
            completed: Boolean(body.completed),
            homeFeatured: body.homeFeatured !== false,
            isUserAdded: body.isUserAdded !== false,
          },
        },
        { upsert: true, new: true },
      );
      return res.status(201).json(stripMeta(doc));
    }

    if (req.method === 'PATCH') {
      if (!idParam) return res.status(400).json({ error: 'Task id is required' });
      const body = getBody(req);
      const allowed = ['title', 'time', 'dueDate', 'completedAt', 'bucket', 'priority', 'category', 'completed', 'homeFeatured'];
      const updates = {};
      for (const key of allowed) {
        if (body[key] !== undefined) updates[key] = body[key];
      }
      const doc = await Task.findOneAndUpdate(
        { userId: user.userId, id: idParam },
        { $set: updates },
        { new: true },
      );
      if (!doc) return res.status(404).json({ error: 'Task not found' });
      return res.status(200).json(stripMeta(doc));
    }

    if (req.method === 'DELETE') {
      if (!idParam) return res.status(400).json({ error: 'Task id is required' });
      await Task.deleteOne({ userId: user.userId, id: idParam });
      return res.status(204).end();
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return sendError(res, err);
  }
};
