import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authService, SESSION_KEY } from "./authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true); // true until the first session check finishes
  const [endedBy, setEndedBy] = useState(null); // "signed-out" | "expired" | null, shown on /login

  const refresh = useCallback(async () => {
    const next = await authService.getSession();
    setSession((prev) => {
      if (prev && !next) setEndedBy((e) => e || "expired"); // session vanished without a logout click
      return next;
    });
  }, []);

  // Initial check
  useEffect(() => {
    refresh().finally(() => setChecking(false));
  }, [refresh]);

  // Sign-out or sign-in in another tab
  useEffect(() => {
    const onStorage = (e) => { if (e.key === SESSION_KEY || e.key === null) refresh(); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  // Drop the session the moment it expires
  useEffect(() => {
    if (!session) return;
    const ms = Math.max(0, session.expiresAt - Date.now());
    const t = setTimeout(refresh, ms + 50);
    return () => clearTimeout(t);
  }, [session, refresh]);

  const login = useCallback(async (email, password) => {
    const s = await authService.login(email, password);
    setEndedBy(null);
    setSession(s);
    return s;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setEndedBy("signed-out");
      setSession(null);
    }
  }, []);

  const expireNow = useCallback(() => {
    authService.expireNow();
    return refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ session, user: session?.user ?? null, isAuthenticated: !!session, checking, endedBy, login, logout, expireNow }),
    [session, checking, endedBy, login, logout, expireNow]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** Wrap protected routes. Signed-out visitors go to /login and come back afterward. */
export function ProtectedRoute() {
  const { isAuthenticated, checking, endedBy } = useAuth();
  const location = useLocation();
  if (checking) return <p className="auth-loading" role="status">Checking your session…</p>;
  if (!isAuthenticated) {
    // After a logout, don't send people back to the page they just left.
    const from = endedBy === "signed-out" ? undefined : location;
    return <Navigate to="/login" replace state={{ from, reason: endedBy || "protected" }} />;
  }
  return <Outlet />;
}

/** Wrap routes like /login that signed-in users shouldn't see. */
export function PublicOnlyRoute() {
  const { isAuthenticated, checking } = useAuth();
  const location = useLocation();
  if (checking) return <p className="auth-loading" role="status">Checking your session…</p>;
  if (isAuthenticated) {
    const from = location.state?.from; // set by ProtectedRoute
    return <Navigate to={from ? from.pathname + (from.search || "") : "/dashboard"} replace />;
  }
  return <Outlet />;
}
