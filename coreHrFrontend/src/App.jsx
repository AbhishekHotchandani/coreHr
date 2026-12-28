import { useCallback, useEffect, useState } from "react";
import "./styles/utilities.css";
import LoginPage from "./components/LoginPage";
import SignUpPage from "./components/SignUpPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [employeeData, setEmployeeData] = useState(null);
  const [managerData, setManagerData] = useState(null);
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

  const loadEmployeeDashboard = useCallback(async () => {
    // Uncomment once your backend endpoint is live:
    // setLoading(true);
    // setError("");
    // try {
    //   const res = await fetch("/api/v1/employee/dashboard", { credentials: "include" });
    //   if (!res.ok) throw new Error(`Request failed (${res.status})`);
    //   setEmployeeData(await res.json());
    // } catch (err) {
    //   setError(err.message || "Failed to load employee dashboard.");
    // } finally {
    //   setLoading(false);
    // }
  }, []);

  const loadManagerDashboard = useCallback(async () => {
    // Uncomment once your backend endpoint is live:
    // setLoading(true);
    // setError("");
    // try {
    //   const res = await fetch("/api/v1/manager/dashboard?scope=direct", { credentials: "include" });
    //   if (!res.ok) throw new Error(`Request failed (${res.status})`);
    //   setManagerData(await res.json());
    // } catch (err) {
    //   setError(err.message || "Failed to load manager dashboard.");
    // } finally {
    //   setLoading(false);
    // }
  }, []);

  useEffect(() => {
    if (pathname === "/manager") {
      loadManagerDashboard();
    } else if (pathname !== "/login" && pathname !== "/signup") {
      loadEmployeeDashboard();
    }
  }, [pathname, loadEmployeeDashboard, loadManagerDashboard]);

  const handleLogin = async (formData) => {
    // TODO: Replace with FastAPI login response role routing:
    // const res = await fetch("/api/v1/auth/login", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   credentials: "include",
    //   body: JSON.stringify(formData),
    // });
    // if (!res.ok) throw new Error("Invalid email or password.");
    // const user = await res.json();
    // navigate(user.role === "MANAGER" ? "/manager" : "/");
    console.log("Login payload ready for API:", { ...formData, password: "[REDACTED]" });
    navigate("/");
  };

  const handleSignUp = async (payload) => {
    // TODO: Connect HR create-employee endpoint:
    // const res = await fetch("/api/v1/employees", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   credentials: "include",
    //   body: JSON.stringify(payload),
    // });
    // if (!res.ok) throw new Error("Unable to create employee.");
    console.log("Employee creation payload ready for API:", {
      ...payload,
      password: "[REDACTED]",
    });
  };

  const handleLogout = async () => {
    // TODO: Uncomment when auth logout API is ready:
    // await fetch("/api/v1/auth/logout", { method: "POST", credentials: "include" });
    setEmployeeData(null);
    setManagerData(null);
    setLoading(false);
    setError("");
    navigate("/login");
  };

  if (pathname === "/signup") {
    return <SignUpPage onSignUp={handleSignUp} />;
  }

  if (pathname === "/login") {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (pathname === "/manager") {
    return (
      <ManagerDashboard
        data={managerData}
        loading={loading}
        error={error}
        onRetry={loadManagerDashboard}
        onLogout={handleLogout}
        // Optional FastAPI callbacks:
        // onScopeChange={(scope) => ...}
        // onReviewApproval={async (payload) => ...}
        // onSubmitLeave={async (payload) => ...}
        // onSubmitExpense={async (formData) => ...}
        // onSubmitResignation={async (payload) => ...}
        // onWithdrawResignation={async (id, payload) => ...}
        // onUpdateProfile={async (payload) => ...}
        // onDownloadPayslip={(slip) => ...}
      />
    );
  }

  return (
    <EmployeeDashboard
      data={employeeData}
      loading={loading}
      error={error}
      onRetry={loadEmployeeDashboard}
      onLogout={handleLogout}
    />
  );
}

export default App;