import { useCallback, useEffect, useState } from "react";
import "./styles/utilities.css";
import LoginPage from "./components/LoginPage";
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
    if (pathname !== "/login") {
      loadDashboard();
    }
  }, [pathname, loadDashboard]);

  const handleLogin = async (formData) => {
    // TODO: Replace with your real auth call once backend is ready:
    // const res = await fetch("/api/auth/login", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(formData),
    // });
    // if (!res.ok) throw new Error("Invalid email or password.");
    console.log("Login payload ready for API:", formData);
    navigate("/");
  };

  const handleLogout = async () => {
    // TODO: Uncomment when auth logout API is ready:
    // await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
    navigate("/login");
  };

  if (pathname === "/login") {
    return <LoginPage onLogin={handleLogin} />;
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
