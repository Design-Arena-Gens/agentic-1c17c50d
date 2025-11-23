'use client';

import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ENV } from '@/constants/env';
import type { User, UserRole } from '@/types/user';
import toast from 'react-hot-toast';

interface FetchError extends Error {
  status?: number;
  body?: unknown;
}

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (input: { email: string; password: string; remember?: boolean }) => Promise<void>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: UserRole;
    timezone?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  authorizedFetcher: <T = unknown>(url: string, init?: RequestInit) => Promise<T>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'crowdtest.accessToken';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistToken = useCallback((value: string | null) => {
    if (typeof window === 'undefined') return;
    if (value) {
      window.localStorage.setItem(STORAGE_KEY, value);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const fetchCurrentUser = useCallback(
    async (accessToken: string) => {
      try {
        const response = await fetch(`${ENV.API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
          },
        });
        if (!response.ok) {
          throw new Error('Unable to fetch profile');
        }
        const data = await response.json();
        setUser(data);
      } catch (error) {
        console.error(error);
        setUser(null);
        setToken(null);
        persistToken(null);
      } finally {
        setIsLoading(false);
      }
    },
    [persistToken]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const storedToken = window.localStorage.getItem(STORAGE_KEY);
    if (storedToken) {
      setToken(storedToken);
      fetchCurrentUser(storedToken);
    } else {
      setIsLoading(false);
    }
  }, [fetchCurrentUser]);

  const login = useCallback(
    async ({ email, password, remember }: { email: string; password: string; remember?: boolean }) => {
      const response = await fetch(`${ENV.API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email, password, remember }),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({ message: 'Login failed' }));
        throw new Error(errorPayload.message ?? 'Login failed');
      }

      const data = await response.json();
      setToken(data.token);
      persistToken(data.token);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
    },
    [persistToken]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      password_confirmation: string;
      role: UserRole;
      timezone?: string;
    }) => {
      const response = await fetch(`${ENV.API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({ message: 'Registration failed' }));
        throw new Error(errorPayload.message ?? 'Registration failed');
      }

      const data = await response.json();
      setToken(data.token);
      persistToken(data.token);
      setUser(data.user);
      toast.success('Account created successfully!');
    },
    [persistToken]
  );

  const logout = useCallback(async () => {
    if (!token) {
      setUser(null);
      persistToken(null);
      return;
    }

    await fetch(`${ENV.API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    }).catch(() => {
      /* swallow errors */
    });

    setUser(null);
    setToken(null);
    persistToken(null);
    toast('Signed out', { icon: '👋' });
  }, [persistToken, token]);

  const authorizedFetcher = useCallback(
    async <T = unknown>(url: string, init?: RequestInit): Promise<T> => {
      if (!token) {
        throw new Error('Missing token');
      }

      const response = await fetch(url, {
        ...init,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(init?.headers ?? {}),
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as unknown;
        const message =
          typeof body === 'object' && body !== null && 'message' in body
            ? String((body as { message: unknown }).message)
            : 'Request failed';
        const error: FetchError = new Error(message);
        error.status = response.status;
        error.body = body;
        throw error;
      }

      return response.json() as Promise<T>;
    },
    [token]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      setUser,
      authorizedFetcher,
    }),
    [user, token, isLoading, login, register, logout, authorizedFetcher]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
