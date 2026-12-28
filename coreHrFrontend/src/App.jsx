import { useCallback, useEffect, useState } from "react";
import "./styles/utilities.css";
import LoginPage from "./components/LoginPage";
import SignUpPage from "./components/SignUpPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
      setPathname(nextPath);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    // Uncomment once your backend endpoint is live:
    // setLoading(true);
    // setError("");
    // try {
    //   const res = await fetch("/api/employee/dashboard");
    //   if (!res.ok) throw new Error(`Request failed (${res.status})`);
    //   setData(await res.json());
    // } catch (err) {
    //   setError(err.message || "Failed to load dashboard.");
    // } finally {
    //   setLoading(false);
    // }
  }, []);

  useEffect(() => {
    if (pathname !== "/login" && pathname !== "/signup") {
      loadDashboard();
    }
  }, [pathname, loadDashboard]);

  const handleLogin = async (formData) => {
    // TODO: Replace with your real login API call once backend is ready
    console.log("Login payload ready for API:", formData);
    navigate("/");
  };

  const handleSignUp = async (payload) => {
    // TODO: Replace with your real sign-up API call once backend is ready:
    // const res = await fetch("/api/v1/auth/signup", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(payload),
    // });
    // if (!res.ok) throw new Error("Unable to complete sign-up.");
    console.log("Sign-up payload ready for API:", {
      ...payload,
      password: "[REDACTED]",
    });
  };

  const handleLogout = async () => {
    setData(null);
    navigate("/login");
  };

  if (pathname === "/signup") {
    return (
      <SignUpPage
        onSignUp={handleSignUp}
        onNavigateToLogin={() => navigate("/login")}
      />
    );
  }

  if (pathname === "/login") {
    return (
      <LoginPage
        onLogin={handleLogin}
        onNavigateToSignUp={() => navigate("/signup")}
      />
    );
  }

  return (
    <EmployeeDashboard
      data={data}
      loading={loading}
      error={error}
      onRetry={loadDashboard}
      onLogout={handleLogout}
      // Optional mutation handlers (each returns the created/updated row from the API):
      // onSubmitLeave={async (payload) => ...}
      // onSubmitExpense={async (formData) => ...}
      // onSubmitResignation={async (payload) => ...}
      // onWithdrawResignation={async (id, payload) => ...}
      // onUpdateProfile={async (payload) => ...}
      // onDownloadPayslip={(slip) => ...}
    />
  );
}

export default App;