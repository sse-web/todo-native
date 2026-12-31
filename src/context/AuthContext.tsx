import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import {
  fetchSSEProfile,
  loadStoredSession,
  refreshSSESession,
  saveSession,
  signInWithSSEAccounts,
  signOutFromSSEAccounts,
  type StoredSession,
} from '../services/sseAuth';
import type { SSEUser } from '../types';

interface AuthContextValue {
  user: SSEUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isSyncingProfile: boolean;
  isAuthenticated: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<StoredSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncingProfile, setIsSyncingProfile] = useState(false);

  useEffect(() => {
    let active = true;
    loadStoredSession()
      .then(async stored => {
        if (!active || !stored) return;
        setSession(stored);

        // Silently refresh name, email, and profile photo from SSE Accounts
        try {
          if (stored.expiresAt && stored.expiresAt <= Date.now() + 60_000) {
            const refreshed = await refreshSSESession(stored);
            if (active && refreshed) setSession(refreshed);
            return;
          }
          const latestUser = await fetchSSEProfile(stored.accessToken, stored.user.streak);
          const next: StoredSession = { ...stored, user: latestUser };
          await saveSession(next);
          if (active) setSession(next);
        } catch {
          // Try refresh token if access token expired
          const refreshed = await refreshSSESession(stored);
          if (active && refreshed) setSession(refreshed);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Renew an expired access token when the app is reopened, so sync keeps working
  useEffect(() => {
    const listener = AppState.addEventListener('change', async state => {
      if (state !== 'active' || !session?.expiresAt || session.expiresAt > Date.now() + 60_000) return;
      const refreshed = await refreshSSESession(session);
      if (refreshed) setSession(refreshed);
    });
    return () => listener.remove();
  }, [session]);

  const signIn = async () => {
    const nextSession = await signInWithSSEAccounts();
    setSession(nextSession);
  };

  const signOut = async () => {
    await signOutFromSSEAccounts(session?.accessToken ?? null);
    setSession(null);
  };

  const refreshProfile = async (): Promise<boolean> => {
    if (!session) return false;
    setIsSyncingProfile(true);
    try {
      const latestUser = await fetchSSEProfile(session.accessToken, session.user.streak);
      const next: StoredSession = { ...session, user: latestUser };
      await saveSession(next);
      setSession(next);
      return true;
    } catch {
      const refreshed = await refreshSSESession(session);
      if (refreshed) {
        setSession(refreshed);
        return true;
      }
      return false;
    } finally {
      setIsSyncingProfile(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        accessToken: session?.accessToken ?? null,
        isLoading,
        isSyncingProfile,
        isAuthenticated: Boolean(session?.user),
        signIn,
        signOut,
        refreshProfile,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
