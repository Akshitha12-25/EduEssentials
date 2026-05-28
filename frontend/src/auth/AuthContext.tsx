import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { client, apiErrorToMessage } from "../api/client";
import { clearToken, getToken, setToken } from "../utils/storage";
import type { User } from "../types";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(getToken());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  async function refreshMe() {
    const existingToken = getToken();
    if (!existingToken) {
      setUser(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await client.get("/api/auth/me");
      const nextUser = res.data?.user as User;
      setUser(nextUser);
    } catch (err) {
      // Token probably expired or invalid; clean up.
      clearToken();
      setTokenState(null);
      setUser(null);
      setError(apiErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function login(email: string, password: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await client.post("/api/auth/login", { email, password });
      const nextToken = res.data?.token as string;
      const nextUser = res.data?.user as User;
      if (!nextToken) throw new Error("Missing token");
      setToken(nextToken);
      setTokenState(nextToken);
      setUser(nextUser || null);
    } catch (err) {
      setError(apiErrorToMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function register(name: string, email: string, password: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await client.post("/api/auth/register", { name, email, password });
      // Backend returns user without token; user should login next.
      const nextUser = res.data?.user as User;
      setUser(nextUser || null);
    } catch (err) {
      setError(apiErrorToMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearToken();
    setTokenState(null);
    setUser(null);
  }

  useEffect(() => {
    // Refresh on first mount if we already have a token.
    if (getToken()) refreshMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      error,
      login,
      register,
      logout,
      refreshMe,
    }),
    [error, login, loading, logout, register, refreshMe, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

