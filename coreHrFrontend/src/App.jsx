import { useCallback, useEffect, useState } from "react";
import "./styles/utilities.css";
import LoginPage from "./components/LoginPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import HrDashboard from "./components/HrDashboard";

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [employeeData, setEmployeeData] = useState(null);
  const [managerData, setManagerData] = useState(null);
  const [hrData, setHrData] = useState(null);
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

  const loadHrDashboard = useCallback(async (scope = "direct") => {
    // Uncomment once your backend endpoint is live:
    // setLoading(true);
    // setError("");
    // try {
    //   const res = await fetch(`/api/v1/hr/dashboard?scope=${encodeURIComponent(scope)}`, {
    //     credentials: "include",
    //   });
    //   if (!res.ok) throw new Error(`Request failed (${res.status})`);
    //   setHrData(await res.json());
    // } catch (err) {
    //   setError(err.message || "Failed to load HR dashboard.");
    // } finally {
    //   setLoading(false);
    // }
  }, []);

  useEffect(() => {
    if (pathname === "/hr") {
      loadHrDashboard("direct");
    } else if (pathname === "/manager") {
      loadManagerDashboard();
    } else if (pathname !== "/login") {
      loadEmployeeDashboard();
    }
  }, [pathname, loadEmployeeDashboard, loadManagerDashboard, loadHrDashboard]);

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
    // const role = String(user.role || "").toUpperCase();
    // if (role === "HR" || role === "HR_ADMIN") return navigate("/hr");
    // if (role === "MANAGER") return navigate("/manager");
    // return navigate("/");
    console.log("Login payload ready for API:", {
      ...formData,
      password: "[REDACTED]",
    });
    navigate("/");
  };

  const handleCreateEmployeeAccount = async (payload) => {
    // TODO: Connect HR create-employee endpoint:
    // const res = await fetch("/api/v1/employees", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   credentials: "include",
    //   body: JSON.stringify(payload),
    // });
    // if (!res.ok) throw new Error("Unable to create employee.");
    // return res.json();
    console.log("Employee creation payload ready for API:", {
      ...payload,
      password: "[REDACTED]",
    });
    return payload;
  };

  const handleLogout = async () => {
    // TODO: Uncomment when auth logout API is ready:
    // await fetch("/api/v1/auth/logout", { method: "POST", credentials: "include" });
    setEmployeeData(null);
    setManagerData(null);
    setHrData(null);
    setLoading(false);
    setError("");
    navigate("/login");
  };

  if (pathname === "/login") {
    return <LoginPage onLogin={handleLogin} error={error} />;
  }

  if (pathname === "/hr") {
    return (
      <HrDashboard
        data={hrData}
        loading={loading}
        error={error}
        onRetry={() => loadHrDashboard("direct")}
        onLogout={handleLogout}
        onScopeChange={(scope) => loadHrDashboard(scope)}
        onCreateEmployeeAccount={handleCreateEmployeeAccount}
        // Optional FastAPI callbacks:
        // onReviewApproval={async (payload) => ...}
        // onToggleOnboardingTask={async (taskId, status) => ...}
        // onAddOnboardingTask={async (task) => ...}
        // onFinalizeOffboarding={async (id) => ...}
        // onRejectOffboarding={async (id) => ...}
        // onDownloadPayslip={(slip) => ...}
      />
    );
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