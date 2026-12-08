import React, { createContext, useCallback, useContext, useState } from 'react';
import { loginAdmin, logoutAdmin, setupAdminAccount } from '../lib/api';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  token: string | null;
  user: AdminUser | null;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  setup: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setSession: (token: string, user: AdminUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await loginAdmin({ identifier, password });
    setToken(res.token);
    setUser(res.user);
  }, []);

  const setup = useCallback(async (username: string, email: string, password: string) => {
    const res = await setupAdminAccount({ username, email, password });
    setToken(res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    if (token) {
      await logoutAdmin(token).catch(() => {});
    }
    setToken(null);
    setUser(null);
  }, [token]);

  const setSession = useCallback((nextToken: string, nextUser: AdminUser) => {
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        login,
        setup,
        logout,
        setSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
