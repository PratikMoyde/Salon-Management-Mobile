import {getCurrentUserApi, loginApi} from '../api/auth.api';
import {subscribeSessionExpired} from '../constants/events';
import type {AuthUser, LoginRequest} from '../types/auth.types';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../utils/storage.util';
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** Authenticates against POST /auth/login and persists the JWT (Keychain). */
  login: (credentials: LoginRequest) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({children}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    await clearStoredToken();
    setUser(null);
    setToken(null);
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const result = await loginApi(credentials);
    await setStoredToken(result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession(): Promise<void> {
      const existing = await getStoredToken();
      if (!existing) {
        if (!cancelled) {
          setIsLoading(false);
        }
        return;
      }

      if (!cancelled) {
        setToken(existing);
      }

      try {
        const currentUser = await getCurrentUserApi();
        if (!cancelled) {
          setUser(currentUser);
          setToken(existing);
        }
      } catch {
        if (!cancelled) {
          await clearStoredToken();
          setUser(null);
          setToken(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return subscribeSessionExpired(() => {
      void logout();
    });
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      login,
      logout,
    }),
    [user, token, isLoading, login, logout],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
