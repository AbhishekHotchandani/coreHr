import { useState } from "react";
import "../styles/LoginPage.css";

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const FEATURES = [
  {
    title: "Onboarding Tracker",
    desc: "Streamlined new-hire checklists and documents",
    dotClass: "is-sage",
  },
  {
    title: "Leaves & Approvals",
    desc: "Real-time balance tracking and manager sign-offs",
    dotClass: "is-slate",
  },
  {
    title: "Expense Claims",
    desc: "Fast reimbursements with role-based verification",
    dotClass: "is-amber",
  },
];

const LoginPage = ({
  onSubmit,
  onForgotPassword,
  loading = false,
  error = "",
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!email.trim() || !password) {
      setFormError("Enter both your work email and password.");
      return;
    }
    if (typeof onSubmit === "function") {
      await onSubmit({
        email: email.trim(),
        password,
        keepSignedIn,
      });
    }
  };

  return (
    <div className="login-shell">
      {/* ---------- Left Midnight-Navy Panel ---------- */}
      <section className="login-left" aria-label="CoreHR overview">
        <div className="login-brand">
          <div className="login-brand-badge" aria-hidden="true">
            C
          </div>
          <div className="login-brand-text">
            <span className="login-brand-name">CoreHR</span>
            <span className="login-brand-sub">Enterprise HRIS Portal</span>
          </div>
        </div>

        <div className="login-hero">
          <h2 className="login-hero-title">
            Your unified workforce
            <br />
            portal
          </h2>
          <p className="login-hero-subtitle">
            Manage onboarding, attendance, leave approvals, and expense claims
            securely from one role-based dashboard.
          </p>

          <div className="login-feature-list">
            {FEATURES.map((item) => (
              <div className="login-feature-card" key={item.title}>
                <span
                  className={`login-feature-dot ${item.dotClass}`}
                  aria-hidden="true"
                />
                <div className="login-feature-copy">
                  <div className="login-feature-title">{item.title}</div>
                  <div className="login-feature-desc">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="login-left-footer">
          ©️ 2026 CoreHR • Enterprise Security
        </div>
      </section>

      {/* ---------- Right Sign-In Panel ---------- */}
      <main className="login-right">
        <div className="login-card">
          <div className="login-card-header">
            <h1 className="login-card-title">Sign in to CoreHR</h1>
            <p className="login-card-subtitle">
              Enter your credentials to access your portal.
            </p>
          </div>

          {(formError || error) && (
            <div className="login-error" role="alert">
              {formError || error}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label className="login-label" htmlFor="login-email">
                Work Email
              </label>
              <div className="login-input-wrap">
                <span className="login-input-icon" aria-hidden="true">
                  <MailIcon />
                </span>
                <input
                  id="login-email"
                  type="email"
                  className="login-input"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <div className="login-label-row">
                <label className="login-label" htmlFor="login-password">
                  Password
                </label>
                <button
                  type="button"
                  className="login-forgot-btn"
                  onClick={() => onForgotPassword?.()}
                >
                  Forgot password?
                </button>
              </div>
              <div className="login-input-wrap">
                <span className="login-input-icon" aria-hidden="true">
                  <LockIcon />
                </span>
                <input
                  id="login-password"
                  type="password"
                  className="login-input"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <label className="login-checkbox-row" htmlFor="login-keep">
              <input
                id="login-keep"
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
              />
              <span>Keep me signed in</span>
            </label>

            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <div className="login-card-footer">
            Secure RBAC Access • Support
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;