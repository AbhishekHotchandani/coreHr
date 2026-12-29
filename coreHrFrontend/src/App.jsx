import { useCallback, useEffect, useState } from "react";
import "./styles/utilities.css";
import LoginPage from "./components/LoginPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import HrDashboard from "./components/HrDashboard";
import { printPayslip } from "./utils/printPaySlip";

const API_URL = "http://localhost:8080";
const getLeaveCode = (name = "") => {
  const upper = String(name).trim().toUpperCase();
  if (upper.includes("CASUAL")) return "CL";
  if (upper.includes("SICK") || upper.includes("MEDICAL")) return "SL";
  if (upper.includes("EARNED") || upper.includes("PRIVILEGE") || upper.includes("ANNUAL")) return "EL";
  return upper.split(/\s+/).map((w) => w[0]).join("").slice(0, 2) || "LV";
};

const normalizeLeaveBalances = (balances) =>
  Array.isArray(balances)
    ? balances.map((lb) => {
        const name = lb.name || lb.leaveType || lb.leave_type || "";
        return {
          ...lb,
          leave_type_id: lb.leave_type_id ?? lb.leaveTypeId ?? lb.id,
          name,
          code: lb.code || getLeaveCode(name),
          allocated: Number(lb.allocated ?? 0),
          used: Number(lb.used ?? 0),
        };
      })
    : [];

const hasRole = (user, allowedRoles) => {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return roles.some((role) => allowedRoles.includes(String(role).toUpperCase()));
};

const getDefaultRouteForUser = (user) => {
  if (hasRole(user, ["HR", "ADMIN"])) return "/hr";
  if (hasRole(user, ["MANAGER"])) return "/manager";
  return "/";
};

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [employeeData, setEmployeeData] = useState(null);
  const [managerData, setManagerData] = useState(null);
  const [hrData, setHrData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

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

  const loadCurrentUser = useCallback(async () => {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      credentials: "include",
      cache: "no-store",
    });
    if (res.status === 401) {
      setCurrentUser(null);
      return null;
    }
    if (!res.ok) throw new Error(`Failed to verify session (${res.status})`);
    const profile = await res.json();
    setCurrentUser(profile);
    return profile;
  }, []);

  const loadEmployeeDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/employee/dashboard`, {
        credentials: "include",
        cache: "no-store",
      });
      if (res.status === 401) {
        setCurrentUser(null);
        setEmployeeData(null);
        navigate("/login");
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const json = await res.json();
      setEmployeeData({
        ...json,
        leaveBalances: normalizeLeaveBalances(json.leaveBalances),
      });
    } catch (err) {
      setError(err.message || "Failed to load employee dashboard.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const loadManagerDashboard = useCallback(
    async (scope = "direct") => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${API_URL}/api/manager/dashboard?scope=${encodeURIComponent(scope)}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );
        if (res.status === 401) {
          setCurrentUser(null);
          setManagerData(null);
          navigate("/login");
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const json = await res.json();
        setManagerData({
          ...json,
          leaveBalances: normalizeLeaveBalances(json.leaveBalances),
        });
      } catch (err) {
        setError(err.message || "Failed to load manager dashboard.");
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  const loadHrDashboard = useCallback(
    async (scope = "direct") => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${API_URL}/api/hr/dashboard?scope=${encodeURIComponent(scope)}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );
        if (res.status === 401) {
          setCurrentUser(null);
          setHrData(null);
          navigate("/login");
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const dashboard = await res.json();

        const [leaveRes, onboardingRes, offboardingRes] = await Promise.all([
          fetch(`${API_URL}/api/hr/leave-requests/pending`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/employees/onboarding`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/employees/offboarding`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        if (
          leaveRes.status === 401 ||
          onboardingRes.status === 401 ||
          offboardingRes.status === 401
        ) {
          setCurrentUser(null);
          setHrData(null);
          navigate("/login");
          return;
        }

        if (!leaveRes.ok) {
          throw new Error("Failed to load HR leave approvals.");
        }

        if (!onboardingRes.ok) {
          throw new Error("Failed to load onboarding tasks.");
        }

        if (!offboardingRes.ok) {
          throw new Error("Failed to load offboarding tasks.");
        }

        const pendingLeaves = await leaveRes.json();
        const onboardingQueue = await onboardingRes.json();
        const offboardingQueue = await offboardingRes.json();

        setHrData({
          ...dashboard,
          teamLeaveApprovals: pendingLeaves.map((row) => ({
            ...row,
            employee_name: row.employeeName,
            department_name: row.departmentName,
            leave_type: row.leaveType,
            start_date: row.startDate,
            end_date: row.endDate,
            total_days: row.totalDays,
          })),
          onboardingQueue,
          offboardingQueue,
        });
      } catch (err) {
        setError(err.message || "Failed to load HR dashboard.");
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  // 1) Check existing session once on mount
  useEffect(() => {
    (async () => {
      try {
        await loadCurrentUser();
      } catch {
        setCurrentUser(null);
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadCurrentUser]);

  // 2) Route guards + load dashboard for active route
  useEffect(() => {
    if (!authChecked) return;

    if (!currentUser) {
      if (pathname !== "/login") navigate("/login");
      return;
    }

    if (pathname === "/login") {
      navigate(getDefaultRouteForUser(currentUser));
      return;
    }

    if (pathname === "/hr") {
      if (!hasRole(currentUser, ["HR", "ADMIN"])) {
        navigate(getDefaultRouteForUser(currentUser));
        return;
      }
      loadHrDashboard("direct");
    } else if (pathname === "/manager") {
      if (!hasRole(currentUser, ["MANAGER", "HR", "ADMIN"])) {
        navigate("/");
        return;
      }
      loadManagerDashboard("direct");
    } else {
      loadEmployeeDashboard();
    }
  }, [
    authChecked,
    currentUser,
    pathname,
    navigate,
    loadEmployeeDashboard,
    loadManagerDashboard,
    loadHrDashboard,
  ]);

  const handleLogin = async ({ email, password }) => {
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        credentials: "include",
        body: new URLSearchParams({
          username: email.trim().toLowerCase(),
          password,
        }),
      });
      if (!res.ok) {
        setLoginError(
          res.status === 401
            ? "Invalid email or password."
            : "Something went wrong."
        );
        return;
      }
      const profile = await loadCurrentUser();
      if (profile) {
        setError("");
        navigate(getDefaultRouteForUser(profile));
      }
    } catch {
      setLoginError("Cannot connect to server.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setCurrentUser(null);
      setEmployeeData(null);
      setManagerData(null);
      setHrData(null);
      setLoading(false);
      setError("");
      setLoginError("");
      navigate("/login");
    }
  };

  const handleUpdateProfile = async (payload) => {
    const res = await fetch(`${API_URL}/api/employee/contact`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: payload.phone }),
    });
    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");
      throw new Error("Session expired. Please sign in again.");
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || "Failed to update contact details.");
    }
    const updated = await res.json();
    setEmployeeData((prev) =>
      prev ? { ...prev, employee: { ...prev.employee, ...updated } } : prev
    );
    setManagerData((prev) =>
      prev
        ? {
            ...prev,
            manager: prev.manager ? { ...prev.manager, ...updated } : prev.manager,
            employee: prev.employee ? { ...prev.employee, ...updated } : prev.employee,
          }
        : prev
    );
    return updated;
  };

  const handleSubmitLeave = async (payload) => {
    const res = await fetch(`${API_URL}/api/employee/leave-requests`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leaveTypeId: payload.leave_type_id,
        startDate: payload.start_date,
        endDate: payload.end_date,
        reason: payload.reason,
      }),
    });

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");
      throw new Error("Session expired. Please sign in again.");
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || "Failed to submit leave request.");
    }

    const created = await res.json();

    return {
      ...created,
      leave_type_id: created.leave_type_id ?? created.leaveTypeId ?? payload.leave_type_id,
      leave_type: created.leave_type ?? created.leaveType ?? "",
      start_date: created.start_date ?? created.startDate ?? payload.start_date,
      end_date: created.end_date ?? created.endDate ?? payload.end_date,
      total_days: created.total_days ?? created.totalDays ?? payload.total_days,
    };
  };

  const handleSubmitExpense = async (formDataOrObj) => {
    const body =
      formDataOrObj instanceof FormData
        ? {
            category: formDataOrObj.get("category"),
            description: formDataOrObj.get("description"),
            amount: Number(formDataOrObj.get("amount")),
            expenseDate: formDataOrObj.get("expense_date"),
            receiptUrl: null,
          }
        : {
            category: formDataOrObj.category,
            description: formDataOrObj.description,
            amount: Number(formDataOrObj.amount),
            expenseDate: formDataOrObj.expense_date || formDataOrObj.expenseDate,
            receiptUrl: formDataOrObj.receipt_url || formDataOrObj.receiptUrl || null,
          };

    const res = await fetch(`${API_URL}/api/employee/expenses`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");
      throw new Error("Session expired. Please sign in again.");
    }
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.message || "Failed to submit expense claim.");
    }
    return res.json();
  };

  const handleReviewApproval = async (payload, isHr = false) => {
    if (payload.type === "resignation") {
      throw new Error("Resignation approval API is not built yet.");
    }
    if (isHr && payload.type !== "leave") {
      throw new Error("HR approval API for this request type is not connected yet.");
    }

    const url = isHr
      ? `${API_URL}/api/hr/leave-requests/${payload.id}/decision`
      : payload.type === "expense"
        ? `${API_URL}/api/manager/expenses/${payload.id}/decision`
        : `${API_URL}/api/manager/leave-requests/${payload.id}/decision`;

    const action = payload.decision === "REJECT" ? "REJECTED" : "APPROVED";

    const res = await fetch(url, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        remarks: payload.remarks || null,
      }),
    });
    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");
      throw new Error("Session expired. Please sign in again.");
    }
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.message || "Failed to process approval.");
    }
    return res.json();
  };

  const handleToggleOnboardingTask = async (row, status, scope = "direct") => {
    const res = await fetch(
      `${API_URL}/api/employees/${row.employee_id}/checklist/${row.id}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");
      throw new Error("Session expired. Please log in again.");
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || "Failed to update onboarding task.");
    }

    const updated = await res.json();
    await loadHrDashboard(scope);
    return updated;
  };

  const handleInitiateOffboarding = async (
    employeeId, reason, scope = "direct"
  ) => {
    const res = await fetch(
      `${API_URL}/api/employees/${employeeId}/offboard`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      }
    );

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");
      throw new Error("Session expired. Please log in again.");
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || "Offboarding failed.");
    }

    const updated = await res.json();
    await loadHrDashboard(scope);
    return updated;
  };

  const handleCreateEmployeeAccount = async (payload) => {
    const res = await fetch(`${API_URL}/api/auth/signup`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: payload.name || payload.full_name,
        email: payload.email,
        password: payload.password,
        dob: payload.dob,
        contact: payload.contact || payload.phone,
        address: payload.address,
        deptName: payload.deptName || payload.department,
        designation: payload.designation,
        joiningDate: payload.joiningDate || payload.joining_date,
      }),
    });
    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");
      throw new Error("Session expired. Please log in again.");
    }
    if (res.status === 403) {
      throw new Error("Only HR or Admin can create employee accounts.");
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || "Unable to create employee.");
    }
    return res.json();
  };

  if (!authChecked) {
    return (
      <div className="state-panel" style={{ minHeight: "100vh" }} role="status">
        <span className="spinner" aria-hidden="true" />
        <p className="text-sm text-muted">Checking session...</p>
      </div>
    );
  }

  if (!currentUser || pathname === "/login") {
    return (
      <LoginPage
        onSubmit={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  if (pathname === "/hr" && hasRole(currentUser, ["HR", "ADMIN"])) {
    return (
      <HrDashboard
        data={hrData}
        loading={loading}
        error={error}
        onRetry={() => loadHrDashboard("direct")}
        onLogout={handleLogout}
        onScopeChange={(scope) => loadHrDashboard(scope)}
        onCreateEmployeeAccount={handleCreateEmployeeAccount}
        onReviewApproval={(payload) => handleReviewApproval(payload, true)}
        onToggleOnboardingTask={handleToggleOnboardingTask}
        onInitiateOffboarding={handleInitiateOffboarding}
        onUpdateProfile={handleUpdateProfile}
      />
    );
  }

  if (pathname === "/manager" && hasRole(currentUser, ["MANAGER", "HR", "ADMIN"])) {
    return (
      <ManagerDashboard
        data={managerData}
        loading={loading}
        error={error}
        onRetry={() => loadManagerDashboard("direct")}
        onLogout={handleLogout}
        onScopeChange={(scope) => loadManagerDashboard(scope)}
        onReviewApproval={handleReviewApproval}
        onSubmitLeave={handleSubmitLeave}
        onSubmitExpense={handleSubmitExpense}
        onUpdateProfile={handleUpdateProfile}
        onDownloadPayslip={(slip) =>
          printPayslip(slip, managerData?.manager || managerData?.employee)
        }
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
      onSubmitLeave={handleSubmitLeave}
      onSubmitExpense={handleSubmitExpense}
      onUpdateProfile={handleUpdateProfile}
      onDownloadPayslip={(slip) =>
        printPayslip(slip, employeeData?.employee)
      }
    />
  );
}

export default App;
