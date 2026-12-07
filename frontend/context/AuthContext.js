"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, getToken, setToken } from "../lib/api";
import { closeSocket } from "../lib/socket";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api("/api/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  // apply theme
  useEffect(() => {
    const theme = user?.settings?.theme || "dark";
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [user?.settings?.theme]);

  const authenticate = useCallback(async (mode, payload) => {
    const d = await api(`/api/auth/${mode}`, { method: "POST", body: payload });
    setToken(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    closeSocket();
    setUser(null);
  }, []);

  const saveSettings = useCallback(async (settings) => {
    const d = await api("/api/auth/settings", { method: "PUT", body: settings });
    setUser(d.user);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, authenticate, logout, saveSettings }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
