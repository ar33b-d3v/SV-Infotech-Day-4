import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// Shell for protected pages: navigation + sign-out with a loading state.
export default function AppLayout() {
  const { logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await logout(); // ProtectedRoute then redirects to /login with a "signed out" notice
  }

  return (
    <div className="auth-wrap wide">
      <div className="auth-bar">
        <nav aria-label="Main">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/account">Account</NavLink>
        </nav>
        <button className="auth-btn ghost" type="button" onClick={handleLogout} disabled={signingOut}>
          {signingOut && <span className="auth-spin" aria-hidden="true" />}
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
      <Outlet />
    </div>
  );
}
