import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import { DEMO_SSE_USER } from '../data/seedData';
import type { SSEUser } from '../types';

WebBrowser.maybeCompleteAuthSession();

/**
 * Toggle to `false` once your SSE Accounts (`sse-account-web`) OAuth client
 * is deployed and configured with redirect URI: `sse.world.todo:/oauth2redirect`.
 */
export const USE_MOCK_SSE_AUTH = true;

const SESSION_KEY = 'sse_todo_auth_session_v1';

interface StoredSession {
  accessToken: string;
  refreshToken?: string;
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
  issuer: extraAuth?.issuer ?? 'https://accounts.sse.world',
  clientId: extraAuth?.clientId ?? 'sse-todo-mobile',
  redirectUri: extraAuth?.redirectUri ?? 'sse.world.todo:/oauth2redirect',
  scopes: extraAuth?.scopes ?? ['openid', 'profile', 'email'],
};

const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: `${SSE_AUTH_CONFIG.issuer}/oauth2/authorize`,
  tokenEndpoint: `${SSE_AUTH_CONFIG.issuer}/oauth2/token`,
  revocationEndpoint: `${SSE_AUTH_CONFIG.issuer}/oauth2/revoke`,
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
 * Performs SSE Accounts OAuth 2.0 PKCE login (`sse.world.todo:/oauth2redirect`).
 * In mock mode (before backend wiring), returns a local demo SSE Accounts user.
 */
export async function signInWithSSEAccounts(customEmail?: string): Promise<StoredSession> {
  if (USE_MOCK_SSE_AUTH) {
    const email = customEmail?.trim() || DEMO_SSE_USER.email;
    const session: StoredSession = {
      accessToken: 'mock_sse_access_token',
      user: {
        ...DEMO_SSE_USER,
        email,
      },
    };
    await saveSession(session);
    return session;
  }

  const request = new AuthSession.AuthRequest({
    clientId: SSE_AUTH_CONFIG.clientId,
    scopes: SSE_AUTH_CONFIG.scopes,
    redirectUri: SSE_AUTH_CONFIG.redirectUri,
    usePKCE: true,
  });

  const result = await request.promptAsync(discovery);
  if (result.type !== 'success' || !result.params.code) {
    throw new Error('SSE Accounts login was cancelled.');
  }

  const tokenResult = await AuthSession.exchangeCodeAsync(
    {
      clientId: SSE_AUTH_CONFIG.clientId,
      code: result.params.code,
      redirectUri: SSE_AUTH_CONFIG.redirectUri,
      extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : undefined,
    },
    discovery,
  );

  // Fetch user profile from SSE Accounts userinfo endpoint
  const res = await fetch(`${SSE_AUTH_CONFIG.issuer}/oauth2/userinfo`, {
    headers: { Authorization: `Bearer ${tokenResult.accessToken}` },
  });
  if (!res.ok) {
    throw new Error('Failed to fetch SSE Accounts profile.');
  }
  const profile = (await res.json()) as { sub: string; name?: string; email?: string; picture?: string };
  const fullName = profile.name || DEMO_SSE_USER.fullName;

  const session: StoredSession = {
    accessToken: tokenResult.accessToken,
    refreshToken: tokenResult.refreshToken,
    user: {
      id: profile.sub,
      firstName: fullName.split(/\s+/)[0] || fullName,
      fullName,
      email: profile.email || DEMO_SSE_USER.email,
      avatarUrl: profile.picture,
      streak: 0,
      provider: 'sse-accounts',
    },
  };

  await saveSession(session);
  return session;
}
