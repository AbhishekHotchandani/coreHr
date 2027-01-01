import { useEffect, useRef } from "react";
import "../styles/LandingPage.css";

const features = [
  {
    title: "Leave management",
    description:
      "Structured approvals, leave policies and conflict detection.",
  },
  {
    title: "Employee lifecycle",
    description:
      "Seamless onboarding and offboarding with trackable checklists.",
  },
  {
    title: "Reimbursements",
    description:
      "Expense submission, receipt handling and payment records.",
  },
  {
    title: "Employee management",
    description:
      "Centralized employee information and reporting relationships.",
  },
  {
    title: "Role-based access",
    description:
      "Secure and controlled access for employees, managers and HR.",
  },
  {
    title: "Audit trails",
    description:
      "Maintain transparency and accountability across HR operations.",
  },
];

const roles = [
  {
    label: "EMPLOYEE",
    title: "Your personal workspace.",
    description:
      "Manage your profile, apply for leaves, submit expenses and track your HR requests.",
  },
  {
    label: "MANAGER",
    title: "Lead with clarity.",
    description:
      "Review requests, approve claims and manage your direct reports.",
  },
  {
    label: "HR ADMIN",
    title: "See the bigger picture.",
    description:
      "Oversee employee lifecycles, organizational operations, approvals and audit records.",
  },
];

const teamLeads = [
  {
    initials: "RM",
    name: "Rahul Mehta",
    designation: "Backend Lead",
  },
  {
    initials: "SK",
    name: "Sneha Kapoor",
    designation: "Frontend Lead",
  },
  {
    initials: "VD",
    name: "Vikram Desai",
    designation: "QA Lead",
  },
];

export default function LandingPage({ onExplore }) {
  const pageRef = useRef(null);

  // Scroll-triggered animations

  useEffect(() => {
    const page = pageRef.current;

    if (!page || !("IntersectionObserver" in window)) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    page.classList.add("core-observe");

    // Observer for normal section animations

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("core-visible");

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
      }
    );

    // Separate observer for graph animation

    const graphObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("core-visible");

            graphObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.45,
      }
    );

    // Assign elements to their respective observers

    page
      .querySelectorAll(".core-reveal")
      .forEach((element) => {
        if (element.classList.contains("core-chart")) {
          graphObserver.observe(element);
        } else {
          observer.observe(element);
        }
      });

    // Cleanup

    return () => {
      observer.disconnect();
      graphObserver.disconnect();

      page.classList.remove("core-observe");
    };
  }, []);

  return (
    <div className="core-landing" ref={pageRef}>

      {/* ==========================
          Navbar
      ========================== */}

      <header className="core-navbar">
        <a href="#home" className="core-brand">
          CoreHR<span>.</span>
        </a>

        <nav
          className="core-nav-links"
          aria-label="Main navigation"
        >
          <a href="#features">
            Features
          </a>

          <a href="#organization">
            Organization
          </a>

          <a href="#platform">
            Platform
          </a>

          <button
            type="button"
            className="core-login-btn"
            onClick={onExplore}
          >
            Sign In <span>↗</span>
          </button>
        </nav>
      </header>

      <main>

        {/* ==========================
            Hero Section
        ========================== */}

        <section
          className="core-hero"
          id="home"
        >
          <div className="core-container">

            <p className="core-eyebrow">
              Enterprise People Management
            </p>

            <h1
              className="core-headline"
              aria-label="The workplace, connected."
            >
              The workplace,

              <span
                className="core-rotating-text"
                aria-hidden="true"
              >
                <span>connected.</span>

                <span>organized.</span>

                <span>simplified.</span>
              </span>
            </h1>

            <p className="core-hero-description">
              Manage your people, simplify complex workflows
              and bring structure to everyday HR operations.
            </p>

            <div className="core-hero-actions">

              <button
                type="button"
                className="core-primary-btn"
                onClick={onExplore}
              >
                Explore CoreHR

                <span className="core-arrow">
                  ↗
                </span>
              </button>

              <a
                href="#features"
                className="core-secondary-link"
              >
                Discover features ↓
              </a>

            </div>
          </div>
        </section>

        {/* ==========================
            Approval Workflow
        ========================== */}

        <section className="core-workflow-section">
          <div className="core-container">

            <div className="core-workflow core-reveal">

              <div className="core-workflow-person">

                <div className="core-avatar">
                  AS
                </div>

                <strong>Employee</strong>

                <small>Submit request</small>

              </div>

              <div
                className="core-flow-line"
                aria-hidden="true"
              />

              <div className="core-workflow-person">

                <div className="core-avatar">
                  PV
                </div>

                <strong>Manager</strong>

                <small>Review request</small>

              </div>

              <div
                className="core-flow-line core-flow-delay"
                aria-hidden="true"
              />

              <div className="core-workflow-person">

                <div className="core-avatar">
                  HR
                </div>

                <strong>HR Admin</strong>

                <small>Final approval</small>

              </div>

            </div>
          </div>
        </section>

        {/* ==========================
            Application Features
        ========================== */}

        <section
          className="core-features-section"
          id="features"
        >
          <div className="core-container">

            <h2 className="core-section-heading core-reveal">
              Everything works <em>together.</em>
            </h2>

            <div className="core-feature-list">

              {features.map((feature, index) => (
                <article
                  key={feature.title}
                  className="core-feature-row core-reveal"
                  style={{
                    "--reveal-delay": `${index * 0.05}s`,
                  }}
                >
                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>
                </article>
              ))}

            </div>
          </div>
        </section>

        {/* ==========================
            Animated Analytics Graph
        ========================== */}

        <section className="core-insights-section">

          <div className="core-container core-insights-layout">

            <div className="core-insights-content core-reveal">

              <h2 className="core-section-heading">
                Clarity in <em>every process.</em>
              </h2>

              <p>
                Keep employee requests and approval
                workflows organized across your organization.
              </p>

            </div>

            <figure className="core-chart core-reveal">

              <svg
                viewBox="0 0 500 210"
                role="img"
                aria-label="Illustrative request activity trend"
              >

                {/* Horizontal grid lines */}

                <g className="core-chart-grid">

                  <line
                    x1="0"
                    y1="30"
                    x2="500"
                    y2="30"
                  />

                  <line
                    x1="0"
                    y1="75"
                    x2="500"
                    y2="75"
                  />

                  <line
                    x1="0"
                    y1="120"
                    x2="500"
                    y2="120"
                  />

                  <line
                    x1="0"
                    y1="165"
                    x2="500"
                    y2="165"
                  />

                </g>

                {/* Graph area background */}

                <path
                  className="core-chart-area"
                  d="
                    M0 180
                    C35 180 45 120 80 130
                    S140 165 175 115
                    S230 80 260 95
                    S320 110 350 60
                    S410 85 440 35
                    S480 40 500 15
                    L500 210
                    L0 210
                    Z
                  "
                />

                {/* Primary Blue Line */}

                <path
                  className="core-chart-line core-chart-primary"
                  pathLength="1"
                  d="
                    M0 180
                    C35 180 45 120 80 130
                    S140 165 175 115
                    S230 80 260 95
                    S320 110 350 60
                    S410 85 440 35
                    S480 40 500 15
                  "
                />

                {/* Secondary Bronze Line */}

                <path
                  className="core-chart-line core-chart-secondary"
                  pathLength="1"
                  d="
                    M0 195
                    C30 190 55 165 80 170
                    S140 140 175 150
                    S230 110 260 125
                    S320 100 350 105
                    S410 70 440 80
                    S480 55 500 45
                  "
                />

              </svg>

              <figcaption className="core-chart-caption">

                <span>Request activity</span>

                <span>Illustrative preview</span>

              </figcaption>

            </figure>

          </div>
        </section>

        {/* ==========================
            Organizational Hierarchy
        ========================== */}

        <section
          className="core-organization-section"
          id="organization"
        >

          <div className="core-container core-organization-layout">

            <div className="core-organization-content core-reveal">

              <h2 className="core-section-heading">
                People, <em>connected.</em>
              </h2>

              <p>
                Understand how teams work together through
                clear organizational reporting relationships.
              </p>

              <p>
                Visualize managers, departments and direct
                reports within a unified workforce structure.
              </p>

            </div>

            <div className="core-org-tree core-reveal">

              {/* Engineering Manager */}

              <div className="core-org-manager">

                <div className="core-org-avatar">
                  PV
                </div>

                <strong>Priya Verma</strong>

                <small>Engineering Manager</small>

              </div>

              {/* Animated Connecting Lines */}

              <svg
                className="core-org-connections"
                viewBox="0 0 300 55"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  pathLength="1"
                  d="
                    M150 0
                    V27
                    H50
                    V55

                    M150 27
                    H250
                    V55

                    M150 27
                    V55
                  "
                />
              </svg>

              {/* Team Leads */}

              <div className="core-org-children">

                {teamLeads.map((member, index) => (
                  <div
                    key={member.name}
                    className="core-org-person"
                    style={{
                      "--person-delay": `${index * 0.2}s`,
                    }}
                  >
                    <div className="core-org-avatar">
                      {member.initials}
                    </div>

                    <strong>
                      {member.name}
                    </strong>

                    <small>
                      {member.designation}
                    </small>

                  </div>
                ))}

              </div>

              <p className="core-org-caption">
                Sample reporting hierarchy
              </p>

            </div>

          </div>

        </section>

        {/* ==========================
            Role-Based Platform
        ========================== */}

        <section
          className="core-roles-section"
          id="platform"
        >
          <div className="core-container">

            <h2 className="core-section-heading core-reveal">
              One platform.
              <br />
              <em>Different perspectives.</em>
            </h2>

            <div className="core-role-list">

              {roles.map((role, index) => (
                <article
                  key={role.label}
                  className="core-role-row core-reveal"
                  style={{
                    "--reveal-delay": `${index * 0.1}s`,
                  }}
                >
                  <div>

                    <span className="core-role-label">
                      {role.label}
                    </span>

                    <h3>{role.title}</h3>

                  </div>

                  <p>{role.description}</p>

                </article>
              ))}

            </div>

          </div>
        </section>

        {/* ==========================
            Final CTA
        ========================== */}

        <section className="core-final-section">

          <div className="core-container core-reveal">

            <h2>
              Your workplace
              <br />
              <em>awaits.</em>
            </h2>

            <p>
              Everything connected.
              Everything in its place.
            </p>

            <button
              type="button"
              className="core-final-btn"
              onClick={onExplore}
            >
              Explore CoreHR

              <span className="core-arrow">
                ↗
              </span>
            </button>

          </div>

        </section>

      </main>

      {/* ==========================
          Footer
      ========================== */}

      <footer className="core-footer">

        <div className="core-container core-footer-content">

          <span>
            © {new Date().getFullYear()} CoreHR
          </span>

          <span>
            Enterprise HRIS Portal
          </span>

          <a href="#home">
            Back to top ↑
          </a>

        </div>

      </footer>

    </div>
  );
}