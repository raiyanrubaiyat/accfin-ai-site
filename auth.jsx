import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState({
    user: null,
    subscription: null,
    plan: null,
    usage: null,
    loading: true,
  });

  const apply = useCallback((payload) => {
    if (payload?.token) setToken(payload.token);
    setAccount({
      user: payload?.user || null,
      subscription: payload?.subscription || null,
      plan: payload?.plan || null,
      usage: payload?.usage || null,
      loading: false,
    });
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setAccount((s) => ({ ...s, user: null, loading: false }));
      return null;
    }
    try {
      const payload = await api("/auth/me");
      apply(payload);
      return payload;
    } catch {
      setToken(null);
      setAccount({ user: null, subscription: null, plan: null, usage: null, loading: false });
      return null;
    }
  }, [apply]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (email, password) => {
      const payload = await api("/auth/login", { method: "POST", body: { email, password } });
      apply(payload);
      return payload;
    },
    [apply]
  );

  const signup = useCallback(
    async (name, email, password) => {
      const payload = await api("/auth/signup", { method: "POST", body: { name, email, password } });
      apply(payload);
      return payload;
    },
    [apply]
  );

  const logout = useCallback(() => {
    setToken(null);
    setAccount({ user: null, subscription: null, plan: null, usage: null, loading: false });
  }, []);

  const value = useMemo(
    () => ({ ...account, login, signup, logout, refresh }),
    [account, login, signup, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
