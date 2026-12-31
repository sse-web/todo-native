const crypto = require('crypto');
const { connectDB } = require('./db');
const { UserProfile } = require('./models');

const ISSUER = (process.env.SSE_ACCOUNTS_ISSUER || 'https://sse-account.vercel.app').replace(
  /\/+$/,
  '',
);

const tokenCache = global.__sseTodoTokenCache || (global.__sseTodoTokenCache = new Map());
const CACHE_TTL_MS = 5 * 60 * 1000;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function fetchSSEUserInfo(token) {
  const res = await fetch(`${ISSUER}/api/auth/oauth2/userinfo`, {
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

  const fullName = String(
    data.name || data.username || data.preferred_username || data.email || 'SSE User',
  ).trim();
  const firstName = String(data.given_name || fullName.split(/\s+/)[0] || fullName).trim();
  const avatarUrl = String(data.picture || data.image || data.avatar_url || '').trim();

  return {
    userId,
    fullName,
    firstName,
    email: String(data.email || '').trim(),
    avatarUrl,
  };
}

async function verifyWithSSEAccounts(token) {
  const key = hashToken(token);
  const cached = tokenCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return { user: cached.user, fromCache: true };
  }

  const user = await fetchSSEUserInfo(token);
  if (!user) return null;

  tokenCache.set(key, { user, expiresAt: Date.now() + CACHE_TTL_MS });
  return { user, fromCache: false };
}

async function authenticateRequest(req, res) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Missing Authorization Bearer token' });
    return null;
  }

  const token = match[1].trim();
  const verified = await verifyWithSSEAccounts(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired SSE Accounts token' });
    return null;
  }

  const { user: identity, fromCache } = verified;
  await connectDB();

  // Keep name, email, and profile photo strictly synced from SSE Accounts
  if (!fromCache) {
    await UserProfile.updateOne(
      { userId: identity.userId },
      {
        $set: {
          firstName: identity.firstName,
          fullName: identity.fullName,
          email: identity.email,
          avatarUrl: identity.avatarUrl,
        },
        $setOnInsert: {
          userId: identity.userId,
        },
      },
      { upsert: true },
    );
  }

  return identity;
}

module.exports = {
  ISSUER,
  fetchSSEUserInfo,
  authenticateRequest,
};
