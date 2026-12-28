import React, { useState } from "react";
import "../styles/utilities.css";
import "../styles/LoginPage.css";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // TODO: Add API call here on submit
    // Example:
    // const response = await fetch('/api/auth/login', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData),
    // });
    console.log("Login payload ready for API:", formData);
  };

  return (
    <div className="login-wrapper">
      {/* Left Brand & Illustration Section */}
      {/* Left Brand & Feature Section (No Images or Mockups) */}
      <div className="login-left-panel flex-col flex-center">
        <div className="bg-geo-overlay" />

        <div className="left-content flex-col">
          {/* Pure CSS Brand Mark + Name */}
          <div className="flex items-center gap-md">
            <div className="brand-mark flex-center">C</div>
            <div>
              <h1 className="brand-title text-white font-bold">CoreHR</h1>
              <p className="brand-subtitle">Enterprise HRIS Portal</p>
            </div>
          </div>

          {/* Headline */}
          <h2 className="hero-heading font-bold">
            Your unified workforce portal
          </h2>
          <p className="hero-desc">
            Manage onboarding, attendance, leave approvals, and expense claims
            securely from one role-based dashboard.
          </p>

          {/* Feature List */}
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
          {/* <span className="portal-pill">Enterprise Portal • RBAC Secured</span> */}

          <h2 className="text-2xl font-bold text-dark">Sign in to CoreHR</h2>
          <p className="text-sm text-muted mt-1 mb-6">
            Enter your credentials to access your portal.
          </p>

          <form onSubmit={handleSubmit} className="flex-col gap-md">
            {/* Work Email */}
            <div className="flex-col gap-xs">
              <label
                htmlFor="email"
                className="text-sm font-medium text-dark"
              >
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

            {/* Password */}
            <div className="flex-col gap-xs">
              <div className="flex-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-dark"
                >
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

            {/* Remember Me */}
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

            {/* Submit Button */}
            <button
              type="submit"
              className="submit-btn w-full flex-center gap-sm cursor-pointer transition-all mt-2"
            >
              <span>Sign In</span>
              <span>→</span>
            </button>
          </form>

          {/* Footer Links */}
          <div className="card-footer flex-center gap-sm">
            <span>Secure RBAC Access</span>
            <span>•</span>
            <a href="#support" className="no-underline transition-all">
              Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;