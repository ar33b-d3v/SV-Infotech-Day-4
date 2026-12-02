import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validate = {
  email(v) {
    const value = v.trim();
    if (!value) return "Enter your email address.";
    if (!EMAIL_RE.test(value)) return "Enter a valid email, like name@example.com.";
    return "";
  },
  password(v) {
    if (!v) return "Enter your password.";
    if (v.length < 8) return "Password must be at least 8 characters.";
    return "";
  },
};

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({ email: false, password: false });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Notice from the redirect or from logout (see Dashboard)
  const notice =
    location.state?.reason === "protected" ? "Sign in to open that page."
    : location.state?.reason === "signed-out" ? "You’ve been signed out."
    : location.state?.reason === "expired" ? "Your session expired. Sign in again to continue."
    : "";

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setFormError("");
    if (touched[name]) setErrors((e) => ({ ...e, [name]: validate[name](value) }));
  };

  const blurField = (name) => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: validate[name](values[name]) }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const next = { email: validate.email(values.email), password: validate.password(values.password) };
    setErrors(next);
    setTouched({ email: true, password: true });
    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();

    setSubmitting(true);
    setFormError("");
    try {
      await login(values.email.trim().toLowerCase(), values.password);
      // Success: PublicOnlyRoute redirects to the page the user originally wanted.
    } catch (err) {
      setSubmitting(false);
      setFormError(err?.message || "Something went wrong. Try again.");
      if (err?.code === "INVALID") {
        setValues((v) => ({ ...v, password: "" }));
        passwordRef.current?.focus();
      }
    }
  }

  return (
    <main className="auth-wrap">
      <h1>Sign in</h1>
      <p className="auth-muted">Use your account to continue.</p>

      <div className="auth-card">
        {notice && !formError && <div className="auth-banner info" role="status">{notice}</div>}
        {formError && <div className="auth-banner error" role="alert">{formError}</div>}

        <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input
              id="email" ref={emailRef} type="email" autoComplete="email" inputMode="email"
              autoCapitalize="off" spellCheck={false} autoFocus
              value={values.email} disabled={submitting}
              onChange={(e) => setField("email", e.target.value)}
              onBlur={() => blurField("email")}
              aria-invalid={!!errors.email} aria-describedby="email-error"
            />
            <div id="email-error" className="auth-error">{errors.email}</div>
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-control">
              <input
                id="password" ref={passwordRef} className="has-toggle"
                type={showPassword ? "text" : "password"} autoComplete="current-password"
                value={values.password} disabled={submitting}
                onChange={(e) => setField("password", e.target.value)}
                onBlur={() => blurField("password")}
                aria-invalid={!!errors.password} aria-describedby="password-error"
              />
              <button
                type="button" className="auth-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword} aria-controls="password"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <div id="password-error" className="auth-error">{errors.password}</div>
          </div>

          <button className="auth-btn" type="submit" disabled={submitting}>
            {submitting && <span className="auth-spin" aria-hidden="true" />}
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="auth-hint">
          Demo account: <code>demo@example.com</code> / <code>Password123</code>
          <br />
          Try <code>offline@example.com</code> for a network error or <code>locked@example.com</code> for a locked account.
        </p>
      </div>
    </main>
  );
}
