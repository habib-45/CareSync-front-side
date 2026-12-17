"use client";

import * as React from "react";
import { api, getStoredToken, storeToken } from "@/lib/api";
import type { DoctorProfile, Role, User } from "@/lib/types";

interface SessionPayload {
  token: string;
  user: User;
  doctorProfile: DoctorProfile | null;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  token: string;
  user: User;
  doctorProfile: DoctorProfile | null;
}

interface AuthContextValue {
  user: User | null;
  doctorProfile: DoctorProfile | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ user: User; doctorProfile: DoctorProfile | null }>;
  register: (payload: Record<string, unknown>) => Promise<{ user: User; doctorProfile: DoctorProfile | null; message?: string }>;
  logout: () => void;
  refresh: () => Promise<User | null>;
  applyToken: (token: string) => Promise<{ user: User; doctorProfile: DoctorProfile | null }>;
  setSession: (payload: SessionPayload) => void;
  updateUser: (patch: Partial<User>) => void;
  setDoctorProfile: (profile: DoctorProfile | null) => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function roleHome(role?: Role | string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/patient";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [doctorProfile, setDoctorProfile] = React.useState<DoctorProfile | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  const clearSession = React.useCallback(() => {
    storeToken(null);
    setToken(null);
    setUser(null);
    setDoctorProfile(null);
  }, []);

  const refresh = React.useCallback(async () => {
    const current = getStoredToken();
    if (!current) {
      setLoading(false);
      return null;
    }
    try {
      const data = await api<{ user: User; doctorProfile: DoctorProfile | null }>("/api/auth/me", {
        token: current,
      });
      setToken(current);
      setUser(data.user);
      setDoctorProfile(data.doctorProfile || null);
      return data.user;
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 401 || status === 403 || status === 404) {
        clearSession();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  React.useEffect(() => {
    void refresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "caresync_token") return;
      if (!event.newValue) clearSession();
      else void refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh, clearSession]);

  const setSession = React.useCallback((payload: SessionPayload) => {
    storeToken(payload.token);
    setToken(payload.token);
    setUser(payload.user);
    setDoctorProfile(payload.doctorProfile || null);
  }, []);

  const login = React.useCallback(
    async (email: string, password: string) => {
      const data = await api<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: { email, password },
        token: null,
      });
      setSession({ token: data.token, user: data.user, doctorProfile: data.doctorProfile });
      return { user: data.user, doctorProfile: data.doctorProfile };
    },
    [setSession]
  );

  const register = React.useCallback(
    async (payload: Record<string, unknown>) => {
      const data = await api<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: payload,
        token: null,
      });
      setSession({ token: data.token, user: data.user, doctorProfile: data.doctorProfile });
      return { user: data.user, doctorProfile: data.doctorProfile, message: data.message };
    },
    [setSession]
  );

  const applyToken = React.useCallback(
    async (nextToken: string) => {
      storeToken(nextToken);
      const data = await api<{ user: User; doctorProfile: DoctorProfile | null }>("/api/auth/me", {
        token: nextToken,
      });
      setSession({ token: nextToken, user: data.user, doctorProfile: data.doctorProfile });
      return { user: data.user, doctorProfile: data.doctorProfile };
    },
    [setSession]
  );

  const logout = React.useCallback(() => {
    clearSession();
    setLoading(false);
  }, [clearSession]);

  const updateUser = React.useCallback((patch: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      doctorProfile,
      token,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refresh,
      applyToken,
      setSession,
      updateUser,
      setDoctorProfile,
    }),
    [user, doctorProfile, token, loading, login, register, logout, refresh, applyToken, setSession, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
