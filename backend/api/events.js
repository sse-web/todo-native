const { authenticateRequest } = require('../lib/sseAuth');
const { getBody, getQueryId, handlePreflight, sendError, stripMeta } = require('../lib/http');
const { CalendarEvent } = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    const idParam = getQueryId(req);

    if (req.method === 'GET') {
      const events = await CalendarEvent.find({ userId: user.userId })
        .sort({ date: 1, day: 1, time: 1 })
        .lean();
      return res.status(200).json(events.map(stripMeta));
    }

    if (req.method === 'POST') {
      const body = getBody(req);
      const id = body.id || `e_${Date.now()}`;
      const doc = await CalendarEvent.findOneAndUpdate(
        { userId: user.userId, id },
        {
          $set: {
            id,
            userId: user.userId,
            date: String(body.date || ''),
            day: Number(body.day) || 1,
            time: String(body.time || '10:00 AM'),
            title: String(body.title || '').trim() || 'Untitled Event',
            meta: String(body.meta || ''),
            color: body.color || 'indigo',
          },
        },
        { upsert: true, new: true },
      );
      return res.status(201).json(stripMeta(doc));
    }

    if (req.method === 'PATCH') {
      if (!idParam) return res.status(400).json({ error: 'Event id is required' });
      const body = getBody(req);
      const allowed = ['date', 'day', 'time', 'title', 'meta', 'color'];
      const updates = {};
      for (const key of allowed) {
        if (body[key] !== undefined) updates[key] = body[key];
      }
      const doc = await CalendarEvent.findOneAndUpdate(
        { userId: user.userId, id: idParam },
        { $set: updates },
        { new: true },
      );
      if (!doc) return res.status(404).json({ error: 'Event not found' });
      return res.status(200).json(stripMeta(doc));
    }

    if (req.method === 'DELETE') {
      if (!idParam) return res.status(400).json({ error: 'Event id is required' });
      await CalendarEvent.deleteOne({ userId: user.userId, id: idParam });
      return res.status(204).end();
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return sendError(res, err);
  }
};
