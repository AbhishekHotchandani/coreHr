import { useState } from "react";
import "../styles/utilities.css";
import "../styles/SignUpPage.css";

const API_URL = "http://localhost:8080";

const DEFAULT_DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "Human Resources",
  "Finance",
  "Operations",
  "Sales",
  "Marketing",
];

const INITIAL_FORM_DATA = {
  full_name: "",
  dob: "",
  email: "",
  phone: "",
  address: "",
  department: "",
  designation: "",
  joining_date: "",
  password: "",
  confirmPassword: "",
  acceptedTerms: false,
};

const parseLocalDate = (isoDate) => {
  if (!isoDate) return null;
  const parts = String(isoDate).split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const toLocalIsoDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getAgeYears = (dobIso) => {
  const dob = parseLocalDate(dobIso);
  if (!dob) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
};

/* ---------- Inline Icons ---------- */
const Icons = {
  User: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  ),
  Mail: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  Phone: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  ),
  Lock: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Eye: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  EyeOff: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a21.8 21.8 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
};

const SignUpPage = ({
  departments = DEFAULT_DEPARTMENTS,
  embedded = false,
  onSignUp,
  onCancel,
  onNavigateToLogin,
}) => {
  const handleBack = onCancel || onNavigateToLogin;
  const todayIso = toLocalIsoDate();

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEmployee, setSubmittedEmployee] = useState(null);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (formError) setFormError("");
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_DATA);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFieldErrors({});
    setFormError("");
    setSubmittedEmployee(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = () => {
    const errors = {};
    const trimmedName = formData.full_name.trim();
    const trimmedEmail = formData.email.trim();
    const phoneDigits = formData.phone.replace(/[^\d]/g, "");
    const trimmedAddress = formData.address.trim();
    const trimmedDesignation = formData.designation.trim();

    if (trimmedName.length < 2) {
      errors.full_name = "Enter the employee's full name.";
    }

    if (!formData.dob) {
      errors.dob = "Select date of birth.";
    } else {
      const dobDate = parseLocalDate(formData.dob);
      const today = parseLocalDate(todayIso);
      const age = getAgeYears(formData.dob);
      if (!dobDate || dobDate > today) {
        errors.dob = "Date of birth cannot be in the future.";
      } else if (age !== null && age < 18) {
        errors.dob = "Employee must be at least 18 years old.";
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Enter a valid work email address.";
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.phone = "Enter a valid contact number (10–15 digits).";
    }

    if (trimmedAddress && trimmedAddress.length < 8) {
      errors.address = "Enter the complete residential address.";
    }

    if (!formData.department) {
      errors.department = "Select a department.";
    }

    if (trimmedDesignation.length < 2) {
      errors.designation = "Enter designation / job title.";
    }

    if (!formData.joining_date) {
      errors.joining_date = "Select joining date.";
    }

    if (formData.password.length < 8) {
      errors.password = "Temporary password must be at least 8 characters.";
    }

    if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (!formData.acceptedTerms) {
      errors.acceptedTerms = "Confirm that the employee details are verified.";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError("Please fix the highlighted fields before continuing.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const payload = {
      full_name: formData.full_name.trim(),
      dob: formData.dob,
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      department: formData.department,
      designation: formData.designation.trim(),
      joining_date: formData.joining_date,
      password: formData.password,
    };

    try {
      setIsSubmitting(true);

      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: payload.full_name,
          email: payload.email,
          password: payload.password,
          dob: payload.dob,
          contact: payload.phone,
          address: payload.address,
          deptName: payload.department,
          designation: payload.designation,
          joiningDate: payload.joining_date,
        }),
      });

      if (response.status === 401) throw new Error("Please log in again.");
      if (response.status === 403) throw new Error("Only HR or Admin can create accounts.");

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || "Could not add employee. Please try again.");
      }

      if (typeof onSignUp === "function") {
        onSignUp(payload);
      }

      setSubmittedEmployee({
        name: payload.full_name,
        email: payload.email,
        department: payload.department,
      });
    } catch (err) {
      setFormError(err.message || "Could not add employee. Please try again.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formCard = (
    <div className={`signup-card ${embedded ? "signup-card--embedded" : ""}`}>
      {submittedEmployee ? (
        <div className="signup-success-state">
          <div className="signup-success-icon flex-center">
            <Icons.CheckCircle />
          </div>
          <h2 className="text-2xl font-bold text-dark">Employee added</h2>
          <p className="text-sm text-secondary">
            <strong>{submittedEmployee.name}</strong> ({submittedEmployee.email}) has been
            registered in <strong>{submittedEmployee.department}</strong> and is ready for
            onboarding checklist assignment.
          </p>
          <div className="signup-success-actions">
            <button
              type="button"
              className="btn btn-navy signup-submit-btn"
              onClick={handleReset}
            >
              + Add Another Employee
            </button>
            {typeof handleBack === "function" && (
              <button
                type="button"
                className="btn btn-outline signup-submit-btn"
                onClick={handleBack}
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="signup-header">
            <span className="signup-pill">HR Onboarding</span>
            <h1 className="text-2xl font-bold text-dark">Add new employee</h1>
            <p className="text-sm text-muted mt-1">
              Enter personal details, employment information, and initial login credentials.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="signup-form"
            autoComplete="off"
            noValidate
          >
            {formError && (
              <div className="form-error" role="alert">
                {formError}
              </div>
            )}

            {/* Section 1: Personal Details */}
            <fieldset className="signup-section">
              <legend className="signup-section-title">
                <span className="signup-section-index">1</span>
                Personal Details
              </legend>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="su-full-name">
                    Full Name <span className="signup-req">*</span>
                  </label>
                  <div className="signup-input-group">
                    <span className="signup-input-icon" aria-hidden="true">
                      <Icons.User />
                    </span>
                    <input
                      id="su-full-name"
                      name="full_name"
                      type="text"
                      autoComplete="off"
                      className={`form-input ${fieldErrors.full_name ? "is-invalid" : ""}`}
                      placeholder="e.g., Aarav Sharma"
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {fieldErrors.full_name && (
                    <span className="signup-field-error">{fieldErrors.full_name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="su-dob">
                    Date of Birth <span className="signup-req">*</span>
                  </label>
                  <input
                    id="su-dob"
                    name="dob"
                    type="date"
                    max={todayIso}
                    className={`form-input ${fieldErrors.dob ? "is-invalid" : ""}`}
                    value={formData.dob}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.dob && (
                    <span className="signup-field-error">{fieldErrors.dob}</span>
                  )}
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="su-email">
                    Work Email <span className="signup-req">*</span>
                  </label>
                  <div className="signup-input-group">
                    <span className="signup-input-icon" aria-hidden="true">
                      <Icons.Mail />
                    </span>
                    <input
                      id="su-email"
                      name="email"
                      type="email"
                      autoComplete="off"
                      className={`form-input ${fieldErrors.email ? "is-invalid" : ""}`}
                      placeholder="name@company.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {fieldErrors.email && (
                    <span className="signup-field-error">{fieldErrors.email}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="su-phone">
                    Contact Number <span className="signup-req">*</span>
                  </label>
                  <div className="signup-input-group">
                    <span className="signup-input-icon" aria-hidden="true">
                      <Icons.Phone />
                    </span>
                    <input
                      id="su-phone"
                      name="phone"
                      type="tel"
                      autoComplete="off"
                      className={`form-input ${fieldErrors.phone ? "is-invalid" : ""}`}
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {fieldErrors.phone && (
                    <span className="signup-field-error">{fieldErrors.phone}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="su-address">
                  Address <span className="text-xs text-muted">(optional — not yet stored in DB)</span>
                </label>
                <textarea
                  id="su-address"
                  name="address"
                  autoComplete="off"
                  className={`form-textarea signup-textarea ${
                    fieldErrors.address ? "is-invalid" : ""
                  }`}
                  placeholder="Flat / House No., Street, Area, City, State, PIN Code"
                  value={formData.address}
                  onChange={handleChange}
                />
                {fieldErrors.address && (
                  <span className="signup-field-error">{fieldErrors.address}</span>
                )}
              </div>
            </fieldset>

            {/* Section 2: Employee Details */}
            <fieldset className="signup-section">
              <legend className="signup-section-title">
                <span className="signup-section-index">2</span>
                Employee Details
              </legend>

              <div className="signup-row-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="su-department">
                    Department <span className="signup-req">*</span>
                  </label>
                  <select
                    id="su-department"
                    name="department"
                    className={`form-select ${fieldErrors.department ? "is-invalid" : ""}`}
                    value={formData.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.department && (
                    <span className="signup-field-error">{fieldErrors.department}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="su-designation">
                    Designation <span className="signup-req">*</span>
                  </label>
                  <input
                    id="su-designation"
                    name="designation"
                    type="text"
                    autoComplete="off"
                    className={`form-input ${fieldErrors.designation ? "is-invalid" : ""}`}
                    placeholder="e.g., Software Engineer"
                    value={formData.designation}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.designation && (
                    <span className="signup-field-error">{fieldErrors.designation}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="su-joining-date">
                    Joining Date <span className="signup-req">*</span>
                  </label>
                  <input
                    id="su-joining-date"
                    name="joining_date"
                    type="date"
                    className={`form-input ${fieldErrors.joining_date ? "is-invalid" : ""}`}
                    value={formData.joining_date}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.joining_date && (
                    <span className="signup-field-error">{fieldErrors.joining_date}</span>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Section 3: Initial Login Credentials */}
            <fieldset className="signup-section">
              <legend className="signup-section-title">
                <span className="signup-section-index">3</span>
                Temporary Account Password
              </legend>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="su-password">
                    Temporary Password <span className="signup-req">*</span>
                  </label>
                  <div className="signup-input-group has-toggle">
                    <span className="signup-input-icon" aria-hidden="true">
                      <Icons.Lock />
                    </span>
                    <input
                      id="su-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className={`form-input ${fieldErrors.password ? "is-invalid" : ""}`}
                      placeholder="Minimum 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="signup-eye-btn"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <Icons.EyeOff /> : <Icons.Eye />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <span className="signup-field-error">{fieldErrors.password}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="su-confirm-password">
                    Confirm Password <span className="signup-req">*</span>
                  </label>
                  <div className="signup-input-group has-toggle">
                    <span className="signup-input-icon" aria-hidden="true">
                      <Icons.Lock />
                    </span>
                    <input
                      id="su-confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className={`form-input ${
                        fieldErrors.confirmPassword ? "is-invalid" : ""
                      }`}
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="signup-eye-btn"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      aria-pressed={showConfirmPassword}
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? <Icons.EyeOff /> : <Icons.Eye />}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && (
                    <span className="signup-field-error">
                      {fieldErrors.confirmPassword}
                    </span>
                  )}
                </div>
              </div>
            </fieldset>

            <div className="flex-col gap-xs">
              <label className="checkbox-row" htmlFor="su-terms">
                <input
                  id="su-terms"
                  name="acceptedTerms"
                  type="checkbox"
                  checked={formData.acceptedTerms}
                  onChange={handleChange}
                />
                <span>
                  I confirm the employee personal and job details above have been verified.
                </span>
              </label>
              {fieldErrors.acceptedTerms && (
                <span className="signup-field-error">{fieldErrors.acceptedTerms}</span>
              )}
            </div>

            <div className="signup-actions">
              {typeof handleBack === "function" && (
                <button
                  type="button"
                  className="btn btn-outline signup-submit-btn"
                  disabled={isSubmitting}
                  onClick={handleBack}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="btn btn-navy signup-submit-btn signup-actions-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Employee..." : "Create Employee Account →"}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );

  if (embedded) {
    return <div className="signup-embedded">{formCard}</div>;
  }

  return <main className="signup-page">{formCard}</main>;
};

export default SignUpPage;