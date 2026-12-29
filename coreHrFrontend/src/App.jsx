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

  if (
    upper.includes("SICK") ||
    upper.includes("MEDICAL")
  ) return "SL";

  if (
    upper.includes("EARNED") ||
    upper.includes("PRIVILEGE") ||
    upper.includes("ANNUAL")
  ) return "EL";

  return (
    upper
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2) || "LV"
  );
};

const normalizeLeaveBalances = (balances) =>
  Array.isArray(balances)
    ? balances.map((lb) => {
        const name =
          lb.name ||
          lb.leaveType ||
          lb.leave_type ||
          "";

        return {
          ...lb,
          leave_type_id:
            lb.leave_type_id ??
            lb.leaveTypeId ??
            lb.id,
          name,
          code: lb.code || getLeaveCode(name),
          allocated: Number(lb.allocated ?? 0),
          used: Number(lb.used ?? 0),
        };
      })
    : [];

const normalizeExpense = (row) => {
  const receiptPath = row.receiptUrl ?? row.receipt_url;

  const validReceiptPath =
    typeof receiptPath === "string" &&
    /^\/api\/employee\/receipts\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(pdf|png|jpg)$/.test(
      receiptPath
    );

  const receiptUrl = validReceiptPath
    ? API_URL + receiptPath
    : null;

  return {
    ...row,
    employee_name: row.employee_name ?? row.employeeName,
    department_name: row.department_name ?? row.departmentName,
    expense_date: row.expense_date ?? row.expenseDate,
    receipt_url: receiptUrl,
    receiptUrl,
    paid_amount: row.paid_amount ?? row.paidAmount,
    payment_date: row.payment_date ?? row.paymentDate,
    payment_reference:
      row.payment_reference ?? row.paymentReference,
  };
};

const normalizeExpenseData = (data) => {
  const normalized = { ...data };

  for (const key of [
    "expenseClaims",
    "myExpenseClaims",
    "teamExpenses",
    "teamExpenseApprovals",
    "teamExpenseClaims",
  ]) {
    if (Array.isArray(data[key])) {
      normalized[key] = data[key].map(normalizeExpense);
    }
  }

  return normalized;
};

const hasRole = (user, allowedRoles) => {
  const roles = Array.isArray(user?.roles)
    ? user.roles
    : [];

  return roles.some((role) =>
    allowedRoles.includes(String(role).toUpperCase())
  );
};

const getDefaultRouteForUser = (user) => {
  if (hasRole(user, ["HR", "ADMIN"])) return "/hr";
  if (hasRole(user, ["MANAGER"])) return "/manager";

  return "/";
};

function App() {
  const [pathname, setPathname] = useState(
    () => window.location.pathname
  );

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
    const onPopState = () =>
      setPathname(window.location.pathname);

    window.addEventListener("popstate", onPopState);

    return () =>
      window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
      setPathname(nextPath);
    }
  }, []);

  // Authentication

  const loadCurrentUser = useCallback(async () => {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      credentials: "include",
      cache: "no-store",
    });

    if (res.status === 401) {
      setCurrentUser(null);
      return null;
    }

    if (!res.ok) {
      throw new Error(
        `Failed to verify session (${res.status})`
      );
    }

    const profile = await res.json();

    setCurrentUser(profile);

    return profile;
  }, []);

  // Employee Dashboard

  const loadEmployeeDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${API_URL}/api/employee/dashboard`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (res.status === 401) {
        setCurrentUser(null);
        setEmployeeData(null);
        navigate("/login");
        return;
      }

      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }

      const json = await res.json();

      setEmployeeData({
        ...normalizeExpenseData(json),

        leaveBalances: normalizeLeaveBalances(
          json.leaveBalances
        ),
      });
    } catch (err) {
      setError(
        err.message || "Failed to load employee dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Manager Dashboard

  const loadManagerDashboard = useCallback(
    async (scope = "direct") => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(
          `${API_URL}/api/manager/dashboard?scope=${encodeURIComponent(
            scope
          )}`,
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

        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }

        const json = await res.json();

        setManagerData({
          ...normalizeExpenseData(json),

          leaveBalances: normalizeLeaveBalances(
            json.leaveBalances
          ),
        });
      } catch (err) {
        setError(
          err.message || "Failed to load manager dashboard."
        );
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  // HR Dashboard

  const loadHrDashboard = useCallback(
    async (scope = "direct") => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(
          `${API_URL}/api/hr/dashboard?scope=${encodeURIComponent(
            scope
          )}`,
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

        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }

        const dashboard = await res.json();

        const [
          leaveRes,
          onboardingRes,
          offboardingRes,
          expenseRes,
        ] = await Promise.all([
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

          fetch(`${API_URL}/api/hr/expenses`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        if (
          leaveRes.status === 401 ||
          onboardingRes.status === 401 ||
          offboardingRes.status === 401 ||
          expenseRes.status === 401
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

        if (!expenseRes.ok) {
          throw new Error("Failed to load organization expenses.");
        }

        const pendingLeaves = await leaveRes.json();
        const onboardingQueue = await onboardingRes.json();
        const offboardingQueue = await offboardingRes.json();

        const expenseQueue = (
          await expenseRes.json()
        ).map(normalizeExpense);

        setHrData({
          ...normalizeExpenseData(dashboard),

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
          expenseQueue,

          teamExpenseApprovals: [],
        });
      } catch (err) {
        setError(
          err.message || "Failed to load HR dashboard."
        );
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  // Check existing session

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

  // Route Guards

  useEffect(() => {
    if (!authChecked) return;

    if (!currentUser) {
      if (pathname !== "/login") {
        navigate("/login");
      }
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
      if (
        !hasRole(currentUser, ["MANAGER", "HR", "ADMIN"])
      ) {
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

  // Login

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

  // Logout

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

  // Update Profile

  const handleUpdateProfile = async (payload) => {
    const res = await fetch(
      `${API_URL}/api/employee/contact`,
      {
        method: "PATCH",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          phone: payload.phone,
        }),
      }
    );

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");

      throw new Error("Session expired. Please sign in again.");
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));

      throw new Error(
        body.message || "Failed to update contact details."
      );
    }

    const updated = await res.json();

    setEmployeeData((prev) =>
      prev
        ? {
            ...prev,
            employee: {
              ...prev.employee,
              ...updated,
            },
          }
        : prev
    );

    setManagerData((prev) =>
      prev
        ? {
            ...prev,

            manager: prev.manager
              ? { ...prev.manager, ...updated }
              : prev.manager,

            employee: prev.employee
              ? { ...prev.employee, ...updated }
              : prev.employee,
          }
        : prev
    );

    return updated;
  };

  // Submit Leave Request

  const handleSubmitLeave = async (payload) => {
    const res = await fetch(
      `${API_URL}/api/employee/leave-requests`,
      {
        method: "POST",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          leaveTypeId: payload.leave_type_id,
          startDate: payload.start_date,
          endDate: payload.end_date,
          reason: payload.reason,
        }),
      }
    );

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");

      throw new Error("Session expired. Please sign in again.");
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));

      throw new Error(
        body.message || "Failed to submit leave request."
      );
    }

    const created = await res.json();

    return {
      ...created,

      leave_type_id:
        created.leave_type_id ??
        created.leaveTypeId ??
        payload.leave_type_id,

      leave_type:
        created.leave_type ??
        created.leaveType ??
        "",

      start_date:
        created.start_date ??
        created.startDate ??
        payload.start_date,

      end_date:
        created.end_date ??
        created.endDate ??
        payload.end_date,

      total_days:
        created.total_days ??
        created.totalDays ??
        payload.total_days,
    };
  };

  // Submit Expense With Receipt

  const handleSubmitExpense = async (formDataOrObj) => {
    const body =
      formDataOrObj instanceof FormData
        ? formDataOrObj
        : new FormData();

    if (!(formDataOrObj instanceof FormData)) {
      body.append(
        "category",
        formDataOrObj.category ?? ""
      );

      body.append(
        "description",
        formDataOrObj.description ?? ""
      );

      body.append(
        "amount",
        String(formDataOrObj.amount ?? "")
      );

      body.append(
        "expense_date",
        formDataOrObj.expense_date ??
          formDataOrObj.expenseDate ??
          ""
      );

      if (formDataOrObj.receipt instanceof File) {
        body.append("receipt", formDataOrObj.receipt);
      }
    }

    const receipt = body.get("receipt");

    if (
      receipt instanceof File &&
      receipt.size > 5 * 1024 * 1024
    ) {
      throw new Error("Receipt cannot exceed 5 MB.");
    }

    const res = await fetch(
      `${API_URL}/api/employee/expenses`,
      {
        method: "POST",
        credentials: "include",
        body,
      }
    );

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");

      throw new Error("Session expired. Please sign in again.");
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));

      throw new Error(
        errBody.message || "Failed to submit expense claim."
      );
    }

    return normalizeExpense(await res.json());
  };

  // Manager and HR Approvals

  const handleReviewApproval = async (
    payload,
    isHr = false
  ) => {
    if (payload.type === "resignation") {
      throw new Error(
        "Resignation approval API is not built yet."
      );
    }

    if (isHr && payload.type !== "leave") {
      throw new Error(
        "HR approval API for this request type is not connected yet."
      );
    }

    const url = isHr
      ? `${API_URL}/api/hr/leave-requests/${payload.id}/decision`
      : payload.type === "expense"
      ? `${API_URL}/api/manager/expenses/${payload.id}/decision`
      : `${API_URL}/api/manager/leave-requests/${payload.id}/decision`;

    const action =
      payload.decision === "REJECT"
        ? "REJECTED"
        : "APPROVED";

    const res = await fetch(url, {
      method: "PATCH",
      credentials: "include",

      headers: {
        "Content-Type": "application/json",
      },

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

      throw new Error(
        errBody.message || "Failed to process approval."
      );
    }

    return res.json();
  };

  // Update Onboarding / Offboarding Checklist

  const handleToggleOnboardingTask = async (
    row,
    status,
    scope = "direct"
  ) => {
    const res = await fetch(
      `${API_URL}/api/employees/${row.employee_id}/checklist/${row.id}`,
      {
        method: "PATCH",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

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

      throw new Error(
        body.message || "Failed to update onboarding task."
      );
    }

    const updated = await res.json();

    await loadHrDashboard(scope);

    return updated;
  };

  // Initiate Offboarding

  const handleInitiateOffboarding = async (
    employeeId,
    reason,
    scope = "direct"
  ) => {
    const res = await fetch(
      `${API_URL}/api/employees/${employeeId}/offboard`,
      {
        method: "PATCH",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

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

  // Record Reimbursement Payment

  const handleRecordReimbursement = async (
    expenseId,
    paymentDate,
    paymentReference,
    scope = "direct"
  ) => {
    const res = await fetch(
      `${API_URL}/api/hr/expenses/${expenseId}/reimburse`,
      {
        method: "PATCH",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          paymentDate,
          paymentReference,
        }),
      }
    );

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");

      throw new Error("Session expired. Please log in again.");
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));

      throw new Error(
        body.message || "Could not record reimbursement."
      );
    }

    const updated = normalizeExpense(await res.json());

    await loadHrDashboard(scope);

    return updated;
  };

  // Create Employee Account

  const handleCreateEmployeeAccount = async (payload) => {
    const res = await fetch(
      `${API_URL}/api/auth/signup`,
      {
        method: "POST",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name: payload.name || payload.full_name,
          email: payload.email,
          password: payload.password,
          dob: payload.dob,
          contact: payload.contact || payload.phone,
          address: payload.address,
          deptName: payload.deptName || payload.department,
          designation: payload.designation,
          joiningDate:
            payload.joiningDate || payload.joining_date,
        }),
      }
    );

    if (res.status === 401) {
      setCurrentUser(null);
      navigate("/login");

      throw new Error("Session expired. Please log in again.");
    }

    if (res.status === 403) {
      throw new Error(
        "Only HR or Admin can create employee accounts."
      );
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));

      throw new Error(
        body.message || "Unable to create employee."
      );
    }

    return res.json();
  };

  // Initial Loading

  if (!authChecked) {
    return (
      <div
        className="state-panel"
        style={{ minHeight: "100vh" }}
        role="status"
      >
        <span
          className="spinner"
          aria-hidden="true"
        />

        <p className="text-sm text-muted">
          Checking session...
        </p>
      </div>
    );
  }

  // Login Page

  if (!currentUser || pathname === "/login") {
    return (
      <LoginPage
        onSubmit={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  // HR Dashboard

  if (
    pathname === "/hr" &&
    hasRole(currentUser, ["HR", "ADMIN"])
  ) {
    return (
      <HrDashboard
        data={hrData}
        loading={loading}
        error={error}
        onRetry={() => loadHrDashboard("direct")}
        onLogout={handleLogout}
        onScopeChange={(scope) => loadHrDashboard(scope)}
        onCreateEmployeeAccount={handleCreateEmployeeAccount}
        onReviewApproval={(payload) =>
          handleReviewApproval(payload, true)
        }
        onToggleOnboardingTask={handleToggleOnboardingTask}
        onInitiateOffboarding={handleInitiateOffboarding}
        onRecordReimbursement={handleRecordReimbursement}
        onUpdateProfile={handleUpdateProfile}
      />
    );
  }

  // Manager Dashboard

  if (
    pathname === "/manager" &&
    hasRole(currentUser, ["MANAGER", "HR", "ADMIN"])
  ) {
    return (
      <ManagerDashboard
        data={managerData}
        loading={loading}
        error={error}
        onRetry={() => loadManagerDashboard("direct")}
        onLogout={handleLogout}
        onScopeChange={(scope) =>
          loadManagerDashboard(scope)
        }
        onReviewApproval={handleReviewApproval}
        onSubmitLeave={handleSubmitLeave}
        onSubmitExpense={handleSubmitExpense}
        onUpdateProfile={handleUpdateProfile}
        onDownloadPayslip={(slip) =>
          printPayslip(
            slip,
            managerData?.manager || managerData?.employee
          )
        }
      />
    );
  }

  // Employee Dashboard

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