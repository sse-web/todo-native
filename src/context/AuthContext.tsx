import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  clearSession,
  loadStoredSession,
  saveSession,
  signInWithSSEAccounts,
} from '../services/sseAuth';
import { updateProfileOnServer } from '../services/api';
import type { SSEUser } from '../types';

interface AuthContextValue {
  user: SSEUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (customEmail?: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: { fullName?: string; email?: string; streak?: number }) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SSEUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredSession()
      .then(session => {
        if (session) {
          setUser(session.user);
          setAccessToken(session.accessToken);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const signIn = async (customEmail?: string) => {
    setIsLoading(true);
    try {
      const session = await signInWithSSEAccounts(customEmail);
      setUser(session.user);
      setAccessToken(session.accessToken);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    await clearSession();
    setUser(null);
    setAccessToken(null);
  };

  const updateProfile = (updates: { fullName?: string; email?: string; streak?: number }) => {
    setUser(prev => {
      if (!prev) return prev;
      const fullName = updates.fullName?.trim() || prev.fullName;
      const next: SSEUser = {
        ...prev,
        fullName,
        firstName: fullName.split(/\s+/)[0] || fullName,
        email: updates.email?.trim() || prev.email,
        streak: typeof updates.streak === 'number' ? Math.max(0, updates.streak) : prev.streak,
      };
      if (accessToken) {
        void saveSession({ accessToken, user: next });
        void updateProfileOnServer(accessToken, {
          fullName: next.fullName,
          email: next.email,
          streak: next.streak,
        });
      }
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        isAuthenticated: Boolean(user),
        signIn,
        signOut,
        updateProfile,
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
