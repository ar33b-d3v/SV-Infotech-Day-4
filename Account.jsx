import { useAuth } from "../auth/AuthContext";

export default function Account() {
  const { user, session } = useAuth();
  const mins = Math.max(0, Math.round((session.expiresAt - Date.now()) / 60000));
  return (
    <main>
      <h1>Account</h1>
      <p className="auth-muted">Details from the current mock session.</p>
      <div className="auth-card">
        <dl>
          <dt>Name</dt><dd>{user.name}</dd>
          <dt>Email</dt><dd>{user.email}</dd>
          <dt>Session ends</dt><dd>in about {mins} min</dd>
        </dl>
      </div>
    </main>
  );
}
