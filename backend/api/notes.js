const { authenticateRequest } = require('../lib/sseAuth');
const { getBody, getQueryId, handlePreflight, sendError, stripMeta } = require('../lib/http');
const { Note } = require('../lib/models');

module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  try {
    const user = await authenticateRequest(req, res);
    if (!user) return;

    const idParam = getQueryId(req);

    if (req.method === 'GET') {
      const notes = await Note.find({ userId: user.userId }).sort({ updatedAt: -1 }).lean();
      return res.status(200).json(notes.map(stripMeta));
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      const body = getBody(req);
      const id = idParam || body.id || `n_${Date.now()}`;
      const doc = await Note.findOneAndUpdate(
        { userId: user.userId, id },
        {
          $set: {
            id,
            userId: user.userId,
            title: String(body.title || '').trim() || 'Untitled Note',
            date: String(body.date || ''),
            body: String(body.body || ''),
            icon: String(body.icon || 'document-text-outline'),
            colorId: body.colorId || 'white',
            colorKey: body.colorKey || 'indigo',
          },
        },
        { upsert: true, new: true },
      );
      return res.status(200).json(stripMeta(doc));
    }

    if (req.method === 'DELETE') {
      if (!idParam) return res.status(400).json({ error: 'Note id is required' });
      await Note.deleteOne({ userId: user.userId, id: idParam });
      return res.status(204).end();
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return sendError(res, err);
  }
};
