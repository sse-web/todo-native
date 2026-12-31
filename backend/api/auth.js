const { getBody, handlePreflight, sendError } = require('../lib/http');
const { ISSUER, fetchSSEUserInfo } = require('../lib/sseAuth');
const { connectDB } = require('../lib/db');
const { UserProfile } = require('../lib/models');

/**
 * POST /api/auth/token
 * Exchanges an SSE Accounts authorization_code (with PKCE) or refresh_token for tokens
 * against `${SSE_ACCOUNTS_ISSUER}/api/auth/oauth2/token`.
 *
 * Keeps `SSE_CLIENT_SECRET` safely on Vercel for confidential clients while also
 * supporting public PKCE clients if `SSE_CLIENT_SECRET` is omitted.
 */
module.exports = async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = getBody(req);
    const grantType = body.grantType === 'refresh_token' ? 'refresh_token' : 'authorization_code';
    const clientId = (process.env.SSE_CLIENT_ID || body.clientId || '').trim();
    const clientSecret = (process.env.SSE_CLIENT_SECRET || '').trim();

    if (!clientId) {
      return res.status(400).json({ error: 'Missing SSE_CLIENT_ID' });
    }

    const params = new URLSearchParams();
    params.set('grant_type', grantType);

    if (grantType === 'authorization_code') {
      if (!body.code || !body.redirectUri) {
        return res.status(400).json({ error: 'code and redirectUri are required' });
      }
      params.set('code', String(body.code));
      params.set('redirect_uri', String(body.redirectUri));
      if (body.codeVerifier) {
        params.set('code_verifier', String(body.codeVerifier));
      }
    } else {
      if (!body.refreshToken) {
        return res.status(400).json({ error: 'refreshToken is required' });
      }
      params.set('refresh_token', String(body.refreshToken));
    }

    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    };

    if (clientSecret) {
      // Confidential client: RFC 6749 client_secret_basic (native to Better Auth oauthProvider)
      const basic = Buffer.from(
        `${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`,
        'utf8',
      ).toString('base64');
      headers.Authorization = `Basic ${basic}`;
    } else {
      // Public PKCE client
      params.set('client_id', clientId);
    }

    const tokenRes = await fetch(`${ISSUER}/api/auth/oauth2/token`, {
      method: 'POST',
      headers,
      body: params.toString(),
    });

    const tokenJson = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenJson.access_token) {
      return res.status(tokenRes.status || 400).json({
        error:
          tokenJson.error_description ||
          tokenJson.error ||
          'SSE Accounts token exchange failed',
      });
    }

    const identity = await fetchSSEUserInfo(tokenJson.access_token);
    let streak = 0;

    if (identity && process.env.MONGODB_URI) {
      try {
        await connectDB();
        const profile = await UserProfile.findOneAndUpdate(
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
          { upsert: true, new: true, lean: true },
        );
        streak = profile?.streak || 0;
      } catch {
        // Non-fatal if DB temporarily unreachable during login
      }
    }

    return res.status(200).json({
      accessToken: tokenJson.access_token,
      refreshToken: tokenJson.refresh_token,
      expiresIn: tokenJson.expires_in,
      user: identity
        ? {
            id: identity.userId,
            firstName: identity.firstName,
            fullName: identity.fullName,
            email: identity.email,
            avatarUrl: identity.avatarUrl || undefined,
            streak,
            provider: 'sse-accounts',
          }
        : undefined,
    });
  } catch (err) {
    return sendError(res, err);
  }
};
