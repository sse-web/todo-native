const crypto = require('crypto');
const { connectDB } = require('./db');
const { UserProfile } = require('./models');

const ISSUER = (process.env.SSE_ACCOUNTS_ISSUER || 'https://accounts.sse.world').replace(/\/+$/, '');
const ALLOW_DEV_MOCK_TOKEN =
  String(process.env.ALLOW_DEV_MOCK_TOKEN || 'false').toLowerCase() === 'true';

const tokenCache = global.__sseTodoTokenCache || (global.__sseTodoTokenCache = new Map());
const CACHE_TTL_MS = 5 * 60 * 1000;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function verifyWithSSEAccounts(token) {
  if (ALLOW_DEV_MOCK_TOKEN && token.startsWith('sse_mock_')) {
    return {
      userId: 'sse_demo_user',
      fullName: 'SSE Demo User',
      firstName: 'SSE',
      email: 'demo@sse.world',
      avatarUrl: '',
    };
  }

  const key = hashToken(token);
  const cached = tokenCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.user;
  }

  const res = await fetch(`${ISSUER}/oauth2/userinfo`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) return null;

  const data = await res.json();
  const userId = String(data.sub || data.id || '');
  if (!userId) return null;

  const fullName = String(data.name || data.preferred_username || data.email || 'SSE User');
  const firstName = String(data.given_name || fullName.split(/\s+/)[0] || 'User');

  const user = {
    userId,
    fullName,
    firstName,
    email: String(data.email || ''),
    avatarUrl: String(data.picture || ''),
  };

  tokenCache.set(key, { user, expiresAt: Date.now() + CACHE_TTL_MS });
  return user;
}

async function authenticateRequest(req, res) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Missing Authorization Bearer token' });
    return null;
  }

  const token = match[1].trim();
  const identity = await verifyWithSSEAccounts(token);
  if (!identity) {
    res.status(401).json({ error: 'Invalid or expired SSE Accounts token' });
    return null;
  }

  await connectDB();
  await UserProfile.updateOne(
    { userId: identity.userId },
    {
      $setOnInsert: {
        userId: identity.userId,
        firstName: identity.firstName,
        fullName: identity.fullName,
        email: identity.email,
        avatarUrl: identity.avatarUrl,
      },
    },
    { upsert: true },
  );

  return identity;
}

module.exports = { authenticateRequest };
