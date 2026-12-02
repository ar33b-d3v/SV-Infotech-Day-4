import { useAuth } from "../auth/AuthContext";

export default function Dashboard() {
  const { user, expireNow } = useAuth();
  return (
    <main>
      <h1>Welcome, {user.name}</h1>
      <p className="auth-muted">
        This page is protected. Signed-out visitors are sent to /login and return here afterward.
      </p>
      <div className="auth-card">
        <p className="auth-muted">To test the guard, expire the mock session. You’ll be sent to the sign-in screen.</p>
        <button className="auth-btn ghost" type="button" onClick={expireNow}>Expire session now</button>
      </div>
    </main>
  );
}
