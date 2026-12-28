import { useState } from "react";
import "../styles/utilities.css";
import "../styles/LoginPage.css";

const API_URL = "http://localhost:8080";

const LoginPage = ({ onLogin, onNavigateToSignUp }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      credentials: "include", // session cookie ke liye zaroori
      body: new URLSearchParams({
        username: formData.email.trim(),
        password: formData.password,
      }),
    });

    if (!response.ok) {
      setError(
        response.status === 401
          ? "Invalid email or password"
          : "Something went wrong. Please try again."
      );
      return;
    }

    const data = await response.json(); // { roles: ["HR"] }
    if (typeof onLogin === "function") {
      onLogin(data);
    }
  } catch {
    setError("Cannot connect to server");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="login-wrapper">
      {/* Left Brand & Feature Section */}
      <div className="login-left-panel flex-col flex-center">
        <div className="bg-geo-overlay" />

        <div className="left-content flex-col">
          <div className="flex items-center gap-md">
            <div className="brand-mark flex-center">C</div>
            <div>
              <h1 className="brand-title text-white font-bold">CoreHR</h1>
              <p className="brand-subtitle">Enterprise HRIS Portal</p>
            </div>
          </div>

          <h2 className="hero-heading font-bold">
            Your unified workforce portal
          </h2>
          <p className="hero-desc">
            Manage onboarding, leave approvals, expense claims, and payslips
            securely from one role-based dashboard.
          </p>

          <div className="feature-list flex-col gap-sm">
            <div className="feature-item flex items-center gap-md">
              <span className="feature-dot dot-sage" />
              <div>
                <p className="feature-title">Onboarding Tracker</p>
                <p className="feature-sub">Streamlined new-hire checklists and documents</p>
              </div>
            </div>

            <div className="feature-item flex items-center gap-md">
              <span className="feature-dot dot-sage" />
              <div>
                <p className="feature-title">Leaves & Approvals</p>
                <p className="feature-sub">Real-time balance tracking and manager sign-offs</p>
              </div>
            </div>

            <div className="feature-item flex items-center gap-md">
              <span className="feature-dot dot-amber" />
              <div>
                <p className="feature-title">Expense Claims</p>
                <p className="feature-sub">Fast reimbursements with role-based verification</p>
              </div>
            </div>
          </div>

          <p className="left-footer-tagline">
            © {new Date().getFullYear()} CoreHR • Enterprise Security
          </p>
        </div>
      </div>

      {/* Right Login Form Section */}
      <div className="login-right-panel flex-center">
        <div className="login-card">
          <h2 className="text-2xl font-bold text-dark">Sign in to CoreHR</h2>
          <p className="text-sm text-muted mt-1 mb-6">
            Enter your credentials to access your portal.
          </p>

          <form onSubmit={handleSubmit} className="flex-col gap-md">
            <div className="flex-col gap-xs">
              <label htmlFor="email" className="text-sm font-medium text-dark">
                Work Email
              </label>
              <div className="input-group">
                <span className="input-icon">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="email"
                  type="email"
                  name="email"
                  className="form-input transition-all"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="flex-col gap-xs">
              <div className="flex-between">
                <label htmlFor="password" className="text-sm font-medium text-dark">
                  Password
                </label>
                <a
                  href="#forgot-password"
                  className="forgot-link no-underline transition-all"
                >
                  Forgot password?
                </a>
              </div>
              <div className="input-group">
                <span className="input-icon">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="password"
                  type="password"
                  name="password"
                  className="form-input transition-all"
                  placeholder="••••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label className="flex items-center gap-sm cursor-pointer mt-1">
              <input
                type="checkbox"
                name="rememberMe"
                className="custom-checkbox"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <span className="text-sm text-dark">Keep me signed in</span>
            </label>
            {error && <p className="text-sm" style={{ color: "#dc2626" }}>{error}</p>}
            <button
  type="submit"
  disabled={loading}
  className="submit-btn w-full flex-center gap-sm cursor-pointer transition-all mt-2"
>
  <span>{loading ? "Signing in..." : "Sign In"}</span>
  <span>→</span>
</button>
          </form>

          <div className="card-footer flex-center gap-sm">
            <span>First-time user?</span>
            <a
              href="/signup"
              className="no-underline transition-all font-semibold"
              onClick={(e) => {
                if (typeof onNavigateToSignUp === "function") {
                  e.preventDefault();
                  onNavigateToSignUp();
                }
              }}
            >
              Create account
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
