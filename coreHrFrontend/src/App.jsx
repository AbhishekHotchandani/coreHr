import { useCallback, useEffect, useState } from "react";
import "./styles/utilities.css";

import LoginPage from "./components/LoginPage";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import HrDashboard from "./components/HrDashboard";
import LandingPage from "./components/LandingPage";

import { printPayslip } from "./utils/printPaySlip";

const API_URL = "http://localhost:8080";

// ==========================================
// NORMALIZATION HELPERS
// ==========================================

const getLeaveCode = (name = "") => {
  const upper = String(name).trim().toUpperCase();

  if (upper.includes("CASUAL")) return "CL";

  if (
    upper.includes("SICK") ||
    upper.includes("MEDICAL")
  ) {
    return "SL";
  }

  if (
    upper.includes("EARNED") ||
    upper.includes("PRIVILEGE") ||
    upper.includes("ANNUAL")
  ) {
    return "EL";
  }

  return (
    upper
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2) || "LV"
  );
};

const normalizeLeaveBalances = (balances) => {
  if (!Array.isArray(balances)) return [];

  return balances.map((lb) => {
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
  });
};

const normalizeLeaveRequest = (row) => ({
  ...row,

  id: row.id ?? row.leaveRequestId,

  employee_id:
    row.employee_id ?? row.employeeId,

  leave_type_id:
    row.leave_type_id ?? row.leaveTypeId,

  leave_type:
    row.leave_type ?? row.leaveType,

  start_date:
    row.start_date ?? row.startDate,

  end_date:
    row.end_date ?? row.endDate,

  total_days:
    row.total_days ?? row.totalDays,

  employee_name:
    row.employee_name ?? row.employeeName,

  department_name:
    row.department_name ?? row.departmentName,

  created_at:
    row.created_at ?? row.createdAt,

  status: row.status,
});

const normalizeEmployee = (row) => ({
  ...row,

  id: row.id,

  user_id:
    row.user_id ?? row.userId,

  employee_code:
    row.employee_code ?? row.employeeCode,

  full_name:
    row.full_name ?? row.fullName,

  department_id:
    row.department_id ?? row.departmentId,

  department_name:
    row.department_name ?? row.departmentName,

  manager_id:
    row.manager_id ?? row.managerId,

  manager_name:
    row.manager_name ?? row.managerName,

  joining_date:
    row.joining_date ?? row.joiningDate,

  date_of_birth:
    row.date_of_birth ?? row.dateOfBirth,

  employment_status:
    row.employment_status ?? row.employmentStatus,

  presence_status:
    row.employment_status ??
    row.employmentStatus ??
    row.presence_status,
});

const normalizeExpense = (row) => {
  const receiptPath =
    row.receiptUrl ?? row.receipt_url;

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

    employee_name:
      row.employee_name ?? row.employeeName,

    department_name:
      row.department_name ?? row.departmentName,

    expense_date:
      row.expense_date ?? row.expenseDate,

    receipt_url: receiptUrl,

    receiptUrl,

    paid_amount:
      row.paid_amount ?? row.paidAmount,

    payment_date:
      row.payment_date ?? row.paymentDate,

    payment_reference:
      row.payment_reference ?? row.paymentReference,
  };
};

const normalizeExpenseData = (data) => {
  const normalized = { ...data };

  const expenseKeys = [
    "expenseClaims",
    "myExpenseClaims",
    "teamExpenses",
    "teamExpenseApprovals",
    "teamExpenseClaims",
  ];

  for (const key of expenseKeys) {
    if (Array.isArray(data[key])) {
      normalized[key] = data[key].map(normalizeExpense);
    }
  }

  return normalized;
};

const normalizeDashboard = (data) => ({
  ...normalizeExpenseData(data),

  leaveBalances: normalizeLeaveBalances(
    data.leaveBalances
  ),

  leaveRequests: Array.isArray(data.leaveRequests)
    ? data.leaveRequests.map(normalizeLeaveRequest)
    : [],

  teamLeaveApprovals: Array.isArray(
    data.teamLeaveApprovals
  )
    ? data.teamLeaveApprovals.map(normalizeLeaveRequest)
    : [],
});

// ==========================================
// ROLE HELPERS
// ==========================================

const hasRole = (user, allowedRoles) => {
  const roles = Array.isArray(user?.roles)
    ? user.roles
    : [];

  return roles.some((role) =>
    allowedRoles.includes(
      String(role).toUpperCase()
    )
  );
};

const getDefaultRouteForUser = (user) => {
  if (hasRole(user, ["HR", "ADMIN"])) {
    return "/hr";
  }

  if (hasRole(user, ["MANAGER"])) {
    return "/manager";
  }

  return "/";
};

// ==========================================
// MAIN APPLICATION
// ==========================================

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

  // ==========================================
  // CLIENT SIDE NAVIGATION
  // ==========================================

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  const navigate = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);

      setPathname(nextPath);
    }
  }, []);

  // ==========================================
  // COMMON API REQUEST HANDLER
  // ==========================================

  const request = useCallback(
    async (
      path,
      options = {},
      defaultError = "Request failed."
    ) => {
      const res = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
        cache: "no-store",
      });

      if (res.status === 401) {
        setCurrentUser(null);
        setEmployeeData(null);
        setManagerData(null);
        setHrData(null);

        navigate("/login");

        const sessionError = new Error(
          "Session expired. Please sign in again."
        );

        sessionError.status = 401;

        throw sessionError;
      }

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));

        const requestError = new Error(
          body.message ||
          body.detail ||
          `${defaultError} (${res.status})`
        );

        requestError.status = res.status;

        throw requestError;
      }

      if (res.status === 204) {
        return null;
      }

      return res.json();
    },
    [navigate]
  );

  // ==========================================
  // JSON REQUEST HELPER
  // ==========================================

  const jsonRequest = useCallback(
    (path, method, payload, defaultError) => {
      return request(
        path,
        {
          method,

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(payload),
        },
        defaultError
      );
    },
    [request]
  );

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  const loadCurrentUser = useCallback(async () => {
    const res = await fetch(
      `${API_URL}/api/auth/me`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );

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

  // ==========================================
  // LOAD EMPLOYEE DASHBOARD
  // ==========================================

  const loadEmployeeDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request(
        "/api/employee/dashboard",
        {},
        "Failed to load employee dashboard."
      );

      setEmployeeData(normalizeDashboard(data));
    } catch (err) {
      if (err.status !== 401) {
        setError(
          err.message ||
          "Failed to load employee dashboard."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [request]);

  // ==========================================
  // LOAD MANAGER DASHBOARD
  // ==========================================

  const loadManagerDashboard = useCallback(
    async (scope = "direct") => {
      setLoading(true);
      setError("");

      try {
        const data = await request(
          `/api/manager/dashboard?scope=${encodeURIComponent(
            scope
          )}`,
          {},
          "Failed to load manager dashboard."
        );

        setManagerData(normalizeDashboard(data));
      } catch (err) {
        if (err.status !== 401) {
          setError(
            err.message ||
            "Failed to load manager dashboard."
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [request]
  );

  // ==========================================
  // LOAD HR DASHBOARD
  // ==========================================

  const loadHrDashboard = useCallback(
    async (scope = "direct") => {
      setLoading(true);
      setError("");

      try {
        const [
          dashboard,
          pendingLeaves,
          onboardingQueue,
          offboardingQueue,
          expenses,
          employees,
        ] = await Promise.all([
          request(
            `/api/hr/dashboard?scope=${encodeURIComponent(
              scope
            )}`,
            {},
            "Failed to load HR dashboard."
          ),

          request(
            "/api/hr/leave-requests/pending",
            {},
            "Failed to load HR leave approvals."
          ),

          request(
            "/api/employees/onboarding",
            {},
            "Failed to load onboarding tasks."
          ),

          request(
            "/api/employees/offboarding",
            {},
            "Failed to load offboarding tasks."
          ),

          request(
            "/api/hr/expenses",
            {},
            "Failed to load organization expenses."
          ),

          request(
            "/api/employees?pageNumber=1&pageSize=100",
            {},
            "Failed to load employees."
          ),
        ]);

        setHrData({
          ...normalizeDashboard(dashboard),

          employees: Array.isArray(employees)
            ? employees.map(normalizeEmployee)
            : [],

          teamLeaveApprovals: Array.isArray(pendingLeaves)
            ? pendingLeaves.map(normalizeLeaveRequest)
            : [],

          onboardingQueue: Array.isArray(onboardingQueue)
            ? onboardingQueue
            : [],

          offboardingQueue: Array.isArray(offboardingQueue)
            ? offboardingQueue
            : [],

          expenseQueue: Array.isArray(expenses)
            ? expenses.map(normalizeExpense)
            : [],

          teamExpenseApprovals: [],
        });
      } catch (err) {
        if (err.status !== 401) {
          setError(
            err.message ||
            "Failed to load HR dashboard."
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [request]
  );

  // ==========================================
  // CHECK EXISTING SESSION
  // ==========================================

  useEffect(() => {
    const checkSession = async () => {
      try {
        await loadCurrentUser();
      } catch {
        setCurrentUser(null);
      } finally {
        setAuthChecked(true);
      }
    };

    checkSession();
  }, [loadCurrentUser]);

  // ==========================================
  // ROUTE GUARDS
  // ==========================================

  useEffect(() => {
    if (!authChecked) return;

    if (!currentUser) {
      if (
        pathname !== "/" &&
        pathname !== "/login"
      ) {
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

      return;
    }

    if (pathname === "/manager") {
      if (
        !hasRole(currentUser, [
          "MANAGER",
          "HR",
          "ADMIN",
        ])
      ) {
        navigate("/");

        return;
      }

      loadManagerDashboard("direct");

      return;
    }

    loadEmployeeDashboard();
  }, [
    authChecked,
    currentUser,
    pathname,
    navigate,
    loadEmployeeDashboard,
    loadManagerDashboard,
    loadHrDashboard,
  ]);

  // ==========================================
  // LOGIN
  // ==========================================

  const handleLogin = async ({ email, password }) => {
    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await fetch(
        `${API_URL}/login`,
        {
          method: "POST",

          credentials: "include",

          body: new URLSearchParams({
            username: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      if (!res.ok) {
        setLoginError(
          res.status === 401
            ? "Invalid email or password."
            : "Something went wrong."
        );

        return;
      }

      const profile = await loadCurrentUser();

      if (!profile) {
        setLoginError(
          "Login succeeded, but the session could not be verified."
        );

        return;
      }

      setError("");

      navigate(getDefaultRouteForUser(profile));
    } catch {
      setLoginError("Cannot connect to server.");
    } finally {
      setLoginLoading(false);
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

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

  // ==========================================
  // UPDATE PROFILE
  // ==========================================

  const handleUpdateProfile = async (payload) => {
    const updated = await jsonRequest(
      "/api/employee/contact",
      "PATCH",
      {
        phone: payload.phone,
      },
      "Failed to update contact details."
    );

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
              ? {
                  ...prev.manager,
                  ...updated,
                }
              : prev.manager,

            employee: prev.employee
              ? {
                  ...prev.employee,
                  ...updated,
                }
              : prev.employee,
          }
        : prev
    );

    setHrData((prev) =>
      prev
        ? {
            ...prev,

            hr: prev.hr
              ? {
                  ...prev.hr,
                  ...updated,
                }
              : prev.hr,

            employee: prev.employee
              ? {
                  ...prev.employee,
                  ...updated,
                }
              : prev.employee,
          }
        : prev
    );

    return updated;
  };

  // ==========================================
  // SUBMIT LEAVE REQUEST
  // ==========================================

  const handleSubmitLeave = async (payload) => {
    const created = await jsonRequest(
      "/api/employee/leave-requests",
      "POST",
      {
        leaveTypeId: payload.leave_type_id,

        startDate: payload.start_date,

        endDate: payload.end_date,

        reason: payload.reason,
      },
      "Failed to submit leave request."
    );

    const normalized = normalizeLeaveRequest(created);

    return {
      ...normalized,

      leave_type_id:
        normalized.leave_type_id ??
        payload.leave_type_id,

      leave_type:
        normalized.leave_type ?? "",

      start_date:
        normalized.start_date ??
        payload.start_date,

      end_date:
        normalized.end_date ??
        payload.end_date,

      total_days:
        normalized.total_days ??
        payload.total_days,
    };
  };

  // ==========================================
  // SUBMIT EXPENSE WITH RECEIPT
  // ==========================================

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
        body.append(
          "receipt",
          formDataOrObj.receipt
        );
      }
    }

    const receipt = body.get("receipt");

    if (
      receipt instanceof File &&
      receipt.size > 5 * 1024 * 1024
    ) {
      throw new Error(
        "Receipt cannot exceed 5 MB."
      );
    }

    const created = await request(
      "/api/employee/expenses",
      {
        method: "POST",
        body,
      },
      "Failed to submit expense claim."
    );

    return normalizeExpense(created);
  };

  // ==========================================
  // MANAGER AND HR APPROVALS
  // ==========================================

  const handleReviewApproval = async (
    payload,
    isHr = false
  ) => {
    if (payload.type === "resignation") {
      throw new Error(
        "Resignation approval API is not built yet."
      );
    }

    if (!["leave", "expense"].includes(payload.type)) {
      throw new Error("Invalid request type.");
    }

    if (isHr && payload.type !== "leave") {
      throw new Error(
        "HR approval API for this request type is not connected yet."
      );
    }

    if (payload.id == null) {
      throw new Error("Request ID is missing.");
    }

    const path = isHr
      ? `/api/hr/leave-requests/${payload.id}/decision`

      : payload.type === "expense"
      ? `/api/manager/expenses/${payload.id}/decision`

      : `/api/manager/leave-requests/${payload.id}/decision`;

    const decision = String(
      payload.decision || ""
    ).toUpperCase();

    let action;

    if (
      decision === "REJECT" ||
      decision === "REJECTED"
    ) {
      action = "REJECTED";
    } else if (
      decision === "APPROVE" ||
      decision === "APPROVED"
    ) {
      action = "APPROVED";
    } else {
      throw new Error("Invalid approval decision.");
    }

    const remarks =
      payload.remarks?.trim() || null;

    if (action === "REJECTED" && !remarks) {
      throw new Error(
        "Rejection remarks are required."
      );
    }

    const body = {
      action,
      remarks,
    };

    // HR stage validation

    if (isHr) {
      const expectedStatus = String(
        payload.expectedStatus || ""
      ).toUpperCase();

      if (
        !["PENDING", "MANAGER_APPROVED"].includes(
          expectedStatus
        )
      ) {
        throw new Error(
          "Invalid approval stage. Please refresh the page."
        );
      }

      body.expectedStatus = expectedStatus;
    }

    const updated = await jsonRequest(
      path,
      "PATCH",
      body,
      "Failed to process approval."
    );

    if (!updated?.status) {
      throw new Error(
        "The server did not return an approval status."
      );
    }

    // Update HR leave approval status

    if (isHr) {
      setHrData((prev) =>
        prev
          ? {
              ...prev,

              teamLeaveApprovals: (
                prev.teamLeaveApprovals ?? []
              ).map((row) =>
                String(row.id) === String(payload.id)
                  ? {
                      ...row,
                      status: updated.status,
                    }
                  : row
              ),
            }
          : prev
      );
    }

    // Update manager leave or expense approval status

    else {
      const key =
        payload.type === "expense"
          ? "teamExpenseApprovals"
          : "teamLeaveApprovals";

      setManagerData((prev) =>
        prev
          ? {
              ...prev,

              [key]: (prev[key] ?? []).map((row) =>
                String(row.id) === String(payload.id)
                  ? {
                      ...row,
                      status: updated.status,
                    }
                  : row
              ),
            }
          : prev
      );
    }

    return updated;
  };

  // ==========================================
  // UPDATE ONBOARDING / OFFBOARDING
  // ==========================================

  const handleToggleOnboardingTask = async (
    row,
    status,
    scope = "direct"
  ) => {
    const employeeId =
      row.employee_id ?? row.employeeId;

    if (employeeId == null || row.id == null) {
      throw new Error(
        "Employee or checklist ID is missing."
      );
    }

    const updated = await jsonRequest(
      `/api/employees/${employeeId}/checklist/${row.id}`,
      "PATCH",
      {
        status,
      },
      "Failed to update checklist task."
    );

    await loadHrDashboard(scope);

    return updated;
  };

  // ==========================================
  // INITIATE OFFBOARDING
  // ==========================================

  const handleInitiateOffboarding = async (
    employeeId,
    reason,
    scope = "direct"
  ) => {
    const updated = await jsonRequest(
      `/api/employees/${employeeId}/offboard`,
      "PATCH",
      {
        reason,
      },
      "Offboarding failed."
    );

    await loadHrDashboard(scope);

    return updated;
  };

  // ==========================================
  // RECORD REIMBURSEMENT PAYMENT
  // ==========================================

  const handleRecordReimbursement = async (
    expenseId,
    paymentDate,
    paymentReference,
    scope = "direct"
  ) => {
    const updated = await jsonRequest(
      `/api/hr/expenses/${expenseId}/reimburse`,
      "PATCH",
      {
        paymentDate,
        paymentReference,
      },
      "Could not record reimbursement."
    );

    await loadHrDashboard(scope);

    return normalizeExpense(updated);
  };

  // ==========================================
  // CREATE EMPLOYEE ACCOUNT
  // ==========================================

  const handleCreateEmployeeAccount = async (
    payload
  ) => {
    try {
      return await jsonRequest(
        "/api/auth/signup",
        "POST",
        {
          name:
            payload.name ||
            payload.full_name,

          email: payload.email,

          password: payload.password,

          dob: payload.dob,

          contact:
            payload.contact ||
            payload.phone,

          address: payload.address,

          deptName:
            payload.deptName ||
            payload.department,

          designation: payload.designation,

          joiningDate:
            payload.joiningDate ||
            payload.joining_date,
        },
        "Unable to create employee."
      );
    } catch (err) {
      if (err.status === 403) {
        throw new Error(
          "Only HR or Admin can create employee accounts."
        );
      }

      throw err;
    }
  };

  // ==========================================
  // INITIAL LOADING SCREEN
  // ==========================================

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

  // ==========================================
  // LANDING PAGE
  // ==========================================

  if (!currentUser && pathname === "/") {
    return (
      <LandingPage
        onExplore={() => navigate("/login")}
      />
    );
  }

  // ==========================================
  // LOGIN PAGE
  // ==========================================

  if (!currentUser || pathname === "/login") {
    return (
      <LoginPage
        onSubmit={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  // ==========================================
  // HR DASHBOARD
  // ==========================================

  if (
    pathname === "/hr" &&
    hasRole(currentUser, ["HR", "ADMIN"])
  ) {
    return (
      <HrDashboard
        data={hrData}
        loading={loading}
        error={error}

        onRetry={() =>
          loadHrDashboard("direct")
        }

        onLogout={handleLogout}

        onScopeChange={(scope) =>
          loadHrDashboard(scope)
        }

        onCreateEmployeeAccount={
          handleCreateEmployeeAccount
        }

        onReviewApproval={(payload) =>
          handleReviewApproval(payload, true)
        }

        onToggleOnboardingTask={
          handleToggleOnboardingTask
        }

        onInitiateOffboarding={
          handleInitiateOffboarding
        }

        onRecordReimbursement={
          handleRecordReimbursement
        }

        onUpdateProfile={
          handleUpdateProfile
        }
      />
    );
  }

  // ==========================================
  // MANAGER DASHBOARD
  // ==========================================

  if (
    pathname === "/manager" &&
    hasRole(
      currentUser,
      ["MANAGER", "HR", "ADMIN"]
    )
  ) {
    return (
      <ManagerDashboard
        data={managerData}
        loading={loading}
        error={error}

        onRetry={() =>
          loadManagerDashboard("direct")
        }

        onLogout={handleLogout}

        onScopeChange={(scope) =>
          loadManagerDashboard(scope)
        }

        onReviewApproval={
          handleReviewApproval
        }

        onSubmitLeave={
          handleSubmitLeave
        }

        onSubmitExpense={
          handleSubmitExpense
        }

        onUpdateProfile={
          handleUpdateProfile
        }

        onDownloadPayslip={(slip) =>
          printPayslip(
            slip,
            managerData?.manager ||
            managerData?.employee
          )
        }
      />
    );
  }

  // ==========================================
  // EMPLOYEE DASHBOARD
  // ==========================================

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
        printPayslip(
          slip,
          employeeData?.employee
        )
      }
    />
  );
}

export default App;