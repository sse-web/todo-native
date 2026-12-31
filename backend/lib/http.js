function applyCors(req, res) {
  const configured = (process.env.CORS_ORIGIN || '*').trim();
  const origin = req.headers.origin || '*';

  if (configured === '*') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else {
    const allowed = configured.split(',').map(s => s.trim());
    if (allowed.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function handlePreflight(req, res) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

function getBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function getQueryId(req) {
  const raw = req.query?.id;
  if (Array.isArray(raw)) return raw[0] || '';
  return typeof raw === 'string' ? raw.trim() : '';
}

function stripMeta(doc) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  delete obj.userId;
  delete obj.createdAt;
  delete obj.updatedAt;
  return obj;
}

function sendError(res, err) {
  console.error('[vercel-api-error]', err);
  const status = err?.status || 500;
  return res.status(status).json({ error: err?.message || 'Internal server error' });
}

module.exports = {
  applyCors,
  handlePreflight,
  getBody,
  getQueryId,
  stripMeta,
  sendError,
};
