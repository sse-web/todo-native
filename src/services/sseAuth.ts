import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import { getApiBaseUrl } from './api';
import type { SSEUser } from '../types';

WebBrowser.maybeCompleteAuthSession();

const SESSION_KEY = 'sse_todo_auth_session_v2';

export interface StoredSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  user: SSEUser;
}

const extraAuth = (Constants.expoConfig?.extra as {
  sseAuth?: {
    issuer: string;
    clientId: string;
    redirectUri: string;
    scopes: string[];
  };
})?.sseAuth;

export const SSE_AUTH_CONFIG = {
  issuer: (extraAuth?.issuer ?? 'https://sse-account.vercel.app').replace(/\/+$/, ''),
  clientId: extraAuth?.clientId ?? 'eQLQTinInbejFggIBELSuLnjDUMIiQpn',
  redirectUri: extraAuth?.redirectUri ?? 'sse.world.todo:/oauth2redirect',
  scopes: extraAuth?.scopes ?? ['openid', 'profile', 'email', 'offline_access'],
};

/**
 * Exact Better Auth (`@better-auth/oauth-provider`) endpoints on sse-account-web:
 * mounted under `/api/auth/oauth2/*`.
 */
const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: `${SSE_AUTH_CONFIG.issuer}/api/auth/oauth2/authorize`,
  tokenEndpoint: `${SSE_AUTH_CONFIG.issuer}/api/auth/oauth2/token`,
  revocationEndpoint: `${SSE_AUTH_CONFIG.issuer}/api/auth/oauth2/revoke`,
};

export async function loadStoredSession(): Promise<StoredSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export async function saveSession(session: StoredSession): Promise<void> {
  try {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  } catch (err) {
    console.warn('SecureStore save failed:', err);
  }
}

export async function clearSession(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  } catch (err) {
    console.warn('SecureStore delete failed:', err);
  }
}

/**
 * Fetches authoritative profile details (name, email, avatar) directly from
 * SSE Accounts Better Auth OIDC userinfo endpoint (`/api/auth/oauth2/userinfo`).
 */
export async function fetchSSEProfile(
  accessToken: string,
  previousStreak = 0,
): Promise<SSEUser> {
  const res = await fetch(`${SSE_AUTH_CONFIG.issuer}/api/auth/oauth2/userinfo`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error('Could not load your SSE Accounts profile.');
  }

  const profile = (await res.json()) as {
    sub?: string;
    id?: string;
    name?: string;
    given_name?: string;
    username?: string;
    preferred_username?: string;
    email?: string;
    picture?: string;
    image?: string;
    avatar_url?: string;
  };

  const id = String(profile.sub || profile.id || '');
  if (!id) {
    throw new Error('SSE Accounts returned an invalid user profile.');
  }

  const fullName = String(
    profile.name || profile.username || profile.preferred_username || profile.email || 'SSE User',
  ).trim();
  const firstName = String(profile.given_name || fullName.split(/\s+/)[0] || fullName).trim();
  const avatarUrl = profile.picture || profile.image || profile.avatar_url || undefined;

  return {
    id,
    firstName,
    fullName,
    email: String(profile.email || '').trim(),
    avatarUrl,
    streak: previousStreak,
    provider: 'sse-accounts',
  };
}

interface BackendTokenResponse {
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  user?: SSEUser;
  error?: string;
}

async function exchangeViaBackend(payload: {
  grantType: 'authorization_code' | 'refresh_token';
  code?: string;
  codeVerifier?: string;
  redirectUri?: string;
  refreshToken?: string;
}): Promise<BackendTokenResponse | null> {
  const apiBase = getApiBaseUrl();
  if (!apiBase) return null;

  const res = await fetch(`${apiBase}/api/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      ...payload,
      clientId: SSE_AUTH_CONFIG.clientId,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as BackendTokenResponse;
  if (!res.ok) {
    throw new Error(data.error || `Token exchange failed (${res.status})`);
  }
  return data;
}

/**
 * Refreshes an expired SSE Accounts access token using the stored refresh token.
 */
export async function refreshSSESession(current: StoredSession): Promise<StoredSession | null> {
  if (!current.refreshToken) return null;
  try {
    const apiBase = getApiBaseUrl();
    if (apiBase) {
      const data = await exchangeViaBackend({
        grantType: 'refresh_token',
        refreshToken: current.refreshToken,
      });
      if (data?.accessToken) {
        const user =
          data.user ?? (await fetchSSEProfile(data.accessToken, current.user.streak));
        const next: StoredSession = {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken ?? current.refreshToken,
          expiresAt: data.expiresIn ? Date.now() + data.expiresIn * 1000 : undefined,
          user: { ...user, streak: current.user.streak },
        };
        await saveSession(next);
        return next;
      }
    }

    const tokenResult = await AuthSession.refreshAsync(
      {
        clientId: SSE_AUTH_CONFIG.clientId,
        refreshToken: current.refreshToken,
      },
      discovery,
    );
    const user = await fetchSSEProfile(tokenResult.accessToken, current.user.streak);
    const next: StoredSession = {
      accessToken: tokenResult.accessToken,
      refreshToken: tokenResult.refreshToken ?? current.refreshToken,
      expiresAt: tokenResult.expiresIn ? Date.now() + tokenResult.expiresIn * 1000 : undefined,
      user,
    };
    await saveSession(next);
    return next;
  } catch {
    return null;
  }
}

/**
 * Launches SSE Accounts OAuth 2.1 PKCE login (`sse.world.todo:/oauth2redirect`).
 * Uses the Vercel backend `/api/auth/token` endpoint when configured so confidential
 * clients (with `SSE_CLIENT_SECRET` stored on Vercel) and public PKCE clients both work.
 */
export async function signInWithSSEAccounts(): Promise<StoredSession> {
  const request = new AuthSession.AuthRequest({
    clientId: SSE_AUTH_CONFIG.clientId,
    scopes: SSE_AUTH_CONFIG.scopes,
    redirectUri: SSE_AUTH_CONFIG.redirectUri,
    usePKCE: true,
  });

  const result = await request.promptAsync(discovery);
  if (result.type === 'cancel' || result.type === 'dismiss') {
    throw new Error('SSE Accounts sign-in was cancelled.');
  }
  if (result.type !== 'success' || !result.params.code) {
    throw new Error(
      result.type === 'error'
        ? result.error?.message || 'SSE Accounts sign-in failed.'
        : 'SSE Accounts sign-in failed.',
    );
  }

  let accessToken = '';
  let refreshToken: string | undefined;
  let expiresAt: number | undefined;
  let user: SSEUser | undefined;

  const apiBase = getApiBaseUrl();
  if (apiBase) {
    const data = await exchangeViaBackend({
      grantType: 'authorization_code',
      code: result.params.code,
      codeVerifier: request.codeVerifier,
      redirectUri: SSE_AUTH_CONFIG.redirectUri,
    });
    if (!data?.accessToken) {
      throw new Error('SSE Accounts did not return an access token.');
    }
    accessToken = data.accessToken;
    refreshToken = data.refreshToken;
    expiresAt = data.expiresIn ? Date.now() + data.expiresIn * 1000 : undefined;
    user = data.user;
  } else {
    const tokenResult = await AuthSession.exchangeCodeAsync(
      {
        clientId: SSE_AUTH_CONFIG.clientId,
        code: result.params.code,
        redirectUri: SSE_AUTH_CONFIG.redirectUri,
        extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : undefined,
      },
      discovery,
    );
    accessToken = tokenResult.accessToken;
    refreshToken = tokenResult.refreshToken;
    expiresAt = tokenResult.expiresIn ? Date.now() + tokenResult.expiresIn * 1000 : undefined;
  }

  const resolvedUser = user ?? (await fetchSSEProfile(accessToken, 0));

  const session: StoredSession = {
    accessToken,
    refreshToken,
    expiresAt,
    user: resolvedUser,
  };

  await saveSession(session);
  return session;
}

/**
 * Revokes the current token (best-effort) and clears local SecureStore session.
 */
export async function signOutFromSSEAccounts(accessToken: string | null): Promise<void> {
  if (accessToken) {
    try {
      await AuthSession.revokeAsync(
        {
          clientId: SSE_AUTH_CONFIG.clientId,
          token: accessToken,
        },
        discovery,
      );
    } catch {
      // Best-effort revocation; always clear local session
    }
  }
  await clearSession();
}
