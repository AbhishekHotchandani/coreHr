import { useEffect, useMemo, useState } from "react";
import SignUpPage from "../components/SignUpPage";
import "../styles/EmployeeDashboard.css";
import "../styles/HrDashboard.css";

const PAGE_SIZE = 5;
const EXPENSE_ESCALATION_THRESHOLD = 25000;
const PENDING_APPROVAL_STATUSES = [
  "MANAGER_APPROVED",
  "PENDING",
  "PENDING_MANAGER",
  "PENDING_HR",
  "SUBMITTED",
  "QUEUED",
  "ESCALATED_TO_HR",
  "ESCALATED",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const TOP_MODE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "dashboard", label: "Dashboard" },
  { id: "calendar", label: "Calendar" },
];

const INNER_TABS = [
  { id: "approvals", label: "Request Approvals" },
  { id: "employees", label: "Employees" },
  { id: "create-account", label: "Create Account" },
  { id: "onboarding", label: "Onboarding" },
  { id: "offboarding", label: "Offboarding" },
  { id: "payroll", label: "Payroll" },
  { id: "expenses", label: "Expenses" },
  { id: "profile", label: "Profile" },
];

const Icons = {
  Logo: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" opacity="0.7" />
      <rect x="3" y="13" width="8" height="8" rx="2" opacity="0.7" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </svg>
  ),
  Menu: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  Overview: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  Approvals: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <polyline points="8 12 11 15 16 9" />
    </svg>
  ),
  Users: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  UserPlus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="16" y1="11" x2="22" y2="11" />
    </svg>
  ),
  Onboarding: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 11 12 14 22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  ),
  Offboarding: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Calendar: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Receipt: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <line x1="8" y1="9" x2="16" y2="9" />
      <line x1="8" y1="13" x2="14" y2="13" />
    </svg>
  ),
  Hierarchy: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="3" width="6" height="5" rx="1" />
      <rect x="3" y="16" width="6" height="5" rx="1" />
      <rect x="15" y="16" width="6" height="5" rx="1" />
      <path d="M12 8v4M6 16v-4h12v4" />
    </svg>
  ),
  Payslip: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="21" x2="21" y2="21" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <polyline points="5 6 12 3 19 6" />
      <line x1="6" y1="10" x2="6" y2="21" />
      <line x1="12" y1="10" x2="12" y2="21" />
      <line x1="18" y1="10" x2="18" y2="21" />
    </svg>
  ),
  Profile: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  ),
  Logout: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  ChevronRight: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  ChevronDown: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
};

const NAV_ITEMS = [
  { id: "overview", label: "Overview", Icon: Icons.Overview },
  { id: "approvals", label: "Request Approvals", Icon: Icons.Approvals },
  { id: "employees", label: "Employees", Icon: Icons.Users },
  { id: "create-account", label: "Create Account", Icon: Icons.UserPlus },
  { id: "onboarding", label: "Onboarding", Icon: Icons.Onboarding },
  { id: "offboarding", label: "Offboarding", Icon: Icons.Offboarding },
  { id: "payroll", label: "Payroll", Icon: Icons.Payslip },
  { id: "calendar", label: "Team Calendar", Icon: Icons.Calendar },
  { id: "expenses", label: "Expenses", Icon: Icons.Receipt },
  { id: "hierarchy", label: "Org Hierarchy", Icon: Icons.Hierarchy },
  { id: "profile", label: "Profile", Icon: Icons.Profile },
];

const getInitials = (name) => {
  if (!name || !String(name).trim()) return "—";
  return String(name)
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const toLocalIsoDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatTodayHeader = () =>
  new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatShortDate = (isoDate) => {
  if (!isoDate) return "—";
  const d = new Date(String(isoDate).split("T")[0] + "T00:00:00");
  if (Number.isNaN(d.getTime())) return String(isoDate);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatPayPeriod = (month, year) => {
  if (!month || !year) return "—";
  return new Date(year, month - 1, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
};

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "—";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

const getStatusBadgeClass = (status) => {
  const s = String(status || "").toUpperCase();
  if (["HR_APPROVED", "APPROVED", "FINALIZED", "COMPLETED", "ACTIVE", "REIMBURSED", "PAID"].includes(s)) {
    return "badge-success";
  }
  if (["PENDING", "PENDING_MANAGER", "PENDING_HR", "SUBMITTED", "QUEUED", "ESCALATED_TO_HR", "ESCALATED", "DRAFT", "PROCESSING"].includes(s)) {
    return "badge-warning";
  }
  if (["MANAGER_APPROVED", "NOTICE_PERIOD", "ON_LEAVE"].includes(s)) {
    return "badge-info";
  }
  if (["REJECTED", "CANCELLED"].includes(s)) {
    return "badge-danger";
  }
  return "badge-neutral";
};

const paginateRows = (rows, requestedPage, pageSize = PAGE_SIZE) => {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const startIndex = (page - 1) * pageSize;
  return {
    items: rows.slice(startIndex, startIndex + pageSize),
    page,
    totalPages,
    start: rows.length === 0 ? 0 : startIndex + 1,
    end: Math.min(startIndex + pageSize, rows.length),
    total: rows.length,
  };
};

const Pagination = ({ page, totalPages, start, end, total, onPageChange }) => {
  if (total === 0) return null;
  return (
    <div className="pagination-bar">
      <span className="pagination-info">
        Showing {start}–{end} of {total}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <span className="pagination-page">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

const buildMonthGrid = (year, monthIndex) => {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();
  const cells = [];
  for (let i = startWeekday - 1; i >= 0; i -= 1) {
    const d = new Date(year, monthIndex - 1, daysInPrevMonth - i);
    cells.push({ date: d, iso: toLocalIsoDate(d), isCurrentMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const d = new Date(year, monthIndex, day);
    cells.push({ date: d, iso: toLocalIsoDate(d), isCurrentMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const nextDay = cells.length - (startWeekday + daysInMonth) + 1;
    const d = new Date(year, monthIndex + 1, nextDay);
    cells.push({ date: d, iso: toLocalIsoDate(d), isCurrentMonth: false });
  }
  return cells;
};

const eventCoversDate = (startIso, endIso, targetIso) => {
  const s = String(startIso || "").split("T")[0];
  const e = String(endIso || startIso || "").split("T")[0];
  return Boolean(s && targetIso >= s && targetIso <= e);
};

const buildHierarchyTree = (rootUser, members) => {
  const byId = new Map();
  const childrenMap = new Map();
  const rootId = rootUser?.id ?? "__root__";
  const nodes = members.map((m) => ({ ...m, __nodeKey: m.id ?? m.email ?? m.full_name }));
  nodes.forEach((n) => {
    if (n.id !== undefined && n.id !== null) byId.set(n.id, n);
  });
  nodes.forEach((n) => {
    const hasParent =
      n.manager_id !== undefined &&
      n.manager_id !== null &&
      n.manager_id !== n.id &&
      (n.manager_id === rootId || byId.has(n.manager_id));
    const parentKey = hasParent ? n.manager_id : rootId;
    if (!childrenMap.has(parentKey)) childrenMap.set(parentKey, []);
    childrenMap.get(parentKey).push(n);
  });
  const attach = (key, depth, visited) =>
    (childrenMap.get(key) || [])
      .filter((item) => !visited.has(item.__nodeKey))
      .map((item) => {
        const nextVisited = new Set(visited);
        nextVisited.add(item.__nodeKey);
        return {
          ...item,
          __depth: depth,
          __children: attach(item.id ?? item.__nodeKey, depth + 1, nextVisited),
        };
      });
  return {
    __nodeKey: rootId,
    __isRoot: true,
    __depth: 0,
    full_name: rootUser?.full_name || "HR Admin",
    designation: rootUser?.designation || "Human Resources",
    __children: attach(rootId, 1, new Set([rootId])),
  };
};

const HrDashboard = ({
  data = null,
  loading = false,
  error = "",
  onRetry,
  onLogout,
  onScopeChange,
  onCreateEmployeeAccount,
  onReviewApproval,
  onToggleOnboardingTask,
  onAddOnboardingTask,
  onInitiateOffboarding,
  onRecordReimbursement,
  onUpdateSalary,
  onDownloadPayslip,
}) => {
  const safeData = useMemo(() => data || {}, [data]);
  const hrUser = useMemo(() => safeData.hr || safeData.employee || {}, [safeData]);
  const departmentName = hrUser.department?.department_name || "Human Resources";
  const displayName = hrUser.full_name?.trim() || "HR Admin";
  const todayIso = toLocalIsoDate();

  const employees = useMemo(() => {
    const rows = Array.isArray(safeData.employees)
      ? safeData.employees
      : Array.isArray(safeData.teamMembers)
      ? safeData.teamMembers
      : [];

    return rows.map((row) => ({
      ...row,
      full_name: row.full_name ?? row.fullName,
      department_name: row.department_name ?? row.departmentName,
      employee_code: row.employee_code ?? row.employeeCode,
      manager_id: row.manager_id ?? row.managerId,
      manager_name: row.manager_name ?? row.managerName,
      department_id: row.department_id ?? row.departmentId,
      joining_date: row.joining_date ?? row.joiningDate,
      employment_status: row.employment_status ?? row.employmentStatus ?? row.presence_status,
      presence_status: row.employment_status ?? row.employmentStatus ?? row.presence_status,
    }));
  }, [safeData]);

  // HR's own payslips
  const myPayslips = useMemo(
    () =>
      Array.isArray(safeData.myPayslips)
        ? safeData.myPayslips
        : Array.isArray(safeData.payslips)
        ? safeData.payslips
        : [],
    [safeData]
  );

  // Employee salaries list (supports employeeSalaries, payrollRuns, or salaries)
  const baseEmployeeSalaries = useMemo(
    () =>
      Array.isArray(safeData.employeeSalaries)
        ? safeData.employeeSalaries
        : Array.isArray(safeData.payrollRuns)
        ? safeData.payrollRuns
        : Array.isArray(safeData.salaries)
        ? safeData.salaries
        : [],
    [safeData]
  );

  const [activeView, setActiveView] = useState("overview");
  const [innerTab, setInnerTab] = useState("approvals");
  const [payrollMode, setPayrollMode] = useState("employees"); // "employees" | "mine"
  const [scope, setScope] = useState("direct");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters & search
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [approvalSearch, setApprovalSearch] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [onboardingSearch, setOnboardingSearch] = useState("");
  const [offboardingSearch, setOffboardingSearch] = useState("");
  const [salarySearch, setSalarySearch] = useState("");

  // Pagination
  const [approvalsPage, setApprovalsPage] = useState(1);
  const [employeesPage, setEmployeesPage] = useState(1);
  const [onboardingPage, setOnboardingPage] = useState(1);
  const [offboardingPage, setOffboardingPage] = useState(1);
  const [salariesPage, setSalariesPage] = useState(1);
  const [myPayslipsPage, setMyPayslipsPage] = useState(1);

  // Calendar & Tree
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [collapsedNodes, setCollapsedNodes] = useState({});

  // Drawer & Modals
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [salaryModalRecord, setSalaryModalRecord] = useState(null);
  const [editingSalary, setEditingSalary] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // "review" | "add_task" | "view_salary" | "edit_salary" | "logout" | null
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState("");
  const [taskForm, setTaskForm] = useState({ employee_name: "", task_name: "", due: "" });

  // Optimistic / session mutations
  const [createdAccounts, setCreatedAccounts] = useState([]);
  const [approvalOverrides, setApprovalOverrides] = useState({});
  const [addedOnboardingTasks, setAddedOnboardingTasks] = useState([]);
  const [salaryOverrides, setSalaryOverrides] = useState({});
  const [bannerMsg, setBannerMsg] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const allEmployees = useMemo(() => {
    const mappedCreated = createdAccounts.map((acc, i) => ({
      id: acc.id ?? `new-${i}`,
      full_name: acc.full_name,
      email: acc.email,
      designation: acc.designation || acc.role || "Employee",
      department_name: acc.department_name || departmentName,
      presence_status: "ACTIVE",
      is_direct_report: true,
    }));
    return [...mappedCreated, ...employees];
  }, [createdAccounts, employees, departmentName]);

  const scopedEmployees = useMemo(
    () =>
      scope === "direct"
        ? allEmployees.filter((e) => (typeof e.is_direct_report === "boolean" ? e.is_direct_report : true))
        : allEmployees,
    [allEmployees, scope]
  );

  const filteredEmployees = useMemo(() => {
    const q = employeeSearch.trim().toLowerCase();
    if (!q) return scopedEmployees;
    return scopedEmployees.filter((e) =>
      [e.full_name, e.email, e.designation, e.department_name, e.presence_status]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [scopedEmployees, employeeSearch]);

  const employeeSalaries = useMemo(() => {
    const merged = baseEmployeeSalaries.map((row) =>
      salaryOverrides[row.id] ? { ...row, ...salaryOverrides[row.id] } : row
    );
    const q = salarySearch.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter((r) =>
      [r.employee_name, r.employee_email, r.department_name, r.status]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [baseEmployeeSalaries, salaryOverrides, salarySearch]);

  const findSalaryForEmployee = (emp) => {
    if (!emp) return null;
    const match = employeeSalaries.find(
      (s) =>
        (emp.id !== undefined &&
          s.employee_id !== undefined &&
          String(s.employee_id) === String(emp.id)) ||
        (emp.email &&
          s.employee_email &&
          String(s.employee_email).toLowerCase() === String(emp.email).toLowerCase()) ||
        (emp.full_name &&
          s.employee_name &&
          String(s.employee_name).toLowerCase() === String(emp.full_name).toLowerCase())
    );
    if (match) return match;

    const gross = emp.gross_pay ?? emp.base_salary ?? emp.ctc ?? null;
    const deductions = emp.deductions ?? 0;
    const net = emp.net_pay ?? (gross !== null ? Math.max(0, Number(gross) - Number(deductions)) : null);
    if (gross === null && net === null) return null;

    return {
      id: `emp-sal-${emp.id ?? emp.email ?? emp.full_name}`,
      employee_id: emp.id,
      employee_name: emp.full_name,
      employee_email: emp.email,
      department_name: emp.department_name || departmentName,
      gross_pay: gross,
      deductions,
      net_pay: net,
      status: "ACTIVE",
    };
  };

  const openEmployeeSalaryModal = (emp) => {
    const record = findSalaryForEmployee(emp) || {
      id: `emp-sal-${emp.id ?? emp.email ?? emp.full_name}`,
      employee_id: emp.id,
      employee_name: emp.full_name,
      employee_email: emp.email,
      department_name: emp.department_name || departmentName,
      gross_pay: null,
      deductions: null,
      net_pay: null,
      status: "NOT_AVAILABLE",
    };
    setSalaryModalRecord(record);
    setActiveModal("view_salary");
  };

  const unifiedApprovals = useMemo(() => {
    const wrap = (rows, kind) =>
      (Array.isArray(rows) ? rows : []).map((row) => {
        const key = `${kind}:${row.id}`;
        return { ...row, __kind: kind, __key: key, ...(approvalOverrides[key] || {}) };
      });

    const combined = [
      ...wrap(safeData.teamLeaveApprovals, "leave"),
      ...wrap(safeData.teamExpenseApprovals, "expense"),
      ...wrap(safeData.teamResignationApprovals, "resignation"),
    ];

    const q = approvalSearch.trim().toLowerCase();
    return combined.filter((item) => {
      if (approvalFilter !== "all" && item.__kind !== approvalFilter) return false;
      if (!q) return true;
      return [item.employee_name, item.leave_type, item.category, item.reason_category, item.status]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [safeData, approvalOverrides, approvalFilter, approvalSearch]);

  const pendingApprovals = useMemo(
    () =>
      unifiedApprovals.filter((r) =>
        PENDING_APPROVAL_STATUSES.includes(String(r.status || "").toUpperCase())
      ),
    [unifiedApprovals]
  );

  const onboardingQueue = useMemo(() => {
    const base = Array.isArray(safeData.onboardingQueue) ? safeData.onboardingQueue : [];
    const merged = [...addedOnboardingTasks, ...base];
    const q = onboardingSearch.trim().toLowerCase();
    return q
      ? merged.filter((r) =>
          [r.employee_name, r.department_name, r.task_name, r.status]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(q)
        )
      : merged;
  }, [safeData, addedOnboardingTasks, onboardingSearch]);

  const offboardingQueue = useMemo(() => {
    const base = Array.isArray(safeData.offboardingQueue) ? safeData.offboardingQueue : [];
    const merged = base;
    const q = offboardingSearch.trim().toLowerCase();
    return q
      ? merged.filter((r) =>
          [r.employee_name, r.department_name, r.task_name, r.status]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(q)
        )
      : merged;
  }, [safeData, offboardingSearch]);

  const calendarEvents = useMemo(() => {
    if (Array.isArray(safeData.teamCalendarEvents)) return safeData.teamCalendarEvents;
    return unifiedApprovals.filter(
      (r) => r.__kind === "leave" && !["REJECTED", "CANCELLED"].includes(String(r.status || "").toUpperCase())
    );
  }, [safeData, unifiedApprovals]);

  const monthCells = useMemo(
    () => buildMonthGrid(calendarMonth.year, calendarMonth.month),
    [calendarMonth]
  );

  const hierarchyTree = useMemo(
    () => buildHierarchyTree(hrUser, allEmployees),
    [hrUser, allEmployees]
  );

  const approvalsPagination = paginateRows(unifiedApprovals, approvalsPage);
  const employeesPagination = paginateRows(filteredEmployees, employeesPage);
  const onboardingPagination = paginateRows(onboardingQueue, onboardingPage);
  const offboardingPagination = paginateRows(offboardingQueue, offboardingPage);
  const salariesPagination = paginateRows(employeeSalaries, salariesPage);
  const myPayslipsPagination = paginateRows(myPayslips, myPayslipsPage);

  const totalSalaryNet = employeeSalaries.reduce(
    (sum, r) => sum + (Number(r.net_pay) || 0),
    0
  );

  const isTopModeView = ["overview", "dashboard", "calendar"].includes(activeView);
  const activeNavId = activeView === "dashboard" ? "overview" : activeView;
  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeView)?.label || "HR Portal";

  const navigate = (viewId) => {
    setActiveView(viewId);
    setSidebarOpen(false);
  };

  const handleScopeSwitch = (nextScope) => {
    setScope(nextScope);
    setEmployeesPage(1);
    if (typeof onScopeChange === "function") onScopeChange(nextScope);
  };

  const handleAccountCreated = async (payload) => {
    if (typeof onCreateEmployeeAccount === "function") {
      const created = await onCreateEmployeeAccount(payload);
      setCreatedAccounts((prev) => [created || payload, ...prev]);
      setBannerMsg(`Created employee account for ${payload.full_name || payload.email}.`);
      return created;
    }
    throw new Error("Employee account creation API is not connected yet.");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    const { item, decision } = reviewTarget;
    if (decision === "REJECT" && !reviewRemarks.trim()) {
      setFormError("Provide a reason when rejecting a request.");
      return;
    }
    try {
      setIsSubmitting(true);

      if (typeof onReviewApproval !== "function") {
        throw new Error("Approval API is not connected.");
      }

   const updated = await onReviewApproval({
  type: item.__kind,
  id: item.id,
  decision,
  expectedStatus: String(item.status || "")
    .trim()
    .toUpperCase(),
  remarks: reviewRemarks.trim() || null,
});

      if (!updated?.status) {
        throw new Error("The server did not return an approval status.");
      }

      setApprovalOverrides((prev) => ({
        ...prev,
        [item.__key]: { status: updated.status },
      }));
      setBannerMsg(decision === "REJECT" ? "Request rejected." : "Request approved.");
      setActiveModal(null);
      setReviewTarget(null);
    } catch (err) {
      setFormError(err.message || "Could not process approval.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleOnboarding = async (row) => {
    const nextStatus =
      String(row.status || "").toUpperCase() === "COMPLETED"
        ? "PENDING"
        : "COMPLETED";

    try {
      setIsSubmitting(true);

      if (typeof onToggleOnboardingTask !== "function") {
        throw new Error("Checklist API is not connected.");
      }

      await onToggleOnboardingTask(row, nextStatus, scope);
      setBannerMsg(
        nextStatus === "COMPLETED"
          ? "Checklist task completed successfully."
          : "Checklist task reopened successfully."
      );
    } catch (err) {
      setBannerMsg(err.message || "Failed to update checklist task.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOffboard = async (employee) => {
    const reason = window.prompt("Enter the reason for offboarding:");
    if (!reason?.trim()) return;

    try {
      setIsSubmitting(true);

      if (typeof onInitiateOffboarding !== "function") {
        throw new Error("Offboarding API is not connected.");
      }

      await onInitiateOffboarding(employee.id, reason.trim(), scope);
      setBannerMsg("Offboarding initiated successfully.");
    } catch (err) {
      setBannerMsg(err.message || "Failed to initiate offboarding.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleReimburse = async (claim) => {
  if (String(claim.status).toUpperCase() !== "APPROVED") {
    return;
  }

  const paymentReference = window.prompt(
    "Enter the reference of the actual completed payment:"
  );

  if (!paymentReference?.trim()) return;

  const paymentDate = window.prompt(
    "Enter the actual payment date (YYYY-MM-DD):",
    toLocalIsoDate()
  );

  if (!paymentDate?.trim()) return;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate.trim())) {
    setBannerMsg("Enter the payment date as YYYY-MM-DD.");
    return;
  }

  const confirmed = window.confirm(
    `Confirm that ${formatCurrency(claim.amount)} has already been paid. This records the payment; it does not transfer money.`
  );

  if (!confirmed) return;

  try {
    setIsSubmitting(true);

    if (typeof onRecordReimbursement !== "function") {
      throw new Error("Reimbursement API is not connected.");
    }

    await onRecordReimbursement(
      claim.id,
      paymentDate.trim(),
      paymentReference.trim(),
      scope
    );

    setBannerMsg(
      "Reimbursement payment recorded successfully."
    );
  } catch (err) {
    setBannerMsg(
      err.message || "Unable to record reimbursement."
    );
  } finally {
    setIsSubmitting(false);
  }
};

  const handleAddTaskSubmit = async (e) => {
    e.preventDefault();
    const task = {
      id: `onb-${Date.now()}`,
      employee_name: taskForm.employee_name.trim(),
      department_name: departmentName,
      task_name: taskForm.task_name.trim(),
      due: taskForm.due || "—",
      status: "PENDING",
      progress: 0,
    };
    setIsSubmitting(true);
    try {
      if (typeof onAddOnboardingTask !== "function") {
        throw new Error("Custom onboarding task API is not connected.");
      }
      await onAddOnboardingTask(task);
      setAddedOnboardingTasks((prev) => [task, ...prev]);
      setBannerMsg(`Added onboarding task for ${task.employee_name}.`);
      setActiveModal(null);
    } catch (err) {
      setBannerMsg(err.message || "Unable to add task.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveSalarySubmit = async (e) => {
    e.preventDefault();
    if (!editingSalary) return;
    const gross = Number(editingSalary.gross_pay) || 0;
    const deductions = Number(editingSalary.deductions) || 0;
    const net = Math.max(0, gross - deductions);
    const updated = {
      gross_pay: gross,
      deductions,
      net_pay: net,
      status: editingSalary.status || "FINALIZED",
    };
    setIsSubmitting(true);
    try {
      if (typeof onUpdateSalary !== "function") {
        throw new Error("Salary update API is not connected.");
      }
      await onUpdateSalary(editingSalary.id, updated);
      setSalaryOverrides((prev) => ({ ...prev, [editingSalary.id]: updated }));
      setBannerMsg(`Updated salary for ${editingSalary.employee_name}.`);
      setEditingSalary(null);
      setActiveModal(null);
    } catch (err) {
      setBannerMsg(err.message || "Failed to update salary.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderApprovalsTable = (rows) => {
    if (rows.length === 0) return <div className="empty-state">No requests match the filter.</div>;
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Type</th>
              <th>Details</th>
              <th className="cell-center">Status</th>
              <th className="cell-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const isPending = PENDING_APPROVAL_STATUSES.includes(String(item.status || "").toUpperCase());
              const escalates = item.__kind === "expense" && Number(item.amount) > EXPENSE_ESCALATION_THRESHOLD;
              return (
                <tr key={item.__key}>
                  <td>
                    <div className="font-semibold text-main">{item.employee_name || "Employee"}</div>
                    <div className="text-xs text-muted">{item.department_name || "—"}</div>
                  </td>
                  <td><span className="badge badge-neutral">{item.__kind}</span></td>
                  <td>
                    <div className="font-medium">
                      {item.__kind === "leave"
                        ? `${item.leave_type || "Leave"} · ${item.total_days || 1}d`
                        : item.__kind === "expense"
                        ? `${item.category || "Expense"} · ${formatCurrency(item.amount)}`
                        : `Exit · LWD ${formatShortDate(item.requested_last_working_day)}`}
                    </div>
                    {item.__kind === "leave" && item.teamConflict && (
                      <div className="text-xs">
                        <span className="badge badge-warning">
                          Team overlap: {item.teamConflictCount}
                        </span>
                      </div>
                    )}
                    {escalates && <span className="hr-escalation-pill">&gt; ₹25,000 HR</span>}
                  </td>
                  <td className="cell-center">
                    <span className={`badge ${getStatusBadgeClass(item.status)}`}>{item.status}</span>
                  </td>
                  <td className="cell-right">
                    {isPending ? (
                      <div className="hr-row-actions">
                        <button
                          type="button"
                          className="btn btn-sm hr-btn-approve"
                          onClick={() => {
                            setFormError("");
                            setReviewRemarks("");
                            setReviewTarget({ item, decision: "APPROVE" });
                            setActiveModal("review");
                          }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => {
                            setFormError("");
                            setReviewRemarks("");
                            setReviewTarget({ item, decision: "REJECT" });
                            setActiveModal("review");
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted">Reviewed</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderEmployeesTable = (rows) => {
    if (rows.length === 0) return <div className="empty-state">No employees found.</div>;
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Role</th>
              <th>Department</th>
              <th className="cell-center">Status</th>
              <th className="cell-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((emp, idx) => (
              <tr key={emp.id ?? emp.email ?? idx}>
                <td>
                  <div className="font-semibold text-main">{emp.full_name}</div>
                  <div className="text-xs text-muted">{emp.email || "—"}</div>
                </td>
                <td>{emp.designation || "—"}</td>
                <td>{emp.department_name || departmentName}</td>
                <td className="cell-center">
                  <span className={`badge ${getStatusBadgeClass(emp.presence_status || "ACTIVE")}`}>
                    {emp.presence_status || "ACTIVE"}
                  </span>
                </td>
                <td className="cell-right">
                  <div className="hr-row-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => openEmployeeSalaryModal(emp)}
                    >
                      View Salary
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setSelectedEmployee(emp)}
                    >
                      Inspect
                    </button>
                    {Number.isInteger(Number(emp.id)) &&
                      Number(emp.id) > 0 &&
                      ["ACTIVE", "ONBOARDING"].includes(
                        String(emp.employment_status ?? emp.presence_status ?? "").toUpperCase()
                      ) && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          disabled={isSubmitting}
                          onClick={() => handleOffboard(emp)}
                        >
                          Offboard
                        </button>
                      )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderEmployeeSalariesTable = (rows) => {
    if (rows.length === 0) return <div className="empty-state">No employee salary records found.</div>;
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Period</th>
              <th className="cell-right">Gross</th>
              <th className="cell-right">Deductions</th>
              <th className="cell-right">Net Salary</th>
              <th className="cell-center">Status</th>
              <th className="cell-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <div className="font-semibold text-main">{row.employee_name}</div>
                  <div className="text-xs text-muted">{row.department_name || "—"}</div>
                </td>
                <td className="cell-nowrap">{formatPayPeriod(row.month, row.year)}</td>
                <td className="cell-right cell-nowrap">{formatCurrency(row.gross_pay)}</td>
                <td className="cell-right cell-nowrap">{formatCurrency(row.deductions)}</td>
                <td className="cell-right cell-nowrap font-semibold">{formatCurrency(row.net_pay)}</td>
                <td className="cell-center">
                  <span className={`badge ${getStatusBadgeClass(row.status)}`}>{row.status || "ACTIVE"}</span>
                </td>
                <td className="cell-right">
                  <div className="hr-row-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setSalaryModalRecord(row);
                        setActiveModal("view_salary");
                      }}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingSalary({ ...row });
                        setActiveModal("edit_salary");
                      }}
                    >
                      Edit
                    </button>
                    {typeof onDownloadPayslip === "function" && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => onDownloadPayslip(row)}
                      >
                        PDF
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderMyPayslipsTable = (rows) => {
    if (rows.length === 0) return <div className="empty-state">No personal payslips available.</div>;
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Period</th>
              <th className="cell-right">Gross</th>
              <th className="cell-right">Deductions</th>
              <th className="cell-right">Net Pay</th>
              <th className="cell-center">Status</th>
              <th className="cell-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((slip) => (
              <tr key={slip.id}>
                <td className="font-medium">{formatPayPeriod(slip.month, slip.year)}</td>
                <td className="cell-right cell-nowrap">{formatCurrency(slip.gross_pay)}</td>
                <td className="cell-right cell-nowrap">{formatCurrency(slip.deductions)}</td>
                <td className="cell-right cell-nowrap font-semibold">{formatCurrency(slip.net_pay)}</td>
                <td className="cell-center">
                  <span className={`badge ${getStatusBadgeClass(slip.status)}`}>{slip.status || "PAID"}</span>
                </td>
                <td className="cell-right">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onDownloadPayslip?.(slip)}
                  >
                    PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderPayrollSection = () => (
    <div className="flex-col gap-md">
      <div className="hr-toolbar">
        <div className="hr-segmented-tabs" role="tablist" aria-label="Payroll view">
          <button
            type="button"
            role="tab"
            aria-selected={payrollMode === "employees"}
            className={`hr-segment-btn ${payrollMode === "employees" ? "active" : ""}`}
            onClick={() => setPayrollMode("employees")}
          >
            Employee Salaries ({employeeSalaries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={payrollMode === "mine"}
            className={`hr-segment-btn ${payrollMode === "mine" ? "active" : ""}`}
            onClick={() => setPayrollMode("mine")}
          >
            My Payslips ({myPayslips.length})
          </button>
        </div>

        {payrollMode === "employees" && (
          <input
            type="search"
            className="form-input hr-search-input"
            placeholder="Search employee salary..."
            value={salarySearch}
            onChange={(e) => {
              setSalarySearch(e.target.value);
              setSalariesPage(1);
            }}
          />
        )}
      </div>

      {payrollMode === "employees" ? (
        <>
          <div className="hr-kpi-strip">
            <div className="kpi-card">
              <span className="kpi-label">Employees on Payroll</span>
              <div className="kpi-value-wrap">
                <span className="kpi-value">{employeeSalaries.length}</span>
              </div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Total Net Salaries</span>
              <div className="kpi-value-wrap">
                <span className="kpi-value">{formatCurrency(totalSalaryNet)}</span>
              </div>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">My Latest Net Pay</span>
              <div className="kpi-value-wrap">
                <span className="kpi-value">
                  {myPayslips[0] ? formatCurrency(myPayslips[0].net_pay) : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            {renderEmployeeSalariesTable(salariesPagination.items)}
            <Pagination {...salariesPagination} onPageChange={setSalariesPage} />
          </div>
        </>
      ) : (
        <div className="card">
          {renderMyPayslipsTable(myPayslipsPagination.items)}
          <Pagination {...myPayslipsPagination} onPageChange={setMyPayslipsPage} />
        </div>
      )}
    </div>
  );

  const renderOnboardingTable = (rows, emptyLabel = "No onboarding tasks found.") => {
    if (rows.length === 0) return <div className="empty-state">{emptyLabel}</div>;
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Task</th>
              <th>Due</th>
              <th>Progress</th>
              <th className="cell-center">Status</th>
              <th className="cell-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const done = String(row.status || "").toUpperCase() === "COMPLETED";
              return (
                <tr key={row.id}>
                  <td className="font-semibold">{row.employee_name}</td>
                  <td>{row.task_name}</td>
                  <td className="cell-nowrap">{row.due || "—"}</td>
                  <td>
                    <div className="hr-progress-track">
                      <div className="hr-progress-fill" style={{ width: `${done ? 100 : row.progress ?? 0}%` }} />
                    </div>
                  </td>
                  <td className="cell-center">
                    <span className={`badge ${getStatusBadgeClass(row.status)}`}>{row.status || "PENDING"}</span>
                  </td>
                  <td className="cell-right">
                    <button type="button" className="btn btn-outline btn-sm" disabled={isSubmitting} onClick={() => handleToggleOnboarding(row)}>
                      {done ? "Reopen" : "Complete"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderOffboardingTable = (rows) =>
    renderOnboardingTable(rows, "No offboarding tasks found.");
  const renderExpensePaymentsTable = (rows) => {
  if (!rows.length) {
    return (
      <div className="empty-state">
        No expense claims found.
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Expense</th>
            <th className="cell-right">Amount</th>
            <th>Receipt</th>
            <th>Status</th>
            <th>Payment Details</th>
            <th className="cell-right">Action</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((claim) => (
            <tr key={claim.id}>
              <td>
                <div className="font-semibold">
                  {claim.employee_name || "—"}
                </div>

                <div className="text-xs text-muted">
                  {claim.department_name || "—"}
                </div>
              </td>

              <td>
                <div>{claim.category}</div>

                <div className="text-xs text-muted">
                  {formatShortDate(claim.expense_date)}
                </div>

                {claim.description && (
                  <div className="text-xs text-muted">
                    {claim.description}
                  </div>
                )}
              </td>

              <td className="cell-right">
                {formatCurrency(claim.amount)}
              </td>

              <td>
                {claim.receipt_url ? (
                  <a
                    href={claim.receipt_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Receipt
                  </a>
                ) : (
                  "—"
                )}
              </td>

              <td>
                <span
                  className={`badge ${getStatusBadgeClass(
                    claim.status
                  )}`}
                >
                  {claim.status}
                </span>
              </td>

              <td>
                {claim.payment_reference || "—"}

                {claim.payment_date && (
                  <div className="text-xs text-muted">
                    {formatShortDate(claim.payment_date)}
                  </div>
                )}

                {claim.paid_amount != null && (
                  <div className="text-xs text-muted">
                    {formatCurrency(claim.paid_amount)}
                  </div>
                )}
              </td>

              <td className="cell-right">
                {String(claim.status).toUpperCase() ===
                "APPROVED" ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={isSubmitting}
                    onClick={() => handleReimburse(claim)}
                  >
                    Record Payment
                  </button>
                ) : (
                  <span className="text-xs text-muted">
                    —
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

  const renderTreeNode = (node) => {
    const hasChildren = node.__children && node.__children.length > 0;
    const isCollapsed = Boolean(collapsedNodes[node.__nodeKey]);
    return (
      <div key={node.__nodeKey}>
        <div className={`hr-tree-node ${node.__isRoot ? "is-root" : ""}`}>
          {hasChildren ? (
            <button
              type="button"
              className="hr-tree-toggle"
              onClick={() => setCollapsedNodes((p) => ({ ...p, [node.__nodeKey]: !p[node.__nodeKey] }))}
            >
              {isCollapsed ? <Icons.ChevronRight /> : <Icons.ChevronDown />}
            </button>
          ) : (
            <span className="hr-tree-toggle-spacer" />
          )}
          <button
            type="button"
            className="hr-tree-main"
            disabled={node.__isRoot}
            onClick={() => !node.__isRoot && setSelectedEmployee(node)}
          >
            <div className={`avatar ${node.__isRoot ? "avatar-navy" : ""}`}>{getInitials(node.full_name)}</div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-main">{node.full_name}</div>
              <div className="text-xs text-muted">{node.designation || "—"}</div>
            </div>
          </button>
        </div>
        {hasChildren && !isCollapsed && (
          <div className="hr-tree-children">{node.__children.map(renderTreeNode)}</div>
        )}
      </div>
    );
  };

  return (
    <div className="app-shell">
      <div className={`sidebar-overlay ${sidebarOpen ? "is-open" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`sidebar ${sidebarCollapsed ? "is-collapsed" : ""} ${sidebarOpen ? "is-open" : ""}`}>
        <div className="sidebar-inner">
          <div className="sidebar-brand">
            <div className="sidebar-logo"><Icons.Logo /></div>
            <span className="sidebar-brand-name">CoreHR</span>
          </div>

          <nav className="sidebar-nav" aria-label="HR navigation">
            {NAV_ITEMS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`sidebar-link ${activeNavId === id ? "active" : ""}`}
                onClick={() => navigate(id)}
              >
                <Icon />
                <span>{label}</span>
                {id === "approvals" && pendingApprovals.length > 0 && (
                  <span className="hr-sidebar-count">{pendingApprovals.length}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="flex items-center gap-sm min-w-0">
              <div className="avatar">{getInitials(hrUser.full_name)}</div>
              <div className="min-w-0">
                <div className="sidebar-user-name">{displayName}</div>
                <div className="sidebar-user-meta">{departmentName}</div>
              </div>
            </div>
            <button type="button" className="sidebar-logout-btn" onClick={() => setActiveModal("logout")}>
              <Icons.Logout />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-inner">
            <div className="hr-topbar-left">
              <button
                type="button"
                className="sidebar-toggle-btn"
                onClick={() => (window.innerWidth <= 900 ? setSidebarOpen((p) => !p) : setSidebarCollapsed((p) => !p))}
              >
                <Icons.Menu />
              </button>
              {isTopModeView ? (
                <div className="hr-topbar-modes" role="tablist">
                  {TOP_MODE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeView === tab.id}
                      className={`hr-mode-tab ${activeView === tab.id ? "active" : ""}`}
                      onClick={() => navigate(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              ) : (
                <h1 className="topbar-title">{activeNavLabel}</h1>
              )}
            </div>

            <div className="hr-topbar-right">
              <div className="hr-scope-toggle" role="group">
                <button type="button" className={`hr-scope-btn ${scope === "direct" ? "active" : ""}`} onClick={() => handleScopeSwitch("direct")}>
                  Direct
                </button>
                <button type="button" className={`hr-scope-btn ${scope === "subtree" ? "active" : ""}`} onClick={() => handleScopeSwitch("subtree")}>
                  All ({allEmployees.length})
                </button>
              </div>
              <div className="topbar-user">
                <div className="avatar avatar-sm">{getInitials(hrUser.full_name)}</div>
                <span className="topbar-user-name">{displayName}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="main-content">
          {bannerMsg && (
            <div className="alert alert-success mb-md items-center" role="status">
              <Icons.CheckCircle />
              <span>{bannerMsg}</span>
              <button type="button" className="alert-dismiss" onClick={() => setBannerMsg("")}>×</button>
            </div>
          )}

          {loading ? (
            <div className="state-panel"><span className="spinner" /><p className="text-sm text-muted">Loading HR portal...</p></div>
          ) : error ? (
            <div className="state-panel">
              <p className="text-base font-semibold text-danger">{error}</p>
              {typeof onRetry === "function" && <button type="button" className="btn btn-outline btn-sm mt-sm" onClick={onRetry}>Retry</button>}
            </div>
          ) : (
            <>
              {activeView === "overview" && (
                <>
                  <div className="hr-overview-banner">
                    <span className="hr-banner-meta">{formatTodayHeader()} · {departmentName}</span>
                    <div className="hr-banner-actions">
                      <span className="hr-banner-pill">Employees: {allEmployees.length}</span>
                      <span className="hr-banner-pill">Approvals: {pendingApprovals.length}</span>
                    </div>
                  </div>

                  <div className="hr-overview-grid">
                    <div className="hr-left-rail">
                      <div className="card hr-profile-card">
                        <div className="hr-profile-avatar-wrap">
                          <div className="hr-profile-avatar">{getInitials(hrUser.full_name)}</div>
                        </div>
                        <div className="hr-profile-name">{displayName}</div>
                        <div className="hr-profile-role">{hrUser.designation || "HR Operations"}</div>
                        <div className="hr-quick-stack">
                          <button type="button" className="btn btn-primary w-full" onClick={() => setInnerTab("create-account")}>
                            + Create Employee Account
                          </button>
                          <button type="button" className="btn btn-outline w-full" onClick={() => setInnerTab("approvals")}>
                            Request Approvals ({pendingApprovals.length})
                          </button>
                        </div>
                      </div>

                      <div className="card">
                        <div className="card-header">
                          <h3 className="card-title">Employees</h3>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate("employees")}>All</button>
                        </div>
                        <div className="card-padded">
                          <div className="hr-rail-list">
                            {scopedEmployees.slice(0, PAGE_SIZE).map((emp, idx) => (
                              <button key={emp.id ?? idx} type="button" className="hr-reportee-btn" onClick={() => setSelectedEmployee(emp)}>
                                <div className="avatar avatar-sm">{getInitials(emp.full_name)}</div>
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-main">{emp.full_name}</div>
                                  <div className="text-xs text-muted">{emp.designation || "—"}</div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <section className="card hr-portal-card">
                      <div className="hr-subtabs" role="tablist">
                        {INNER_TABS.map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={innerTab === tab.id}
                            className={`hr-subtab ${innerTab === tab.id ? "active" : ""}`}
                            onClick={() => setInnerTab(tab.id)}
                          >
                            <span>{tab.label}</span>
                            {tab.id === "approvals" && pendingApprovals.length > 0 && (
                              <span className="hr-subtab-pill">{pendingApprovals.length}</span>
                            )}
                          </button>
                        ))}
                      </div>

                      <div className="hr-portal-body">
                        {innerTab === "approvals" && (
                          <div className="flex-col gap-md">
                            <div className="hr-toolbar">
                              <div className="hr-filter-chips">
                                {[["all", "All"], ["leave", "Leaves"], ["expense", "Expenses"], ["resignation", "Resignations"]].map(([id, label]) => (
                                  <button key={id} type="button" className={`hr-chip ${approvalFilter === id ? "active" : ""}`} onClick={() => { setApprovalFilter(id); setApprovalsPage(1); }}>
                                    {label}
                                  </button>
                                ))}
                              </div>
                              <input type="search" className="form-input hr-search-input" placeholder="Search requests..." value={approvalSearch} onChange={(e) => setApprovalSearch(e.target.value)} />
                            </div>
                            <div className="card">
                              {renderApprovalsTable(approvalsPagination.items)}
                              <Pagination {...approvalsPagination} onPageChange={setApprovalsPage} />
                            </div>
                          </div>
                        )}

                        {innerTab === "employees" && (
                          <div className="flex-col gap-md">
                            <div className="hr-toolbar">
                              <input type="search" className="form-input hr-search-input" placeholder="Search employees..." value={employeeSearch} onChange={(e) => setEmployeeSearch(e.target.value)} />
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => setInnerTab("create-account")}>+ Create Account</button>
                            </div>
                            <div className="card">
                              {renderEmployeesTable(employeesPagination.items)}
                              <Pagination {...employeesPagination} onPageChange={setEmployeesPage} />
                            </div>
                          </div>
                        )}

                        {innerTab === "create-account" && (
                          <div className="hr-signup-embed">
                            <div className="card card-padded">
                              <SignUpPage embedded onSubmit={handleAccountCreated} />
                            </div>
                            <div className="card card-padded">
                              <h3 className="card-title mb-sm">Created This Session ({createdAccounts.length})</h3>
                              {createdAccounts.length === 0 ? (
                                <p className="text-sm text-muted">New accounts appear here after creation.</p>
                              ) : (
                                createdAccounts.map((acc, i) => (
                                  <div key={acc.id ?? i} className="list-row flex-between text-sm">
                                    <div>
                                      <div className="font-semibold">{acc.full_name}</div>
                                      <div className="text-xs text-muted">{acc.email}</div>
                                    </div>
                                    <span className="badge badge-success">CREATED</span>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}

                        {innerTab === "onboarding" && (
                          <div className="flex-col gap-md">
                            <div className="hr-toolbar">
                              <input type="search" className="form-input hr-search-input" placeholder="Search onboarding..." value={onboardingSearch} onChange={(e) => setOnboardingSearch(e.target.value)} />
                              {typeof onAddOnboardingTask === "function" && (<button type="button" className="btn btn-primary btn-sm" onClick={() => { setTaskForm({ employee_name: "", task_name: "", due: "" }); setActiveModal("add_task"); }}>+ Add Task</button>)}
                            </div>
                            <div className="card">
                              {renderOnboardingTable(onboardingPagination.items)}
                              <Pagination {...onboardingPagination} onPageChange={setOnboardingPage} />
                            </div>
                          </div>
                        )}

                        {innerTab === "offboarding" && (
                          <div className="flex-col gap-md">
                            <div className="hr-toolbar">
                              <input type="search" className="form-input hr-search-input" placeholder="Search offboarding..." value={offboardingSearch} onChange={(e) => setOffboardingSearch(e.target.value)} />
                            </div>
                            <div className="card">
                              {renderOffboardingTable(offboardingPagination.items)}
                              <Pagination {...offboardingPagination} onPageChange={setOffboardingPage} />
                            </div>
                          </div>
                        )}

                        {innerTab === "payroll" && renderPayrollSection()}

                        {innerTab === "expenses" && (
                          <div className="card">
                            {renderApprovalsTable(unifiedApprovals.filter((r) => r.__kind === "expense").slice(0, PAGE_SIZE))}
                          </div>
                        )}

                        {innerTab === "profile" && (
                          <div className="card card-padded">
                            <div className="list-row flex-between text-sm"><span className="text-muted">Full Name</span><span className="font-medium">{displayName}</span></div>
                            <div className="list-row flex-between text-sm"><span className="text-muted">Department</span><span className="font-medium">{departmentName}</span></div>
                            <div className="list-row flex-between text-sm"><span className="text-muted">Email</span><span className="font-medium">{hrUser.email || "—"}</span></div>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>
                </>
              )}

              {activeView === "approvals" && (
                <div className="card">
                  <div className="card-header"><h3 className="card-title">Request Approvals ({unifiedApprovals.length})</h3></div>
                  {renderApprovalsTable(approvalsPagination.items)}
                  <Pagination {...approvalsPagination} onPageChange={setApprovalsPage} />
                </div>
              )}

              {activeView === "employees" && (
                <div className="flex-col gap-md">
                  <div className="hr-toolbar">
                    <input type="search" className="form-input hr-search-input" placeholder="Search employees..." value={employeeSearch} onChange={(e) => setEmployeeSearch(e.target.value)} />
                    <button type="button" className="btn btn-primary" onClick={() => navigate("create-account")}>+ Create Employee Account</button>
                  </div>
                  <div className="card">
                    {renderEmployeesTable(employeesPagination.items)}
                    <Pagination {...employeesPagination} onPageChange={setEmployeesPage} />
                  </div>
                </div>
              )}

              {activeView === "create-account" && (
                <div className="hr-signup-embed">
                  <div className="card card-padded"><SignUpPage embedded onSubmit={handleAccountCreated} /></div>
                  <div className="card card-padded">
                    <h3 className="card-title mb-sm">Created Accounts ({createdAccounts.length})</h3>
                    {createdAccounts.length === 0 ? <p className="text-sm text-muted">None yet.</p> : createdAccounts.map((a, i) => (
                      <div key={a.id ?? i} className="list-row flex-between text-sm"><span>{a.full_name}</span><span className="badge badge-success">CREATED</span></div>
                    ))}
                  </div>
                </div>
              )}

              {activeView === "onboarding" && (
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">Onboarding</h3>
                    {typeof onAddOnboardingTask === "function" && (<button type="button" className="btn btn-primary btn-sm" onClick={() => { setTaskForm({ employee_name: "", task_name: "", due: "" }); setActiveModal("add_task"); }}>+ Add Task</button>)}
                  </div>
                  {renderOnboardingTable(onboardingPagination.items)}
                  <Pagination {...onboardingPagination} onPageChange={setOnboardingPage} />
                </div>
              )}

              {activeView === "offboarding" && (
                <div className="card">
                  <div className="card-header"><h3 className="card-title">Offboarding</h3></div>
                  {renderOffboardingTable(offboardingPagination.items)}
                  <Pagination {...offboardingPagination} onPageChange={setOffboardingPage} />
                </div>
              )}

              {activeView === "payroll" && renderPayrollSection()}

              {activeView === "calendar" && (
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">{new Date(calendarMonth.year, calendarMonth.month, 1).toLocaleString("en-US", { month: "long", year: "numeric" })}</h3>
                    <div className="flex gap-xs">
                      <button type="button" className="btn-icon" onClick={() => setCalendarMonth((p) => { const d = new Date(p.year, p.month - 1, 1); return { year: d.getFullYear(), month: d.getMonth() }; })}><Icons.ChevronLeft /></button>
                      <button type="button" className="btn-icon" onClick={() => setCalendarMonth((p) => { const d = new Date(p.year, p.month + 1, 1); return { year: d.getFullYear(), month: d.getMonth() }; })}><Icons.ChevronRight /></button>
                    </div>
                  </div>
                  <div className="hr-cal-grid">
                    {WEEKDAYS.map((d) => <div key={d} className="hr-cal-weekday">{d}</div>)}
                    {monthCells.map((cell) => {
                      const evs = calendarEvents.filter((ev) => eventCoversDate(ev.start_date, ev.end_date, cell.iso));
                      return (
                        <div key={cell.iso} className={`hr-cal-cell ${!cell.isCurrentMonth ? "is-outside" : ""} ${cell.iso === todayIso ? "is-today" : ""}`}>
                          <span className="hr-cal-day-num">{cell.date.getDate()}</span>
                          {evs.slice(0, 2).map((ev, i) => (
                            <div key={i} className={`hr-cal-chip ${PENDING_APPROVAL_STATUSES.includes(String(ev.status || "").toUpperCase()) ? "is-pending" : "is-approved"}`}>
                              {ev.employee_name || "Leave"}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeView === "expenses" && (
  <div className="card">
    <div className="card-header">
      <h3 className="card-title">
        Expenses
      </h3>
    </div>

    {renderExpensePaymentsTable(
      Array.isArray(safeData.expenseQueue)
        ? safeData.expenseQueue
        : []
    )}
  </div>
)}

              {activeView === "profile" && (
                <div className="card card-padded">
                  <h3 className="card-title mb-sm">HR Profile</h3>
                  <div className="list-row flex-between text-sm"><span className="text-muted">Name</span><span className="font-medium">{displayName}</span></div>
                  <div className="list-row flex-between text-sm"><span className="text-muted">Department</span><span className="font-medium">{departmentName}</span></div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Employee Slide-Over Drawer */}
      {selectedEmployee && (
        <div className="hr-drawer-backdrop" onClick={() => setSelectedEmployee(null)}>
          <aside className="hr-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="hr-drawer-header">
              <div className="flex items-center gap-sm">
                <div className="avatar avatar-navy">{getInitials(selectedEmployee.full_name)}</div>
                <div>
                  <div className="text-base font-bold">{selectedEmployee.full_name}</div>
                  <div className="text-xs text-muted">{selectedEmployee.designation || "—"}</div>
                </div>
              </div>
              <button type="button" className="modal-close" onClick={() => setSelectedEmployee(null)}>×</button>
            </div>
            <div className="hr-drawer-body">
              <div className="card card-padded">
                <div className="list-row flex-between text-sm"><span className="text-muted">Email</span><span>{selectedEmployee.email || "—"}</span></div>
                <div className="list-row flex-between text-sm"><span className="text-muted">Department</span><span>{selectedEmployee.department_name || departmentName}</span></div>
                <div className="list-row flex-between text-sm"><span className="text-muted">Status</span><span>{selectedEmployee.presence_status || "ACTIVE"}</span></div>
              </div>
            </div>
            <div className="hr-drawer-footer">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => openEmployeeSalaryModal(selectedEmployee)}
              >
                View Salary
              </button>
              <button type="button" className="btn btn-navy btn-sm" onClick={() => setSelectedEmployee(null)}>Close</button>
            </div>
          </aside>
        </div>
      )}

      {/* View Salary Modal */}
      {activeModal === "view_salary" && salaryModalRecord && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Salary — {salaryModalRecord.employee_name}</h3>
              <button type="button" className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="hr-salary-breakdown">
                <div className="hr-salary-row">
                  <span className="text-muted">Department</span>
                  <span className="font-medium">{salaryModalRecord.department_name || departmentName}</span>
                </div>
                <div className="hr-salary-row">
                  <span className="text-muted">Period</span>
                  <span className="font-medium">{formatPayPeriod(salaryModalRecord.month, salaryModalRecord.year)}</span>
                </div>
                <div className="hr-salary-row">
                  <span className="text-muted">Gross Salary</span>
                  <span className="font-medium">{formatCurrency(salaryModalRecord.gross_pay)}</span>
                </div>
                <div className="hr-salary-row">
                  <span className="text-muted">Deductions</span>
                  <span className="font-medium">{formatCurrency(salaryModalRecord.deductions)}</span>
                </div>
                <div className="hr-salary-row is-total">
                  <span>Net Salary</span>
                  <span>{formatCurrency(salaryModalRecord.net_pay)}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              {typeof onDownloadPayslip === "function" && salaryModalRecord.id && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onDownloadPayslip(salaryModalRecord)}
                >
                  Download PDF
                </button>
              )}
              <button type="button" className="btn btn-navy" onClick={() => setActiveModal(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Salary Modal */}
      {activeModal === "edit_salary" && editingSalary && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Edit Salary — {editingSalary.employee_name}</h3>
              <button type="button" className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleSaveSalarySubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Gross Salary (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={editingSalary.gross_pay ?? 0}
                    onChange={(e) => setEditingSalary((p) => ({ ...p, gross_pay: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Deductions (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={editingSalary.deductions ?? 0}
                    onChange={(e) => setEditingSalary((p) => ({ ...p, deductions: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={editingSalary.status || "DRAFT"}
                    onChange={(e) => setEditingSalary((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="FINALIZED">FINALIZED</option>
                    <option value="PAID">PAID</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Salary"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {activeModal === "review" && reviewTarget && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">{reviewTarget.decision === "REJECT" ? "Reject Request" : "Approve Request"}</h3>
              <button type="button" className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleReviewSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <p className="text-sm text-secondary mb-sm">Employee: <strong>{reviewTarget.item.employee_name}</strong></p>
                <div className="form-group">
                  <label className="form-label">Remarks</label>
                  <textarea className="form-textarea" value={reviewRemarks} onChange={(e) => setReviewRemarks(e.target.value)} required={reviewTarget.decision === "REJECT"} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className={`btn ${reviewTarget.decision === "REJECT" ? "btn-danger" : "btn-navy"}`} disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : "Confirm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Onboarding Task Modal */}
      {activeModal === "add_task" && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Add Onboarding Task</h3>
              <button type="button" className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddTaskSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Employee Name</label>
                  <input type="text" className="form-input" value={taskForm.employee_name} onChange={(e) => setTaskForm((p) => ({ ...p, employee_name: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Task Name</label>
                  <input type="text" className="form-input" value={taskForm.task_name} onChange={(e) => setTaskForm((p) => ({ ...p, task_name: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" className="form-input" value={taskForm.due} onChange={(e) => setTaskForm((p) => ({ ...p, due: e.target.value }))} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Logout Modal */}
      {activeModal === "logout" && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Log out of CoreHR?</h3>
              <button type="button" className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <div className="modal-body"><p className="text-sm text-secondary">Signed in as <strong>{displayName}</strong>.</p></div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setActiveModal(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={() => { setActiveModal(null); onLogout?.(); }}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HrDashboard;
