'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { clientAuth, googleProvider } from '@/lib/firebase-client';
import { ALLOWED_ADMIN_EMAIL, isAllowedAdminEmail } from '@/lib/auth-config';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  fetchWithAuth: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isGoogleAllowedUser(nextUser: User | null): boolean {
  if (!nextUser) {
    return false;
  }
  const hasGoogleProvider = nextUser.providerData.some((p) => p.providerId === 'google.com');
  return hasGoogleProvider && isAllowedAdminEmail(nextUser.email);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(clientAuth, async (nextUser) => {
      if (nextUser && !isGoogleAllowedUser(nextUser)) {
        await firebaseSignOut(clientAuth);
        setUser(null);
        setAuthError(`Access restricted to ${ALLOWED_ADMIN_EMAIL} via Google Sign-In.`);
        setLoading(false);
        return;
      }
      setUser(nextUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const credential = await signInWithPopup(clientAuth, googleProvider);
    if (!isGoogleAllowedUser(credential.user)) {
      await firebaseSignOut(clientAuth);
      setUser(null);
      const msg = `Access restricted to ${ALLOWED_ADMIN_EMAIL}. Signed out ${credential.user.email ?? 'unknown account'}.`;
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await firebaseSignOut(clientAuth);
  }, []);

  const getIdToken = useCallback(async (forceRefresh = false): Promise<string | null> => {
    if (!clientAuth.currentUser || !isGoogleAllowedUser(clientAuth.currentUser)) {
      return null;
    }
    return clientAuth.currentUser.getIdToken(forceRefresh);
  }, []);

  const fetchWithAuth = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
      const token = await getIdToken();
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return fetch(input, { ...init, headers });
    },
    [getIdToken],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authError,
      clearAuthError,
      signInWithGoogle,
      signOut,
      getIdToken,
      fetchWithAuth,
    }),
    [user, loading, authError, clearAuthError, signInWithGoogle, signOut, getIdToken, fetchWithAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
