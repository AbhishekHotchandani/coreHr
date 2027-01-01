import { useEffect, useMemo, useState } from "react";
import "../styles/EmployeeDashboard.css";
import "../styles/ManagerDashboard.css";

const PAGE_SIZE = 5;
const EXPENSE_ESCALATION_THRESHOLD = 25000;

/* ---------- Inline Stroke Icons (no extra packages) ---------- */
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
  Eye: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  EyeOff: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a21.8 21.8 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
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
  ChevronLeft: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  Warning: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  Info: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  Sun: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  ),
  Heart: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  ),
  Leaf: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  ),
};

const NAV_ITEMS = [
  { id: "overview", label: "Overview", Icon: Icons.Overview },
  { id: "approvals", label: "Approvals", Icon: Icons.Approvals },
  { id: "calendar", label: "Team Calendar", Icon: Icons.Calendar },
  { id: "expenses", label: "Team Expenses", Icon: Icons.Receipt },
  { id: "hierarchy", label: "Org Hierarchy", Icon: Icons.Hierarchy },
  { id: "payslips", label: "My Payslips", Icon: Icons.Payslip },
  { id: "profile", label: "Profile", Icon: Icons.Profile },
];

const TOP_MODE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "dashboard", label: "Dashboard" },
  { id: "calendar", label: "Calendar" },
];

const INNER_TABS = [
  { id: "leave", label: "Leave" },
  { id: "approvals", label: "Approvals" },
  { id: "expenses", label: "Expenses" },
  { id: "activity", label: "Team Activity" },
  { id: "checklist", label: "Checklist" },
  { id: "profile", label: "Profile" },
];

const EXPENSE_CATEGORIES = [
  "Travel & Commute",
  "Software & Subscriptions",
  "Hardware & Accessories",
  "Meals & Team",
  "Other",
];

const RESIGNATION_REASONS = [
  "Better Opportunity",
  "Career Growth",
  "Higher Education",
  "Relocation",
  "Compensation",
  "Work-Life Balance",
  "Personal Reasons",
  "Other",
];

const ACTIVE_RESIGNATION_STATUSES = [
  "PENDING_MANAGER",
  "MANAGER_APPROVED",
  "NOTICE_PERIOD",
];

const WITHDRAWABLE_STATUSES = ["PENDING_MANAGER", "MANAGER_APPROVED"];

const PENDING_APPROVAL_STATUSES = [
  "PENDING",
  "PENDING_MANAGER",
  "SUBMITTED",
  "QUEUED",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* ---------- Date, Formatting & Pagination Helpers ---------- */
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

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const toLocalIsoDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const parseLocalDate = (isoDate) => {
  if (!isoDate) return null;
  const datePart = String(isoDate).split("T")[0];
  const parts = datePart.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const diffDaysIso = (startIso, endIso) => {
  const s = parseLocalDate(startIso);
  const e = parseLocalDate(endIso);
  if (!s || !e) return null;
  return Math.round((e - s) / 86400000);
};

const getDaysUntil = (targetIso) => {
  const days = diffDaysIso(toLocalIsoDate(), targetIso);
  if (days === null) return "—";
  return Math.max(0, days);
};

const formatTodayHeader = () =>
  new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatShortDate = (isoDate) => {
  const d = parseLocalDate(isoDate);
  if (!d) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatPayPeriod = (month, year) => {
  if (!month || !year) return "—";
  return new Date(year, month - 1, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
};

const formatLeaveRange = (startIso, endIso) => {
  const s = parseLocalDate(startIso);
  const e = parseLocalDate(endIso);
  if (!s) return "—";
  if (!e || String(startIso).split("T")[0] === String(endIso).split("T")[0]) {
    return formatShortDate(startIso);
  }
  const sMD = s.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const eMD = e.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  if (s.getFullYear() === e.getFullYear()) {
    return `${sMD} – ${eMD}, ${e.getFullYear()}`;
  }
  return `${sMD}, ${s.getFullYear()} – ${eMD}, ${e.getFullYear()}`;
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

const getDaysInclusive = (startIso, endIso) => {
  if (!startIso || !endIso) return 0;
  const diff = diffDaysIso(startIso, endIso);
  if (diff === null) return 0;
  if (diff < 0) return -1;
  return diff + 1;
};

const getStatusBadgeClass = (status) => {
  const normalized = String(status || "").toUpperCase();
  if (
    [
      "HR_APPROVED",
      "APPROVED",
      "REIMBURSED",
      "FINALIZED",
      "COMPLETED",
      "ACTIVE",
      "PRESENT",
    ].includes(normalized)
  ) {
    return "badge-success";
  }
  if (
    [
      "PENDING",
      "PENDING_MANAGER",
      "SUBMITTED",
      "QUEUED",
      "PROCESSING",
      "ESCALATED_TO_HR",
      "ESCALATED",
    ].includes(normalized)
  ) {
    return "badge-warning";
  }
  if (
    ["MANAGER_APPROVED", "NOTICE_PERIOD", "RESIGNATION_PENDING", "ON_LEAVE"].includes(
      normalized
    )
  ) {
    return "badge-info";
  }
  if (["REJECTED", "CANCELLED"].includes(normalized)) {
    return "badge-danger";
  }
  return "badge-neutral";
};

const getPresenceDotClass = (presence) => {
  const p = String(presence || "").toUpperCase();
  if (["PRESENT", "ACTIVE", "ONLINE"].includes(p)) return "is-online";
  if (["ON_LEAVE", "LEAVE"].includes(p)) return "is-leave";
  return "is-away";
};

const getLeaveIconConfig = (code) => {
  const c = String(code || "").toUpperCase();
  if (c === "CL") return { tileClass: "mgr-icon-tile--cl", Icon: Icons.Sun };
  if (c === "SL") return { tileClass: "mgr-icon-tile--sl", Icon: Icons.Heart };
  if (c === "EL" || c === "AL") return { tileClass: "mgr-icon-tile--el", Icon: Icons.Leaf };
  return { tileClass: "mgr-icon-tile--other", Icon: Icons.Calendar };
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

const extractContactProfile = (emp) => ({
  phone: emp?.phone || "",
  location: emp?.location || "",
  emergency_contact_name: emp?.emergency_contact_name || "",
  emergency_contact_phone: emp?.emergency_contact_phone || "",
});

const isMemberDirect = (member, rootId) => {
  if (typeof member?.is_direct_report === "boolean") return member.is_direct_report;
  if (typeof member?.depth === "number") return member.depth === 1;
  if (rootId !== undefined && rootId !== null && member?.manager_id !== undefined) {
    return member.manager_id === rootId;
  }
  return true;
};

const buildHierarchyTree = (rootManager, members) => {
  const byId = new Map();
  const childrenMap = new Map();
  const rootId = rootManager?.id ?? "__root__";

  const nodes = members.map((m) => ({
    ...m,
    __nodeKey: m.id ?? m.email ?? m.full_name,
  }));

  nodes.forEach((n) => {
    if (n.id !== undefined && n.id !== null) {
      byId.set(n.id, n);
    }
  });

  nodes.forEach((n) => {
    const hasValidParent =
      n.manager_id !== undefined &&
      n.manager_id !== null &&
      n.manager_id !== n.id &&
      (n.manager_id === rootId || byId.has(n.manager_id));
    const parentKey = hasValidParent ? n.manager_id : rootId;
    if (!childrenMap.has(parentKey)) childrenMap.set(parentKey, []);
    childrenMap.get(parentKey).push(n);
  });

  const attach = (nodeKey, depth, visited) => {
    const list = childrenMap.get(nodeKey) || [];
    return list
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
  };

  return {
    __nodeKey: rootId,
    __isRoot: true,
    __depth: 0,
    full_name: rootManager?.full_name || "Manager",
    designation: rootManager?.designation || "",
    department_name: rootManager?.department?.department_name || "",
    presence_status: rootManager?.presence_status || "",
    __children: attach(rootId, 1, new Set([rootId])),
  };
};

const collectExpandableKeys = (node, acc = []) => {
  if (node.__children && node.__children.length > 0) {
    acc.push(node.__nodeKey);
    node.__children.forEach((child) => collectExpandableKeys(child, acc));
  }
  return acc;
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
  const startPart = String(startIso || "").split("T")[0];
  const endPart = String(endIso || startIso || "").split("T")[0];
  if (!startPart) return false;
  return targetIso >= startPart && targetIso <= endPart;
};

const createInitialResignForm = (todayIso) => ({
  resignation_date: todayIso,
  requested_lwd: "",
  reason_category: RESIGNATION_REASONS[0],
  comments: "",
  handover_notes: "",
  confirmed: false,
});

/* ---------- Component ---------- */
const ManagerDashboard = ({
  data = null,
  loading = false,
  error = "",
  onRetry,
  onLogout,
  onScopeChange,
  onSubmitLeave,
  onSubmitExpense,
  onSubmitResignation,
  onWithdrawResignation,
  onUpdateProfile,
  onDownloadPayslip,
  onReviewApproval,
}) => {
  const safeData = useMemo(() => data || {}, [data]);
  const manager = useMemo(
    () => safeData.manager || safeData.employee || {},
    [safeData]
  );
  const departmentName = manager.department?.department_name || "";
  const reportingTo = manager.reporting_to || manager.manager || null;
  const displayName = manager.full_name?.trim() || "Manager";
  const firstName = manager.full_name?.trim()
    ? manager.full_name.trim().split(/\s+/)[0]
    : "";
  const todayIso = toLocalIsoDate();

  const leaveBalances = useMemo(
    () => (Array.isArray(safeData.leaveBalances) ? safeData.leaveBalances : []),
    [safeData]
  );
  const payslips = useMemo(
    () => (Array.isArray(safeData.payslips) ? safeData.payslips : []),
    [safeData]
  );
  const checklist = useMemo(
    () => (Array.isArray(safeData.checklist) ? safeData.checklist : []),
    [safeData]
  );
  const offboardingChecklist = useMemo(
    () =>
      Array.isArray(safeData.offboardingChecklist)
        ? safeData.offboardingChecklist
        : [],
    [safeData]
  );
  const teamMembers = useMemo(
  () =>
    (Array.isArray(safeData.teamMembers)
      ? safeData.teamMembers
      : []
    ).map((member) => ({
      ...member,
      full_name: member.full_name ?? member.fullName,
      manager_id: member.manager_id ?? member.managerId,
      employee_code: member.employee_code ?? member.employeeCode,
      department_name: member.department_name ?? member.departmentName,
      employment_status:
        member.employment_status ?? member.employmentStatus,
    })),
  [safeData]
);
  const teamActivity = useMemo(
    () => (Array.isArray(safeData.teamActivity) ? safeData.teamActivity : []),
    [safeData]
  );

  // Navigation & shell state
  // activeView: "overview" | "dashboard" | "approvals" | "calendar" | "expenses" | "hierarchy" | "payslips" | "profile"
  const [activeView, setActiveView] = useState("overview");
  const [innerTab, setInnerTab] = useState("leave");
  const [scope, setScope] = useState("direct"); // "direct" | "subtree"
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [payVisible, setPayVisible] = useState(false);

  // Filter & search state
  const [approvalFilter, setApprovalFilter] = useState("all"); // "all" | "leave" | "expense" | "resignation"
  const [approvalSearch, setApprovalSearch] = useState("");
  const [expenseSearch, setExpenseSearch] = useState("");

  // Pagination state (5 rows per page across every table)
  const [reporteesPage, setReporteesPage] = useState(1);
  const [myLeavesPage, setMyLeavesPage] = useState(1);
  const [approvalsPage, setApprovalsPage] = useState(1);
  const [teamExpensesPage, setTeamExpensesPage] = useState(1);
  const [activityPage, setActivityPage] = useState(1);
  const [checklistPage, setChecklistPage] = useState(1);
  const [offboardingPage, setOffboardingPage] = useState(1);
  const [payslipsPage, setPayslipsPage] = useState(1);
  const [calendarListPage, setCalendarListPage] = useState(1);

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  // Hierarchy expanded node keys
  const [collapsedNodes, setCollapsedNodes] = useState({});

  // Slide-over drawer & modals
  const [selectedReportee, setSelectedReportee] = useState(null);
  // "leave" | "expense" | "review" | "resign" | "withdraw_resign" | "logout" | null
  const [activeModal, setActiveModal] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null); // { item, decision }
  const [reviewRemarks, setReviewRemarks] = useState("");

  // Mutation deltas layered cleanly on top of backend `data` prop
  const [createdLeaves, setCreatedLeaves] = useState([]);
  const [createdExpenses, setCreatedExpenses] = useState([]);
  const [createdResignations, setCreatedResignations] = useState([]);
  const [resignationOverrides, setResignationOverrides] = useState({});
  const [approvalOverrides, setApprovalOverrides] = useState({});
  const [contactOverride, setContactOverride] = useState(null);

  const [isEditingContact, setIsEditingContact] = useState(false);
  const [contactForm, setContactForm] = useState(() =>
    extractContactProfile(manager)
  );
  const [contactError, setContactError] = useState("");
  const [contactSavedMsg, setContactSavedMsg] = useState("");
  const [resignNotice, setResignNotice] = useState("");
  const [actionBanner, setActionBanner] = useState("");

  const [leaveForm, setLeaveForm] = useState({
    leave_type_id: "",
    start_date: "",
    end_date: "",
    reason: "",
  });
  const [expenseForm, setExpenseForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    amount: "",
    expense_date: "",
    description: "",
    receipt: null,
  });
  const [resignForm, setResignForm] = useState(() =>
    createInitialResignForm(todayIso)
  );
  const [withdrawReason, setWithdrawReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Responsive listener + Escape key handler
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!activeModal && !selectedReportee) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        if (activeModal) {
          setFormError("");
          setActiveModal(null);
          setReviewTarget(null);
        } else {
          setSelectedReportee(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal, selectedReportee, isSubmitting]);

  /* ---------- Merged Data (Backend Prop + Mutation Deltas) ---------- */
  const contactProfile = useMemo(
    () => contactOverride || extractContactProfile(manager),
    [contactOverride, manager]
  );

  const myLeaveRequests = useMemo(() => {
    const base = Array.isArray(safeData.myLeaveRequests)
      ? safeData.myLeaveRequests
      : Array.isArray(safeData.leaveRequests)
      ? safeData.leaveRequests
      : [];
    const ids = new Set(createdLeaves.map((r) => r.id));
    return [...createdLeaves, ...base.filter((r) => !ids.has(r.id))];
  }, [createdLeaves, safeData]);

  const myExpenseClaims = useMemo(() => {
    const base = Array.isArray(safeData.myExpenseClaims)
      ? safeData.myExpenseClaims
      : Array.isArray(safeData.expenseClaims)
      ? safeData.expenseClaims
      : [];
    const ids = new Set(createdExpenses.map((r) => r.id));
    return [...createdExpenses, ...base.filter((r) => !ids.has(r.id))];
  }, [createdExpenses, safeData]);

  const resignations = useMemo(() => {
    const base = Array.isArray(safeData.resignations) ? safeData.resignations : [];
    const ids = new Set(createdResignations.map((r) => r.id));
    return [...createdResignations, ...base.filter((r) => !ids.has(r.id))].map(
      (row) => (resignationOverrides[row.id] ? { ...row, ...resignationOverrides[row.id] } : row)
    );
  }, [createdResignations, resignationOverrides, safeData]);

  const rawLeaveApprovals = useMemo(
    () =>
      (Array.isArray(safeData.teamLeaveApprovals)
        ? safeData.teamLeaveApprovals
        : []
      ).map((row) => {
        const key = `leave:${row.id}`;
        return {
          ...row,
          __kind: "leave",
          __key: key,
          ...(approvalOverrides[key] || {}),
        };
      }),
    [safeData, approvalOverrides]
  );

  const rawExpenseApprovals = useMemo(
    () =>
      (Array.isArray(safeData.teamExpenseApprovals)
        ? safeData.teamExpenseApprovals
        : []
      ).map((row) => {
        const key = `expense:${row.id}`;
        return {
          ...row,
          __kind: "expense",
          __key: key,
          ...(approvalOverrides[key] || {}),
        };
      }),
    [safeData, approvalOverrides]
  );

  const rawResignationApprovals = useMemo(
    () =>
      (Array.isArray(safeData.teamResignationApprovals)
        ? safeData.teamResignationApprovals
        : []
      ).map((row) => {
        const key = `resignation:${row.id}`;
        return {
          ...row,
          __kind: "resignation",
          __key: key,
          ...(approvalOverrides[key] || {}),
        };
      }),
    [safeData, approvalOverrides]
  );

  /* ---------- Scope Filtering (Direct vs Full Subtree) ---------- */
  const directMembers = useMemo(
    () => teamMembers.filter((m) => isMemberDirect(m, manager.id)),
    [teamMembers, manager.id]
  );
  const scopedMembers = scope === "direct" ? directMembers : teamMembers;

  const filterByScope = (rows) =>
    scope === "direct"
      ? rows.filter((r) =>
          typeof r.is_direct_report === "boolean" ? r.is_direct_report : true
        )
      : rows;

  const scopedLeaveApprovals = filterByScope(rawLeaveApprovals);
  const scopedExpenseApprovals = filterByScope(rawExpenseApprovals);
  const scopedResignationApprovals = filterByScope(rawResignationApprovals);
  const scopedActivity = filterByScope(teamActivity);

  const unifiedApprovals = useMemo(() => {
    const all = [
      ...scopedLeaveApprovals,
      ...scopedExpenseApprovals,
      ...scopedResignationApprovals,
    ];
    const query = approvalSearch.trim().toLowerCase();
    return all.filter((item) => {
      if (approvalFilter !== "all" && item.__kind !== approvalFilter) return false;
      if (!query) return true;
      const hay = [
        item.employee_name,
        item.leave_type,
        item.category,
        item.reason_category,
        item.department_name,
        item.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    });
  }, [
    scopedLeaveApprovals,
    scopedExpenseApprovals,
    scopedResignationApprovals,
    approvalFilter,
    approvalSearch,
  ]);

  const pendingApprovals = useMemo(
    () =>
      [
        ...scopedLeaveApprovals,
        ...scopedExpenseApprovals,
        ...scopedResignationApprovals,
      ].filter((r) =>
        PENDING_APPROVAL_STATUSES.includes(String(r.status || "").toUpperCase())
      ),
    [scopedLeaveApprovals, scopedExpenseApprovals, scopedResignationApprovals]
  );

  const filteredTeamExpenses = useMemo(() => {
    const query = expenseSearch.trim().toLowerCase();
    return scopedExpenseApprovals.filter((claim) => {
      if (!query) return true;
      return [
        claim.employee_name,
        claim.category,
        claim.description,
        claim.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [scopedExpenseApprovals, expenseSearch]);

  const escalatedExpensesCount = useMemo(
    () =>
      scopedExpenseApprovals.filter(
        (c) =>
          Number(c.amount) > EXPENSE_ESCALATION_THRESHOLD ||
          Boolean(c.requires_hr_escalation)
      ).length,
    [scopedExpenseApprovals]
  );

  const openExpenseTotal = useMemo(
    () =>
      scopedExpenseApprovals
        .filter((c) =>
          ["PENDING", "PENDING_MANAGER", "SUBMITTED", "QUEUED", "ESCALATED_TO_HR", "ESCALATED"].includes(
            String(c.status || "").toUpperCase()
          )
        )
        .reduce((sum, c) => sum + (Number(c.amount) || 0), 0),
    [scopedExpenseApprovals]
  );

  // Calendar events
  const calendarEvents = useMemo(() => {
    const explicit = Array.isArray(safeData.teamCalendarEvents)
      ? safeData.teamCalendarEvents
      : null;
    const source = explicit
      ? explicit
      : rawLeaveApprovals.filter(
          (r) => !["REJECTED", "CANCELLED"].includes(String(r.status || "").toUpperCase())
        );
    return filterByScope(source);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeData, rawLeaveApprovals, scope]);

  const monthCells = useMemo(
    () => buildMonthGrid(calendarMonth.year, calendarMonth.month),
    [calendarMonth]
  );

  const monthEvents = useMemo(() => {
    const monthStart = toLocalIsoDate(
      new Date(calendarMonth.year, calendarMonth.month, 1)
    );
    const monthEnd = toLocalIsoDate(
      new Date(calendarMonth.year, calendarMonth.month + 1, 0)
    );
    return calendarEvents.filter((ev) => {
      const s = String(ev.start_date || "").split("T")[0];
      const e = String(ev.end_date || ev.start_date || "").split("T")[0];
      return s && s <= monthEnd && e >= monthStart;
    });
  }, [calendarEvents, calendarMonth]);

  // Hierarchy tree
  const hierarchyTree = useMemo(
    () => buildHierarchyTree(manager, teamMembers),
    [manager, teamMembers]
  );

  // Self-service derived values
  const latestPayslip = payslips[0] || null;
  const hasLeaveBalances = leaveBalances.length > 0;
  const totalAvailableLeave = leaveBalances.reduce(
    (sum, lb) => sum + Math.max(0, (lb.allocated ?? 0) - (lb.used ?? 0)),
    0
  );
  const leaveBreakdownText = hasLeaveBalances
    ? leaveBalances
        .map((lb) => `${lb.code} ${Math.max(0, (lb.allocated ?? 0) - (lb.used ?? 0))}`)
        .join(" · ")
    : "No leave balances loaded";

  const activeResignation =
    resignations.find((r) =>
      ACTIVE_RESIGNATION_STATUSES.includes(String(r.status || "").toUpperCase())
    ) || null;
  const canWithdraw =
    activeResignation &&
    WITHDRAWABLE_STATUSES.includes(String(activeResignation.status || "").toUpperCase());
  const effectiveLwd =
    activeResignation?.approved_last_working_day ||
    activeResignation?.requested_last_working_day ||
    null;
  const employmentStatus = activeResignation
    ? activeResignation.status === "NOTICE_PERIOD"
      ? "NOTICE_PERIOD"
      : "RESIGNATION_PENDING"
    : manager.employment_status || "";

  const computedLeaveDays = getDaysInclusive(
    leaveForm.start_date,
    leaveForm.end_date
  );
  const selectedResignDays = diffDaysIso(
    resignForm.resignation_date,
    resignForm.requested_lwd
  );

  // Pagination slices (strictly 5 rows per page)
  const reporteesPagination = paginateRows(scopedMembers, reporteesPage);
  const myLeavesPagination = paginateRows(myLeaveRequests, myLeavesPage);
  const approvalsPagination = paginateRows(unifiedApprovals, approvalsPage);
  const teamExpensesPagination = paginateRows(filteredTeamExpenses, teamExpensesPage);
  const activityPagination = paginateRows(scopedActivity, activityPage);
  const checklistPagination = paginateRows(checklist, checklistPage);
  const offboardingPagination = paginateRows(offboardingChecklist, offboardingPage);
  const payslipsPagination = paginateRows(payslips, payslipsPage);
  const calendarListPagination = paginateRows(monthEvents, calendarListPage);

  const isTopModeView = ["overview", "dashboard", "calendar"].includes(activeView);
  const activeNavId = activeView === "dashboard" ? "overview" : activeView;
  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeView)?.label || "Dashboard";

  const greetingMeta = [
    formatTodayHeader(),
    manager.designation || null,
    reportingTo?.full_name ? `Reports to ${reportingTo.full_name}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  /* ---------- Actions ---------- */
  const handleScopeSwitch = (nextScope) => {
    setScope(nextScope);
    setReporteesPage(1);
    setApprovalsPage(1);
    setTeamExpensesPage(1);
    setActivityPage(1);
    setCalendarListPage(1);
    if (typeof onScopeChange === "function") {
      onScopeChange(nextScope);
    }
  };

  const navigate = (viewId) => {
    setActiveView(viewId);
    setSidebarOpen(false);
  };

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      setSidebarOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  const openModal = (type) => {
    setFormError("");
    if (type === "leave") {
      setLeaveForm({
        leave_type_id: leaveBalances[0]?.leave_type_id ?? "",
        start_date: "",
        end_date: "",
        reason: "",
      });
    } else if (type === "expense") {
      setExpenseForm({
        category: EXPENSE_CATEGORIES[0],
        amount: "",
        expense_date: "",
        description: "",
        receipt: null,
      });
    } else if (type === "resign") {
      setResignForm(createInitialResignForm(todayIso));
    } else if (type === "withdraw_resign") {
      setWithdrawReason("");
    }
    setActiveModal(type);
  };

  const openReviewModal = (item, decision) => {
    setFormError("");
    setReviewRemarks("");
    setReviewTarget({ item, decision });
    setActiveModal("review");
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setFormError("");
    setReviewTarget(null);
    setActiveModal(null);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    const { item, decision } = reviewTarget;
    setFormError("");

    if (decision === "REJECT" && !reviewRemarks.trim()) {
      setFormError("Provide a brief reason when rejecting a request.");
      return;
    }

    const isEscalatedExpense =
      item.__kind === "expense" &&
      (Number(item.amount) > EXPENSE_ESCALATION_THRESHOLD ||
        Boolean(item.requires_hr_escalation));

    const nextStatus =
      decision === "REJECT"
        ? "REJECTED"
        : isEscalatedExpense
        ? "ESCALATED_TO_HR"
        : item.__kind === "resignation"
        ? "MANAGER_APPROVED"
        : "APPROVED";

    const payload = {
      type: item.__kind,
      id: item.id,
      decision,
      next_status: nextStatus,
      escalated_to_hr: isEscalatedExpense && decision === "APPROVE",
      remarks: reviewRemarks.trim() || null,
    };

    try {
      setIsSubmitting(true);

      if (typeof onReviewApproval === "function") {
        const updated = await onReviewApproval(payload);
        setApprovalOverrides((prev) => ({
          ...prev,
          [item.__key]: updated || { status: nextStatus },
        }));
        setActionBanner(
          decision === "REJECT"
            ? "Request marked as rejected."
            : isEscalatedExpense
            ? "Claim approved by manager and escalated to HR (above ₹25,000.00)."
            : "Request approved successfully."
        );
        setActiveModal(null);
        setReviewTarget(null);
        return;
      }

      // TODO: Connect your FastAPI approval endpoint (or pass onReviewApproval from App.jsx):
      // const res = await fetch(`/api/v1/manager/approvals/${item.__kind}/${item.id}`, {
      //   method: "PATCH",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(payload),
      // });
      // if (!res.ok) throw new Error("Failed to process approval.");
      throw new Error("Approval API is not connected yet.");
    } catch (err) {
      setFormError(err.message || "Could not process approval.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!leaveForm.leave_type_id || !leaveForm.start_date || !leaveForm.end_date) {
      setFormError("Select a leave type, start date, and end date.");
      return;
    }
    if (computedLeaveDays < 1) {
      setFormError("End date must be on or after the start date.");
      return;
    }
    if (!leaveForm.reason.trim()) {
      setFormError("Enter a brief reason for your leave request.");
      return;
    }

    const payload = {
      leave_type_id: Number(leaveForm.leave_type_id),
      start_date: leaveForm.start_date,
      end_date: leaveForm.end_date,
      total_days: computedLeaveDays,
      reason: leaveForm.reason.trim(),
    };

    try {
      setIsSubmitting(true);
      if (typeof onSubmitLeave === "function") {
        const created = await onSubmitLeave(payload);
        if (created) setCreatedLeaves((prev) => [created, ...prev]);
        setMyLeavesPage(1);
        setActiveModal(null);
        return;
      }
      throw new Error("Leave API is not connected yet.");
    } catch (err) {
      setFormError(err.message || "Could not submit leave request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const numericAmount = Number(expenseForm.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Enter a valid expense amount greater than 0.");
      return;
    }
    if (!expenseForm.expense_date) {
      setFormError("Select the expense date.");
      return;
    }
    if (!expenseForm.description.trim()) {
      setFormError("Enter a brief description for this expense.");
      return;
    }

    const formData = new FormData();
    formData.append("category", expenseForm.category);
    formData.append("amount", String(numericAmount));
    formData.append("expense_date", expenseForm.expense_date);
    formData.append("description", expenseForm.description.trim());
    if (expenseForm.receipt) formData.append("receipt", expenseForm.receipt);

    try {
      setIsSubmitting(true);
      if (typeof onSubmitExpense === "function") {
        const created = await onSubmitExpense(formData);
        if (created) setCreatedExpenses((prev) => [created, ...prev]);
        setActiveModal(null);
        return;
      }
      throw new Error("Expense API is not connected yet.");
    } catch (err) {
      setFormError(err.message || "Could not submit expense claim.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResignSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!resignForm.resignation_date || !resignForm.requested_lwd) {
      setFormError("Select both the resignation date and requested last working day.");
      return;
    }
    if (selectedResignDays === null || selectedResignDays < 0) {
      setFormError("Last working day must be on or after the resignation date.");
      return;
    }
    if (!resignForm.comments.trim()) {
      setFormError("Please provide a short note explaining your resignation.");
      return;
    }
    if (!resignForm.confirmed) {
      setFormError("Confirm the acknowledgment checkbox before submitting.");
      return;
    }

    const payload = {
      resignation_date: resignForm.resignation_date,
      requested_last_working_day: resignForm.requested_lwd,
      reason_category: resignForm.reason_category,
      comments: resignForm.comments.trim(),
      handover_notes: resignForm.handover_notes.trim() || null,
    };

    try {
      setIsSubmitting(true);
      if (typeof onSubmitResignation === "function") {
        const created = await onSubmitResignation(payload);
        if (created) setCreatedResignations((prev) => [created, ...prev]);
        setResignNotice("");
        setActiveModal(null);
        return;
      }
      throw new Error("Resignation API is not connected yet.");
    } catch (err) {
      setFormError(err.message || "Could not submit resignation request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    if (!activeResignation || !canWithdraw) return;
    setFormError("");

    try {
      setIsSubmitting(true);
      if (typeof onWithdrawResignation === "function") {
        const updated = await onWithdrawResignation(activeResignation.id, {
          withdrawal_reason: withdrawReason.trim() || null,
        });
        setResignationOverrides((prev) => ({
          ...prev,
          [activeResignation.id]: updated || { status: "CANCELLED" },
        }));
        setResignNotice("Your resignation request was withdrawn.");
        setActiveModal(null);
        return;
      }
      throw new Error("Resignation withdrawal API is not connected yet.");
    } catch (err) {
      setFormError(err.message || "Could not withdraw resignation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContactSave = async (e) => {
    e.preventDefault();
    setContactError("");
    setContactSavedMsg("");

    const cleaned = {
      phone: contactForm.phone.trim(),
      location: contactForm.location.trim(),
      emergency_contact_name: contactForm.emergency_contact_name.trim(),
      emergency_contact_phone: contactForm.emergency_contact_phone.trim(),
    };

    if (!cleaned.phone) {
      setContactError("Phone number is required.");
      return;
    }
    if (!cleaned.emergency_contact_name || !cleaned.emergency_contact_phone) {
      setContactError("Emergency contact name and phone number are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (typeof onUpdateProfile === "function") {
        const updated = await onUpdateProfile(cleaned);
        setContactOverride(updated ? extractContactProfile(updated) : cleaned);
        setIsEditingContact(false);
        setContactSavedMsg("Contact details updated.");
        return;
      }
      throw new Error("Profile update API is not connected yet.");
    } catch (err) {
      setContactError(err.message || "Could not save contact details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPayslip = (slip = latestPayslip) => {
    if (!slip) return;
    if (typeof onDownloadPayslip === "function") {
      onDownloadPayslip(slip);
      return;
    }
    if (slip.file_url) {
      window.open(slip.file_url, "_blank", "noopener,noreferrer");
    }
  };

  const handleConfirmLogout = async () => {
    try {
      setIsSubmitting(true);
      setActiveModal(null);
      if (typeof onLogout === "function") {
        await onLogout();
      } else {
        window.location.href = "/login";
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const shiftMonth = (delta) => {
    setCalendarListPage(1);
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const toggleNode = (nodeKey) => {
    setCollapsedNodes((prev) => ({ ...prev, [nodeKey]: !prev[nodeKey] }));
  };

  const handleExpandAll = () => setCollapsedNodes({});

  const handleCollapseAll = () => {
    const next = {};
    collectExpandableKeys(hierarchyTree).forEach((k) => {
      if (k !== hierarchyTree.__nodeKey) next[k] = true;
    });
    setCollapsedNodes(next);
  };

  /* ---------- Reusable Table & Tree Renderers (Zero Reference IDs) ---------- */
  const renderApprovalSummary = (item) => {
    if (item.__kind === "leave") {
      return (
        <>
          <div className="font-medium">{item.leave_type || "Leave"}</div>
          <div className="text-xs text-muted">
            {formatLeaveRange(item.start_date, item.end_date)}
            {item.total_days ? ` · ${item.total_days}d` : ""}
          </div>
         {item.teamConflict && (
    <span className="mgr-overlap-note">
        ⚠ Team leave conflict: {item.teamConflictCount} other
        team member(s) have overlapping leaves.
    </span>
)}
        </>
      );
    }
    if (item.__kind === "expense") {
      const escalates =
        Number(item.amount) > EXPENSE_ESCALATION_THRESHOLD ||
        Boolean(item.requires_hr_escalation);
      return (
        <>
          <div className="font-medium">
            {item.category || "Expense"} · {formatCurrency(item.amount)}
          </div>
          <div className="text-xs text-muted">
            {formatShortDate(item.expense_date)}
          </div>
          {escalates && (
            <span className="mgr-escalation-pill">Escalates to HR (&gt; ₹25,000)</span>
          )}
        </>
      );
    }
    return (
      <>
        <div className="font-medium">Resignation Request</div>
        <div className="text-xs text-muted">
          {item.reason_category || "Separation"} · LWD:{" "}
          {formatShortDate(item.requested_last_working_day)}
        </div>
      </>
    );
  };

  const renderApprovalsTable = (rows) => {
    if (rows.length === 0) {
      return <div className="empty-state">No approvals match the current filter.</div>;
    }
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
              const isPending = PENDING_APPROVAL_STATUSES.includes(
                String(item.status || "").toUpperCase()
              );
              const kindLabel =
                item.__kind === "leave"
                  ? "Leave"
                  : item.__kind === "expense"
                  ? "Expense"
                  : "Resignation";
              const escalates =
                item.__kind === "expense" &&
                (Number(item.amount) > EXPENSE_ESCALATION_THRESHOLD ||
                  Boolean(item.requires_hr_escalation));
              return (
                <tr key={item.__key}>
                  <td>
                    <div className="font-semibold text-main">
                      {item.employee_name || "Employee"}
                    </div>
                    <div className="text-xs text-muted">
                      {[item.designation, item.department_name]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{kindLabel}</span>
                  </td>
                  <td>{renderApprovalSummary(item)}</td>
                  <td className="cell-center">
                    <span className={`badge ${getStatusBadgeClass(item.status)}`}>
                      {item.status || "—"}
                    </span>
                  </td>
                  <td className="cell-right">
                    {isPending ? (
                      <div className="mgr-row-actions">
                        <button
                          type="button"
                          className="btn btn-sm mgr-btn-approve"
                          onClick={() => openReviewModal(item, "APPROVE")}
                        >
                          {escalates ? "Approve & Escalate" : "Approve"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => openReviewModal(item, "REJECT")}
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

  const renderMyLeavesTable = (rows) => {
    if (rows.length === 0) {
      return <div className="empty-state">No leave requests found.</div>;
    }
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Dates</th>
              <th className="cell-right">Days</th>
              <th className="cell-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((req) => (
              <tr key={req.id}>
                <td className="font-medium">{req.leave_type}</td>
                <td className="cell-nowrap">
                  {formatLeaveRange(req.start_date, req.end_date)}
                </td>
                <td className="cell-right cell-nowrap">{req.total_days ?? "—"}</td>
                <td className="cell-right">
                  <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                    {req.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderTeamExpensesTable = (rows) => {
    if (rows.length === 0) {
      return <div className="empty-state">No expense claims found.</div>;
    }
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Category</th>
              <th>Date</th>
              <th className="cell-right">Amount</th>
              <th className="cell-center">Status</th>
              <th className="cell-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((claim) => {
              const escalates =
                Number(claim.amount) > EXPENSE_ESCALATION_THRESHOLD ||
                Boolean(claim.requires_hr_escalation);
              const isPending = PENDING_APPROVAL_STATUSES.includes(
                String(claim.status || "").toUpperCase()
              );
              return (
                <tr key={claim.__key}>
                  <td>
                    <div className="font-semibold text-main">
                      {claim.employee_name || "Employee"}
                    </div>
                    <div className="text-xs text-muted">
                      {claim.department_name || claim.designation || "—"}
                    </div>
                  </td>
                  <td>
                    <div className="font-medium">{claim.category}</div>
                    {claim.description && (
                      <div className="text-xs text-muted">{claim.description}</div>
                    )}
                  </td>
                  <td className="cell-nowrap">
                    {formatShortDate(claim.expense_date)}
                  </td>
                  <td className="cell-right cell-nowrap">
                    <div className="font-semibold">{formatCurrency(claim.amount)}</div>
                    {escalates && (
                      <span className="mgr-escalation-pill">&gt; ₹25,000 HR</span>
                    )}
                  </td>
                  <td className="cell-center">
                    <span className={`badge ${getStatusBadgeClass(claim.status)}`}>
                      {claim.status}
                    </span>
                  </td>
                  <td className="cell-right">
                    <div className="mgr-row-actions">
                      {claim.receipt_url && (
                        <a
                          href={claim.receipt_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm no-underline"
                        >
                          Receipt
                        </a>
                      )}
                      {isPending && (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm mgr-btn-approve"
                            onClick={() => openReviewModal(claim, "APPROVE")}
                          >
                            {escalates ? "Escalate" : "Approve"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => openReviewModal(claim, "REJECT")}
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderActivityFeed = (rows) => {
    if (rows.length === 0) {
      return <div className="empty-state">No recent team activity found.</div>;
    }
    return (
      <div className="mgr-activity-list">
        {rows.map((ev, idx) => {
          const cat = String(ev.category || "").toLowerCase();
          const dotClass =
            cat === "leave"
              ? "is-leave"
              : cat === "expense"
              ? "is-expense"
              : cat === "resignation"
              ? "is-resignation"
              : "";
          return (
            <div className="mgr-activity-item" key={ev.id ?? idx}>
              <span className={`mgr-activity-dot ${dotClass}`} />
              <div className="min-w-0">
                <p className="text-sm text-main">
                  <strong>{ev.actor_name || "Team member"}</strong>{" "}
                  {ev.action || "updated"}{" "}
                  {ev.target_label && <span>{ev.target_label}</span>}
                </p>
                <span className="text-xs text-muted">
                  {formatDateTime(ev.timestamp)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderTreeNode = (node) => {
    const hasChildren = node.__children && node.__children.length > 0;
    const isCollapsed = Boolean(collapsedNodes[node.__nodeKey]);
    const isDirect = node.__depth === 1;
    const isDimmed = scope === "direct" && node.__depth > 1;

    return (
      <div key={node.__nodeKey}>
        <div
          className={`mgr-tree-node ${node.__isRoot ? "is-root" : ""} ${
            isDirect ? "is-direct" : ""
          } ${isDimmed ? "is-dimmed" : ""}`}
        >
          {hasChildren ? (
            <button
              type="button"
              className="mgr-tree-toggle"
              aria-label={isCollapsed ? "Expand reports" : "Collapse reports"}
              onClick={() => toggleNode(node.__nodeKey)}
            >
              {isCollapsed ? <Icons.ChevronRight /> : <Icons.ChevronDown />}
            </button>
          ) : (
            <span className="mgr-tree-toggle-spacer" />
          )}

          <button
            type="button"
            className="mgr-tree-main"
            disabled={node.__isRoot}
            onClick={() => {
              if (!node.__isRoot) setSelectedReportee(node);
            }}
          >
            <div className={`avatar ${node.__isRoot ? "avatar-navy" : ""}`}>
              {getInitials(node.full_name)}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-main">
                {node.full_name}
              </div>
              <div className="text-xs text-muted">
                {[node.designation, node.department_name]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-xs flex-wrap">
            {node.__isRoot ? (
              <span className="badge badge-neutral">You</span>
            ) : (
              <span className={`badge ${isDirect ? "badge-info" : "badge-neutral"}`}>
                {isDirect ? "Direct" : `Level ${node.__depth}`}
              </span>
            )}
            {node.presence_status && (
              <span className={`badge ${getStatusBadgeClass(node.presence_status)}`}>
                {node.presence_status}
              </span>
            )}
            {hasChildren && (
              <span className="text-xs text-muted">
                {node.__children.length} report{node.__children.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
        </div>

        {hasChildren && !isCollapsed && (
          <div className="mgr-tree-children">
            {node.__children.map((child) => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  const getResignationSteps = (status) => {
    const normalized = String(status || "").toUpperCase();
    return [
      {
        label: "Manager Review",
        desc:
          normalized === "PENDING_MANAGER"
            ? reportingTo?.full_name
              ? `Awaiting ${reportingTo.full_name}`
              : "Awaiting reviewer"
            : "Reviewed",
        state: normalized === "PENDING_MANAGER" ? "is-active" : "is-done",
      },
      {
        label: "HR Finalization",
        desc:
          normalized === "NOTICE_PERIOD"
            ? "LWD confirmed by HR"
            : normalized === "MANAGER_APPROVED"
            ? "Pending HR sign-off"
            : "Queued after review",
        state:
          normalized === "NOTICE_PERIOD"
            ? "is-done"
            : normalized === "MANAGER_APPROVED"
            ? "is-active"
            : "",
      },
      {
        label: "Handover & Offboarding",
        desc:
          normalized === "NOTICE_PERIOD"
            ? "Complete handover tasks"
            : "Opens after HR approval",
        state: normalized === "NOTICE_PERIOD" ? "is-active" : "",
      },
    ];
  };

  const currentMonthLabel = new Date(
    calendarMonth.year,
    calendarMonth.month,
    1
  ).toLocaleString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="app-shell">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "is-open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Collapsible Midnight-Navy Sidebar (7 routes) */}
      <aside
        className={`sidebar ${sidebarCollapsed ? "is-collapsed" : ""} ${
          sidebarOpen ? "is-open" : ""
        }`}
      >
        <div className="sidebar-inner">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <Icons.Logo />
            </div>
            <span className="sidebar-brand-name">CoreHR</span>
          </div>

          <nav className="sidebar-nav" aria-label="Manager portal navigation">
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
                  <span className="mgr-sidebar-count">
                    {pendingApprovals.length}
                  </span>
                )}
                {id === "profile" && activeResignation && (
                  <span
                    className="sidebar-link-dot"
                    title="Active resignation request"
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="flex items-center gap-sm min-w-0">
              <div className="avatar">{getInitials(manager.full_name)}</div>
              <div className="min-w-0">
                <div className="sidebar-user-name">{displayName}</div>
                {departmentName && (
                  <div className="sidebar-user-meta">{departmentName}</div>
                )}
              </div>
            </div>
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={() => openModal("logout")}
            >
              <Icons.Logout />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="app-main">
        {/* Shared Aligned Topbar */}
        <header className="topbar">
          <div className="topbar-inner">
            <div className="mgr-topbar-left">
              <button
                type="button"
                className="sidebar-toggle-btn"
                aria-label="Toggle navigation menu"
                onClick={toggleSidebar}
              >
                <Icons.Menu />
              </button>

              {isTopModeView ? (
                <div className="mgr-topbar-modes" role="tablist" aria-label="Workspace view">
                  {TOP_MODE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeView === tab.id}
                      className={`mgr-mode-tab ${activeView === tab.id ? "active" : ""}`}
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

            <div className="mgr-topbar-right">
              <div className="mgr-scope-toggle" role="group" aria-label="Team scope">
                <button
                  type="button"
                  className={`mgr-scope-btn ${scope === "direct" ? "active" : ""}`}
                  onClick={() => handleScopeSwitch("direct")}
                >
                  Direct ({directMembers.length})
                </button>
                <button
                  type="button"
                  className={`mgr-scope-btn ${scope === "subtree" ? "active" : ""}`}
                  onClick={() => handleScopeSwitch("subtree")}
                >
                  Subtree ({teamMembers.length})
                </button>
              </div>

              <div className="topbar-user">
                <div className="avatar avatar-sm">
                  {getInitials(manager.full_name)}
                </div>
                <span className="topbar-user-name">{displayName}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="main-content">
          {actionBanner && (
            <div className="alert alert-success mb-md items-center" role="status">
              <Icons.CheckCircle />
              <span>{actionBanner}</span>
              <button
                type="button"
                className="alert-dismiss"
                aria-label="Dismiss notification"
                onClick={() => setActionBanner("")}
              >
                ×
              </button>
            </div>
          )}

          {loading ? (
            <div className="state-panel" role="status">
              <span className="spinner" aria-hidden="true" />
              <p className="text-sm text-muted">Loading manager portal...</p>
            </div>
          ) : error ? (
            <div className="state-panel" role="alert">
              <p className="text-base font-semibold text-danger">
                Unable to load manager dashboard
              </p>
              <p className="text-sm text-muted">{error}</p>
              {typeof onRetry === "function" && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm mt-sm"
                  onClick={onRetry}
                >
                  Retry
                </button>
              )}
            </div>
          ) : (
            <>
              {/* ---------- OVERVIEW VIEW (2-Column Contextual Portal) ---------- */}
              {activeView === "overview" && (
                <>
                  <div className="mgr-overview-banner">
                    <span className="mgr-banner-meta">
                      {formatTodayHeader()}
                      {departmentName ? ` · ${departmentName}` : ""}
                    </span>
                    <div className="mgr-banner-actions">
                      <span className="mgr-banner-pill">
                        Scope: {scope === "direct" ? "Direct Reports" : "Full Subtree"}
                      </span>
                      <span className="mgr-banner-pill">
                        Pending: {pendingApprovals.length}
                      </span>
                    </div>
                  </div>

                  <div className="mgr-overview-grid">
                    {/* Left Contextual Rail */}
                    <div className="mgr-left-rail">
                      <div className="card mgr-profile-card">
                        <div className="mgr-profile-avatar-wrap">
                          <div className="mgr-profile-avatar">
                            {getInitials(manager.full_name)}
                          </div>
                        </div>
                        <div className="mgr-profile-name">{displayName}</div>
                        <div className="mgr-profile-role">
                          {manager.designation || "Role pending"}
                        </div>
                        <span className="mgr-presence-chip">
                          <span
                            className={`mgr-presence-dot ${getPresenceDotClass(
                              manager.presence_status
                            )}`}
                          />
                          <span>{manager.presence_status || "Status unavailable"}</span>
                        </span>

                        <div className="mgr-quick-stack">
                          <button
                            type="button"
                            className="btn btn-primary w-full"
                            onClick={() => openModal("leave")}
                          >
                            + Apply Leave
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline w-full"
                            onClick={() => openModal("expense")}
                          >
                            + Submit Expense
                          </button>
                        </div>
                      </div>

                      <div className="card card-padded">
                        <h3 className="card-title mb-sm">Reporting To</h3>
                        {reportingTo?.full_name ? (
                          <div className="manager-box">
                            <div className="avatar avatar-navy">
                              {getInitials(reportingTo.full_name)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-main">
                                {reportingTo.full_name}
                              </div>
                              {reportingTo.designation && (
                                <div className="text-xs text-muted">
                                  {reportingTo.designation}
                                </div>
                              )}
                              {reportingTo.presence_status && (
                                <div className="text-xs text-secondary mt-xs">
                                  {reportingTo.presence_status}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted">
                            No reporting manager assigned.
                          </p>
                        )}
                      </div>

                      <div className="card">
                        <div className="card-header">
                          <h3 className="card-title">
                            {scope === "direct" ? "Reportees" : "Team Subtree"}
                          </h3>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => navigate("hierarchy")}
                          >
                            Tree
                          </button>
                        </div>
                        <div className="card-padded">
                          {scopedMembers.length === 0 ? (
                            <p className="text-sm text-muted text-center">
                              No reportees loaded.
                            </p>
                          ) : (
                            <div className="mgr-rail-list">
                              {reporteesPagination.items.map((member) => (
                                <button
                                  type="button"
                                  key={member.id ?? member.email ?? member.full_name}
                                  className="mgr-reportee-btn"
                                  onClick={() => setSelectedReportee(member)}
                                >
                                  <div className="avatar avatar-sm">
                                    {getInitials(member.full_name)}
                                  </div>
                                  <div className="mgr-reportee-info">
                                    <div className="mgr-reportee-name">
                                      {member.full_name}
                                    </div>
                                    <div className="mgr-reportee-sub">
                                      {member.presence_status ||
                                        member.designation ||
                                        "—"}
                                    </div>
                                  </div>
                                  <span
                                    className={`mgr-presence-dot ${getPresenceDotClass(
                                      member.presence_status
                                    )}`}
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <Pagination
                          {...reporteesPagination}
                          onPageChange={setReporteesPage}
                        />
                      </div>
                    </div>

                    {/* Right Inner-Tabbed Portal Card */}
                    <section className="card mgr-portal-card">
                      <div className="mgr-subtabs" role="tablist" aria-label="Portal sections">
                        {INNER_TABS.map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={innerTab === tab.id}
                            className={`mgr-subtab ${innerTab === tab.id ? "active" : ""}`}
                            onClick={() => setInnerTab(tab.id)}
                          >
                            <span>{tab.label}</span>
                            {tab.id === "approvals" && pendingApprovals.length > 0 && (
                              <span className="mgr-subtab-pill">
                                {pendingApprovals.length}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>

                      <div className="mgr-portal-body">
                        {/* Inner Tab: Leave */}
                        {innerTab === "leave" && (
                          <div className="flex-col gap-lg">
                            <div className="flex-between items-center gap-md flex-wrap">
                              <p className="text-sm text-muted">
                                Personal leave balances and self-service history.
                              </p>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => openModal("leave")}
                              >
                                + Apply Leave
                              </button>
                            </div>

                            {hasLeaveBalances ? (
                              <div className="mgr-leave-stack">
                                {leaveBalances.map((lb) => {
                                  const allocated = lb.allocated ?? 0;
                                  const used = lb.used ?? 0;
                                  const available = Math.max(0, allocated - used);
                                  const { tileClass, Icon } = getLeaveIconConfig(lb.code);
                                  return (
                                    <div className="mgr-leave-row" key={lb.leave_type_id}>
                                      <div className="mgr-leave-left">
                                        <span className={`mgr-icon-tile ${tileClass}`}>
                                          <Icon />
                                        </span>
                                        <div>
                                          <div className="text-sm font-semibold text-main">
                                            {lb.name}
                                          </div>
                                          <div className="text-xs text-muted">
                                            Allocated: {allocated} days
                                          </div>
                                        </div>
                                      </div>

                                      <div className="mgr-leave-stats">
                                        <div className="mgr-stat-col">
                                          <span className="mgr-stat-label">Available</span>
                                          <span className="mgr-stat-value">
                                            {available} days
                                          </span>
                                        </div>
                                        <div className="mgr-stat-col">
                                          <span className="mgr-stat-label">Booked</span>
                                          <span className="mgr-stat-value">
                                            {used} days
                                          </span>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        onClick={() => {
                                          setFormError("");
                                          setLeaveForm({
                                            leave_type_id: String(lb.leave_type_id),
                                            start_date: "",
                                            end_date: "",
                                            reason: "",
                                          });
                                          setActiveModal("leave");
                                        }}
                                      >
                                        Apply
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="card">
                                <div className="empty-state">
                                  No leave balances loaded.
                                </div>
                              </div>
                            )}

                            <div className="card">
                              <div className="card-header">
                                <h3 className="card-title">My Leave Requests</h3>
                              </div>
                              {renderMyLeavesTable(myLeavesPagination.items)}
                              <Pagination
                                {...myLeavesPagination}
                                onPageChange={setMyLeavesPage}
                              />
                            </div>
                          </div>
                        )}

                        {/* Inner Tab: Approvals */}
                        {innerTab === "approvals" && (
                          <div className="flex-col gap-md">
                            <div className="mgr-toolbar">
                              <div className="mgr-filter-chips">
                                {[
                                  ["all", "All"],
                                  ["leave", "Leaves"],
                                  ["expense", "Expenses"],
                                  ["resignation", "Resignations"],
                                ].map(([id, label]) => (
                                  <button
                                    key={id}
                                    type="button"
                                    className={`mgr-chip ${
                                      approvalFilter === id ? "active" : ""
                                    }`}
                                    onClick={() => {
                                      setApprovalFilter(id);
                                      setApprovalsPage(1);
                                    }}
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => navigate("approvals")}
                              >
                                Full Queue
                              </button>
                            </div>

                            <div className="card">
                              {renderApprovalsTable(approvalsPagination.items)}
                              <Pagination
                                {...approvalsPagination}
                                onPageChange={setApprovalsPage}
                              />
                            </div>
                          </div>
                        )}

                        {/* Inner Tab: Expenses */}
                        {innerTab === "expenses" && (
                          <div className="flex-col gap-md">
                            <div className="alert alert-info items-center">
                              <Icons.Info />
                              <span>
                                Expense claims above{" "}
                                <strong>{formatCurrency(EXPENSE_ESCALATION_THRESHOLD)}</strong>{" "}
                                automatically escalate to HR after manager approval.
                              </span>
                            </div>

                            <div className="card">
                              <div className="card-header">
                                <h3 className="card-title">Team Expense Claims</h3>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => navigate("expenses")}
                                >
                                  View All
                                </button>
                              </div>
                              {renderTeamExpensesTable(teamExpensesPagination.items)}
                              <Pagination
                                {...teamExpensesPagination}
                                onPageChange={setTeamExpensesPage}
                              />
                            </div>
                          </div>
                        )}

                        {/* Inner Tab: Team Activity */}
                        {innerTab === "activity" && (
                          <div className="flex-col gap-md">
                            {renderActivityFeed(activityPagination.items)}
                            <Pagination
                              {...activityPagination}
                              onPageChange={setActivityPage}
                            />
                          </div>
                        )}

                        {/* Inner Tab: Checklist */}
                        {innerTab === "checklist" && (
                          <div className="flex-col gap-md">
                            {activeResignation && offboardingChecklist.length > 0 && (
                              <div className="card">
                                <div className="card-header">
                                  <h3 className="card-title">Offboarding Checklist</h3>
                                  <span className="badge badge-info">In Progress</span>
                                </div>
                                <div className="checklist-rows">
                                  {offboardingPagination.items.map((item) => (
                                    <div
                                      className="list-row flex-between items-center gap-md"
                                      key={item.id}
                                    >
                                      <div className="flex items-center gap-sm min-w-0">
                                        <span
                                          className={`dot ${
                                            String(item.status).toUpperCase() ===
                                            "COMPLETED"
                                              ? "dot-success"
                                              : "dot-muted"
                                          }`}
                                        />
                                        <span className="text-sm">{item.task_name}</span>
                                      </div>
                                      <div className="checklist-meta">
                                        <span className="checklist-due">
                                          {item.due || "—"}
                                        </span>
                                        <span className="checklist-status">
                                          <span
                                            className={`badge ${getStatusBadgeClass(
                                              item.status
                                            )}`}
                                          >
                                            {item.status}
                                          </span>
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <Pagination
                                  {...offboardingPagination}
                                  onPageChange={setOffboardingPage}
                                />
                              </div>
                            )}

                            <div className="card">
                              <div className="card-header">
                                <h3 className="card-title">
                                  Onboarding & Action Checklist
                                </h3>
                              </div>
                              {checklist.length === 0 ? (
                                <div className="empty-state">
                                  No checklist tasks assigned.
                                </div>
                              ) : (
                                <>
                                  <div className="checklist-rows">
                                    {checklistPagination.items.map((item) => (
                                      <div
                                        className="list-row flex-between items-center gap-md"
                                        key={item.id}
                                      >
                                        <div className="flex items-center gap-sm min-w-0">
                                          <span
                                            className={`dot ${
                                              String(item.status).toUpperCase() ===
                                              "COMPLETED"
                                                ? "dot-success"
                                                : "dot-muted"
                                            }`}
                                          />
                                          <span className="text-sm">
                                            {item.task_name}
                                          </span>
                                        </div>
                                        <div className="checklist-meta">
                                          <span className="checklist-due">
                                            {item.due || "—"}
                                          </span>
                                          <span className="checklist-status">
                                            <span
                                              className={`badge ${getStatusBadgeClass(
                                                item.status
                                              )}`}
                                            >
                                              {item.status}
                                            </span>
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <Pagination
                                    {...checklistPagination}
                                    onPageChange={setChecklistPage}
                                  />
                                </>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Inner Tab: Profile summary (NO Notice Period) */}
                        {innerTab === "profile" && (
                          <div className="flex-col gap-md">
                            <div className="flex-between items-center gap-md flex-wrap">
                              <h3 className="card-title">Employment Summary</h3>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => navigate("profile")}
                              >
                                Manage Full Profile & Separation
                              </button>
                            </div>
                            <div className="card card-padded">
                              {[
                                ["Full Name", manager.full_name || "—"],
                                ["Designation", manager.designation || "—"],
                                ["Department", departmentName || "—"],
                                ["Work Email", manager.email || "—"],
                                ["Joined On", formatShortDate(manager.joined_on)],
                              ].map(([label, value]) => (
                                <div
                                  className="list-row flex-between items-center gap-md text-sm"
                                  key={label}
                                >
                                  <span className="text-muted">{label}</span>
                                  <span className="font-medium text-main">{value}</span>
                                </div>
                              ))}
                              <div className="list-row flex-between items-center gap-md text-sm">
                                <span className="text-muted">Employment Status</span>
                                {employmentStatus ? (
                                  <span
                                    className={`badge ${getStatusBadgeClass(
                                      employmentStatus
                                    )}`}
                                  >
                                    {employmentStatus}
                                  </span>
                                ) : (
                                  <span className="font-medium text-main">—</span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>
                </>
              )}

              {/* ---------- EXECUTIVE DASHBOARD MODE ---------- */}
              {activeView === "dashboard" && (
                <>
                  <div className="greeting-bar">
                    <div className="min-w-0">
                      <h2 className="greeting-title">
                        {getGreeting()}
                        {firstName ? `, ${firstName}` : ""}
                      </h2>
                      <p className="greeting-sub">{greetingMeta}</p>
                    </div>

                    <div className="greeting-actions flex items-center gap-sm flex-wrap">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => navigate("approvals")}
                      >
                        Review Approvals ({pendingApprovals.length})
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => openModal("leave")}
                      >
                        + Apply Leave
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => openModal("expense")}
                      >
                        + Submit Expense
                      </button>
                    </div>
                  </div>

                  <section className="grid grid-4 mb-md">
                    <div className="kpi-card">
                      <span className="kpi-label">
                        {scope === "direct" ? "Direct Reports" : "Full Subtree"}
                      </span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">{scopedMembers.length}</span>
                      </div>
                      <span className="kpi-meta">
                        Direct: {directMembers.length} · Total: {teamMembers.length}
                      </span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Pending Approvals</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">{pendingApprovals.length}</span>
                      </div>
                      <span className="kpi-meta">
                        Leaves, expenses & resignations
                      </span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Open Team Expenses</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">
                          {scopedExpenseApprovals.length > 0
                            ? formatCurrency(openExpenseTotal)
                            : formatCurrency(0)}
                        </span>
                      </div>
                      <span className="kpi-meta">
                        {escalatedExpensesCount > 0
                          ? `${escalatedExpensesCount} above ₹25,000 HR threshold`
                          : "No escalations queued"}
                      </span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Available Leave Days</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">
                          {hasLeaveBalances ? totalAvailableLeave : "—"}
                        </span>
                      </div>
                      <span className="kpi-meta">{leaveBreakdownText}</span>
                    </div>
                  </section>

                  {escalatedExpensesCount > 0 && (
                    <div className="alert alert-warning mb-md items-center" role="status">
                      <Icons.Warning />
                      <span>
                        <strong>HR Escalation Notice:</strong>{" "}
                        {escalatedExpensesCount} expense claim
                        {escalatedExpensesCount === 1 ? "" : "s"} exceed{" "}
                        {formatCurrency(EXPENSE_ESCALATION_THRESHOLD)} and require HR
                        sign-off after manager review.
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm alert-action"
                        onClick={() => navigate("expenses")}
                      >
                        Inspect Claims
                      </button>
                    </div>
                  )}

                  {activeResignation && (
                    <div className="alert alert-danger mb-md items-center" role="status">
                      <Icons.Info />
                      <span>
                        <strong>Resignation ({activeResignation.status}):</strong>{" "}
                        {activeResignation.approved_last_working_day
                          ? `Confirmed last working day is ${formatShortDate(
                              effectiveLwd
                            )}.`
                          : `Requested last working day is ${formatShortDate(
                              effectiveLwd
                            )} (pending review).`}
                      </span>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm alert-action"
                        onClick={() => navigate("profile")}
                      >
                        View Details
                      </button>
                    </div>
                  )}

                  <section className="dash-tables-grid">
                    <div className="card">
                      <div className="card-header">
                        <h3 className="card-title">Pending Approval Queue</h3>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate("approvals")}
                        >
                          View All
                        </button>
                      </div>
                      {renderApprovalsTable(pendingApprovals.slice(0, PAGE_SIZE))}
                    </div>

                    <div className="card">
                      <div className="card-header">
                        <h3 className="card-title">Recent Team Activity</h3>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setInnerTab("activity");
                            navigate("overview");
                          }}
                        >
                          View All
                        </button>
                      </div>
                      <div className="card-padded">
                        {renderActivityFeed(scopedActivity.slice(0, PAGE_SIZE))}
                      </div>
                    </div>
                  </section>
                </>
              )}

              {/* ---------- APPROVALS QUEUE ROUTE ---------- */}
              {activeView === "approvals" && (
                <div className="flex-col gap-md">
                  <div className="mgr-toolbar">
                    <div className="mgr-filter-chips">
                      {[
                        ["all", "All"],
                        ["leave", "Leave Requests"],
                        ["expense", "Expense Claims"],
                        ["resignation", "Resignations"],
                      ].map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          className={`mgr-chip ${approvalFilter === id ? "active" : ""}`}
                          onClick={() => {
                            setApprovalFilter(id);
                            setApprovalsPage(1);
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="search"
                      className="form-input mgr-search-input"
                      placeholder="Search employee or category..."
                      value={approvalSearch}
                      onChange={(e) => {
                        setApprovalSearch(e.target.value);
                        setApprovalsPage(1);
                      }}
                    />
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h3 className="card-title">
                        Approval Queue ({unifiedApprovals.length})
                      </h3>
                      <span className="badge badge-neutral">
                        {scope === "direct" ? "Direct Reports" : "Full Subtree"}
                      </span>
                    </div>
                    {renderApprovalsTable(approvalsPagination.items)}
                    <Pagination
                      {...approvalsPagination}
                      onPageChange={setApprovalsPage}
                    />
                  </div>
                </div>
              )}

              {/* ---------- TEAM CALENDAR ROUTE ---------- */}
              {activeView === "calendar" && (
                <div className="flex-col gap-lg">
                  <div className="card">
                    <div className="card-header">
                      <div className="flex items-center gap-sm">
                        <h3 className="card-title">{currentMonthLabel}</h3>
                        <span className="badge badge-neutral">
                          {scope === "direct" ? "Direct Reports" : "Full Subtree"}
                        </span>
                      </div>
                      <div className="flex items-center gap-xs">
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label="Previous month"
                          onClick={() => shiftMonth(-1)}
                        >
                          <Icons.ChevronLeft />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            const now = new Date();
                            setCalendarMonth({
                              year: now.getFullYear(),
                              month: now.getMonth(),
                            });
                            setCalendarListPage(1);
                          }}
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label="Next month"
                          onClick={() => shiftMonth(1)}
                        >
                          <Icons.ChevronRight />
                        </button>
                      </div>
                    </div>

                    <div className="mgr-cal-grid">
                      {WEEKDAYS.map((day) => (
                        <div className="mgr-cal-weekday" key={day}>
                          {day}
                        </div>
                      ))}

                      {monthCells.map((cell) => {
                        const dayEvents = calendarEvents.filter((ev) =>
                          eventCoversDate(ev.start_date, ev.end_date, cell.iso)
                        );
                        const isToday = cell.iso === todayIso;
                        return (
                          <div
                            key={cell.iso}
                            className={`mgr-cal-cell ${
                              !cell.isCurrentMonth ? "is-outside" : ""
                            } ${isToday ? "is-today" : ""}`}
                          >
                            <div className="mgr-cal-day-row">
                              <span className="mgr-cal-day-num">
                                {cell.date.getDate()}
                              </span>
                              {dayEvents.length > 1 && (
                                <span className="mgr-cal-overlap">
                                  {dayEvents.length} off
                                </span>
                              )}
                            </div>

                            {dayEvents.slice(0, 2).map((ev, i) => {
                              const pending = PENDING_APPROVAL_STATUSES.includes(
                                String(ev.status || "").toUpperCase()
                              );
                              return (
                                <div
                                  key={`${ev.id ?? i}-${cell.iso}`}
                                  className={`mgr-cal-chip ${
                                    pending ? "is-pending" : "is-approved"
                                  }`}
                                  title={`${ev.employee_name || "Employee"} — ${
                                    ev.leave_type || "Leave"
                                  } (${ev.status || ""})`}
                                >
                                  {ev.employee_name || "Employee"}
                                </div>
                              );
                            })}
                            {dayEvents.length > 2 && (
                              <span className="mgr-cal-more">
                                +{dayEvents.length - 2} more
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h3 className="card-title">
                        Scheduled Leaves — {currentMonthLabel}
                      </h3>
                    </div>
                    {monthEvents.length === 0 ? (
                      <div className="empty-state">
                        No scheduled team leaves for this month.
                      </div>
                    ) : (
                      <>
                        <div className="table-wrap">
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th>Employee</th>
                                <th>Leave Type</th>
                                <th>Dates</th>
                                <th className="cell-right">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {calendarListPagination.items.map((ev, idx) => (
                                <tr key={ev.id ?? idx}>
                                  <td className="font-medium">
                                    {ev.employee_name || "Employee"}
                                  </td>
                                  <td>{ev.leave_type || "Leave"}</td>
                                  <td className="cell-nowrap">
                                    {formatLeaveRange(ev.start_date, ev.end_date)}
                                  </td>
                                  <td className="cell-right">
                                    <span
                                      className={`badge ${getStatusBadgeClass(
                                        ev.status
                                      )}`}
                                    >
                                      {ev.status || "—"}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <Pagination
                          {...calendarListPagination}
                          onPageChange={setCalendarListPage}
                        />
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* ---------- TEAM EXPENSES ROUTE ---------- */}
              {activeView === "expenses" && (
                <div className="flex-col gap-md">
                  <section className="grid grid-3">
                    <div className="kpi-card">
                      <span className="kpi-label">Total Open Value</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">
                          {formatCurrency(openExpenseTotal)}
                        </span>
                      </div>
                      <span className="kpi-meta">Submitted / Queued claims</span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Above ₹25,000 Threshold</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">{escalatedExpensesCount}</span>
                      </div>
                      <span className="kpi-meta">Auto-escalated to HR</span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Claims in Scope</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">
                          {scopedExpenseApprovals.length}
                        </span>
                      </div>
                      <span className="kpi-meta">
                        {scope === "direct" ? "Direct Reports" : "Full Subtree"}
                      </span>
                    </div>
                  </section>

                  <div className="mgr-toolbar">
                    <input
                      type="search"
                      className="form-input mgr-search-input"
                      placeholder="Filter by employee, category, or status..."
                      value={expenseSearch}
                      onChange={(e) => {
                        setExpenseSearch(e.target.value);
                        setTeamExpensesPage(1);
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openModal("expense")}
                    >
                      + Submit My Expense
                    </button>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h3 className="card-title">Team Expense Claims</h3>
                    </div>
                    {renderTeamExpensesTable(teamExpensesPagination.items)}
                    <Pagination
                      {...teamExpensesPagination}
                      onPageChange={setTeamExpensesPage}
                    />
                  </div>
                </div>
              )}

              {/* ---------- ORG HIERARCHY ROUTE ---------- */}
              {activeView === "hierarchy" && (
                <div className="flex-col gap-md">
                  <div className="mgr-toolbar">
                    <p className="text-sm text-muted">
                      Click any team member to inspect details in the slide-over drawer.
                    </p>
                    <div className="flex items-center gap-xs">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={handleExpandAll}
                      >
                        Expand All
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={handleCollapseAll}
                      >
                        Collapse All
                      </button>
                    </div>
                  </div>

                  <div className="card card-padded">
                    {teamMembers.length === 0 ? (
                      <div className="empty-state">
                        No reporting hierarchy records loaded.
                      </div>
                    ) : (
                      <div className="mgr-tree-list">
                        {renderTreeNode(hierarchyTree)}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ---------- MY PAYSLIPS ROUTE ---------- */}
              {activeView === "payslips" && (
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">Payroll History</h3>
                    {payslips.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setPayVisible((v) => !v)}
                      >
                        {payVisible ? "Hide Figures" : "Show Figures"}
                      </button>
                    )}
                  </div>
                  {payslips.length === 0 ? (
                    <div className="empty-state">No payslips available.</div>
                  ) : (
                    <>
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
                            {payslipsPagination.items.map((slip) => (
                              <tr key={slip.id}>
                                <td className="cell-nowrap font-medium">
                                  {formatPayPeriod(slip.month, slip.year)}
                                </td>
                                <td
                                  className={`cell-right cell-nowrap ${
                                    !payVisible ? "cell-masked" : ""
                                  }`}
                                >
                                  {payVisible
                                    ? formatCurrency(slip.gross_pay)
                                    : "••••••"}
                                </td>
                                <td
                                  className={`cell-right cell-nowrap ${
                                    !payVisible ? "cell-masked" : ""
                                  }`}
                                >
                                  {payVisible
                                    ? formatCurrency(slip.deductions)
                                    : "••••••"}
                                </td>
                                <td
                                  className={`cell-right cell-nowrap font-semibold ${
                                    !payVisible ? "cell-masked" : ""
                                  }`}
                                >
                                  {payVisible
                                    ? formatCurrency(slip.net_pay)
                                    : "••••••"}
                                </td>
                                <td className="cell-center">
                                  <span
                                    className={`badge ${getStatusBadgeClass(
                                      slip.status
                                    )}`}
                                  >
                                    {slip.status}
                                  </span>
                                </td>
                                <td className="cell-right">
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => handleDownloadPayslip(slip)}
                                  >
                                    Download PDF
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <Pagination
                        {...payslipsPagination}
                        onPageChange={setPayslipsPage}
                      />
                    </>
                  )}
                </div>
              )}

              {/* ---------- PROFILE & SEPARATION ROUTE (NO Notice Period) ---------- */}
              {activeView === "profile" && (
                <div className="flex-col gap-lg">
                  <div className="card card-padded profile-hero">
                    <div className="flex items-center gap-lg min-w-0">
                      <div className="avatar avatar-lg">
                        {getInitials(manager.full_name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-sm flex-wrap">
                          <h2 className="greeting-title">{displayName}</h2>
                          {employmentStatus && (
                            <span
                              className={`badge ${getStatusBadgeClass(
                                employmentStatus
                              )}`}
                            >
                              {employmentStatus}
                            </span>
                          )}
                        </div>
                        <p className="greeting-sub mt-xs">
                          {[manager.designation, departmentName]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-sm flex-wrap">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => openModal("leave")}
                      >
                        + Apply Leave
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => navigate("payslips")}
                      >
                        View Payslips
                      </button>
                    </div>
                  </div>

                  <div className="profile-grid">
                    <div className="profile-stack">
                      <div className="card card-padded">
                        <h3 className="card-title mb-sm">
                          Manager Profile & Employment
                        </h3>
                        {[
                          ["Full Name", manager.full_name || "—"],
                          ["Designation", manager.designation || "—"],
                          ["Department", departmentName || "—"],
                          ["Work Email", manager.email || "—"],
                          ["Joined On", formatShortDate(manager.joined_on)],
                        ].map(([label, value]) => (
                          <div
                            className="list-row flex-between items-center gap-md text-sm"
                            key={label}
                          >
                            <span className="text-muted">{label}</span>
                            <span className="font-medium text-main">{value}</span>
                          </div>
                        ))}
                        <div className="list-row flex-between items-center gap-md text-sm">
                          <span className="text-muted">Employment Status</span>
                          {employmentStatus ? (
                            <span
                              className={`badge ${getStatusBadgeClass(
                                employmentStatus
                              )}`}
                            >
                              {employmentStatus}
                            </span>
                          ) : (
                            <span className="font-medium text-main">—</span>
                          )}
                        </div>
                      </div>

                      <div className="card card-padded">
                        <h3 className="card-title mb-sm">Reporting Manager</h3>
                        {reportingTo?.full_name ? (
                          <div className="manager-box">
                            <div className="avatar avatar-navy">
                              {getInitials(reportingTo.full_name)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-base font-semibold text-main">
                                {reportingTo.full_name}
                              </div>
                              {reportingTo.designation && (
                                <div className="text-xs text-muted">
                                  {reportingTo.designation}
                                </div>
                              )}
                              {reportingTo.email && (
                                <div className="text-xs text-secondary mt-xs">
                                  {reportingTo.email}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted">
                            No reporting manager assigned.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="profile-stack">
                      <div className="card card-padded">
                        <div className="flex-between items-center gap-md mb-sm">
                          <h3 className="card-title">
                            Contact & Emergency Details
                          </h3>
                          {!isEditingContact && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                setContactForm(contactProfile);
                                setContactError("");
                                setContactSavedMsg("");
                                setIsEditingContact(true);
                              }}
                            >
                              Edit
                            </button>
                          )}
                        </div>

                        {contactSavedMsg && (
                          <div className="alert alert-success mb-sm items-center">
                            <Icons.CheckCircle />
                            <span>{contactSavedMsg}</span>
                          </div>
                        )}

                        {!isEditingContact ? (
                          <>
                            <div className="list-row flex-between items-center gap-md text-sm">
                              <span className="text-muted">Phone Number</span>
                              <span className="font-medium text-main">
                                {contactProfile.phone || "—"}
                              </span>
                            </div>
                            <div className="list-row flex-between items-center gap-md text-sm">
                              <span className="text-muted">Location</span>
                              <span className="font-medium text-main">
                                {contactProfile.location || "—"}
                              </span>
                            </div>
                            <div className="list-row flex-between items-center gap-md text-sm">
                              <span className="text-muted">Emergency Contact</span>
                              <span className="font-medium text-main">
                                {contactProfile.emergency_contact_name || "—"}
                              </span>
                            </div>
                            <div className="list-row flex-between items-center gap-md text-sm">
                              <span className="text-muted">Emergency Phone</span>
                              <span className="font-medium text-main">
                                {contactProfile.emergency_contact_phone || "—"}
                              </span>
                            </div>
                          </>
                        ) : (
                          <form className="flex-col gap-md" onSubmit={handleContactSave}>
                            {contactError && (
                              <div className="form-error">{contactError}</div>
                            )}
                            <div className="form-group">
                              <label className="form-label" htmlFor="mgr-prof-phone">
                                Phone Number
                              </label>
                              <input
                                id="mgr-prof-phone"
                                type="tel"
                                className="form-input"
                                value={contactForm.phone}
                                onChange={(e) =>
                                  setContactForm((prev) => ({
                                    ...prev,
                                    phone: e.target.value,
                                  }))
                                }
                                required
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label" htmlFor="mgr-prof-loc">
                                Location
                              </label>
                              <input
                                id="mgr-prof-loc"
                                type="text"
                                className="form-input"
                                value={contactForm.location}
                                onChange={(e) =>
                                  setContactForm((prev) => ({
                                    ...prev,
                                    location: e.target.value,
                                  }))
                                }
                              />
                            </div>
                            <div className="form-row-2">
                              <div className="form-group">
                                <label className="form-label" htmlFor="mgr-ec-name">
                                  Emergency Contact
                                </label>
                                <input
                                  id="mgr-ec-name"
                                  type="text"
                                  className="form-input"
                                  value={contactForm.emergency_contact_name}
                                  onChange={(e) =>
                                    setContactForm((prev) => ({
                                      ...prev,
                                      emergency_contact_name: e.target.value,
                                    }))
                                  }
                                  required
                                />
                              </div>
                              <div className="form-group">
                                <label className="form-label" htmlFor="mgr-ec-phone">
                                  Emergency Phone
                                </label>
                                <input
                                  id="mgr-ec-phone"
                                  type="tel"
                                  className="form-input"
                                  value={contactForm.emergency_contact_phone}
                                  onChange={(e) =>
                                    setContactForm((prev) => ({
                                      ...prev,
                                      emergency_contact_phone: e.target.value,
                                    }))
                                  }
                                  required
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-sm">
                              <button
                                type="submit"
                                className="btn btn-primary btn-sm"
                                disabled={isSubmitting}
                              >
                                {isSubmitting ? "Saving..." : "Save Changes"}
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                disabled={isSubmitting}
                                onClick={() => {
                                  setIsEditingContact(false);
                                  setContactError("");
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </div>

                      <div className="card card-padded">
                        <div className="flex-between items-center gap-md mb-sm">
                          <h3 className="card-title">Latest Compensation</h3>
                          {latestPayslip && (
                            <button
                              type="button"
                              className="btn-icon"
                              aria-label={
                                payVisible ? "Hide compensation" : "Show compensation"
                              }
                              onClick={() => setPayVisible((v) => !v)}
                            >
                              {payVisible ? <Icons.EyeOff /> : <Icons.Eye />}
                            </button>
                          )}
                        </div>
                        {latestPayslip ? (
                          <>
                            <div className="list-row flex-between items-center gap-md text-sm">
                              <span className="text-muted">Latest Pay Period</span>
                              <span className="font-medium text-main">
                                {formatPayPeriod(
                                  latestPayslip.month,
                                  latestPayslip.year
                                )}
                              </span>
                            </div>
                            <div className="list-row flex-between items-center gap-md text-sm">
                              <span className="text-muted">Net Pay</span>
                              <span
                                className={`font-semibold text-main ${
                                  !payVisible ? "cell-masked" : ""
                                }`}
                              >
                                {payVisible
                                  ? formatCurrency(latestPayslip.net_pay)
                                  : "₹•••,•••.••"}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="btn btn-navy w-full mt-md"
                              onClick={() => handleDownloadPayslip(latestPayslip)}
                            >
                              Download Latest Payslip (PDF)
                            </button>
                          </>
                        ) : (
                          <p className="text-sm text-muted">
                            No payslips finalized yet.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Separation & Resignation (No Notice Period) */}
                  <section className="card card-padded resign-zone">
                    <div className="flex-between items-center gap-md flex-wrap mb-md">
                      <div>
                        <div className="flex items-center gap-sm flex-wrap">
                          <h3 className="card-title text-danger">
                            Separation & Resignation
                          </h3>
                          {activeResignation && (
                            <span
                              className={`badge ${getStatusBadgeClass(
                                activeResignation.status
                              )}`}
                            >
                              {activeResignation.status}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted mt-xs">
                          Submit, track, or withdraw a formal resignation request.
                        </p>
                      </div>

                      {!activeResignation ? (
                        <button
                          type="button"
                          className="btn btn-danger-outline"
                          onClick={() => openModal("resign")}
                        >
                          Submit Resignation
                        </button>
                      ) : (
                        <div className="flex items-center gap-sm flex-wrap">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setInnerTab("checklist");
                              navigate("overview");
                            }}
                          >
                            Offboarding Checklist
                          </button>
                          {canWithdraw && (
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => openModal("withdraw_resign")}
                            >
                              Withdraw Request
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {resignNotice && (
                      <div className="alert alert-success mb-md items-center" role="status">
                        <Icons.CheckCircle />
                        <span>{resignNotice}</span>
                        <button
                          type="button"
                          className="alert-dismiss"
                          aria-label="Dismiss message"
                          onClick={() => setResignNotice("")}
                        >
                          ×
                        </button>
                      </div>
                    )}

                    <div className={activeResignation ? "resign-summary-grid mb-md" : "mb-md"}>
                      <div className="kpi-card resign-metric">
                        <span className="kpi-label">Employment Status</span>
                        <div className="kpi-value-wrap">
                          {employmentStatus ? (
                            <span
                              className={`badge ${getStatusBadgeClass(
                                employmentStatus
                              )}`}
                            >
                              {employmentStatus}
                            </span>
                          ) : (
                            <span className="kpi-value">—</span>
                          )}
                        </div>
                        <span className="kpi-meta">{departmentName || "—"}</span>
                      </div>

                      {activeResignation && (
                        <div className="kpi-card resign-metric">
                          <span className="kpi-label">Days Until LWD</span>
                          <div className="kpi-value-wrap">
                            <span className="kpi-value">
                              {getDaysUntil(effectiveLwd)}
                            </span>
                          </div>
                          <span className="kpi-meta">
                            Target: {formatShortDate(effectiveLwd)}
                          </span>
                        </div>
                      )}
                    </div>

                    {!activeResignation ? (
                      <div className="alert alert-info">
                        <Icons.Info />
                        <span>
                          Submitting a resignation notifies{" "}
                          <strong>
                            {reportingTo?.full_name || "your reporting manager"}
                          </strong>{" "}
                          and HR. Direct-report handover reassignment is coordinated
                          with HR prior to offboarding completion.
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="stepper mb-md">
                          {getResignationSteps(activeResignation.status).map(
                            (step, index) => (
                              <div className={`step ${step.state}`} key={step.label}>
                                <div className="step-indicator">{index + 1}</div>
                                <div>
                                  <div className="step-title">{step.label}</div>
                                  <div className="step-desc">{step.desc}</div>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                        <hr className="divider" />
                        <div className="resign-summary-grid text-sm">
                          <div className="flex-between items-center gap-md">
                            <span className="text-muted">Reason Category</span>
                            <span className="font-medium text-main">
                              {activeResignation.reason_category || "—"}
                            </span>
                          </div>
                          <div className="flex-between items-center gap-md">
                            <span className="text-muted">Requested LWD</span>
                            <span className="font-medium text-main">
                              {formatShortDate(
                                activeResignation.requested_last_working_day
                              )}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </section>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ---------- Reportee Detail Slide-Over Drawer ---------- */}
      {selectedReportee && (
        <div
          className="mgr-drawer-backdrop"
          onClick={() => setSelectedReportee(null)}
        >
          <aside
            className="mgr-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Team member details"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mgr-drawer-header">
              <div className="flex items-center gap-sm min-w-0">
                <div className="avatar avatar-navy">
                  {getInitials(selectedReportee.full_name)}
                </div>
                <div className="min-w-0">
                  <div className="text-base font-bold text-main">
                    {selectedReportee.full_name}
                  </div>
                  <div className="text-xs text-muted">
                    {selectedReportee.designation || "—"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                aria-label="Close drawer"
                onClick={() => setSelectedReportee(null)}
              >
                ×
              </button>
            </div>

            <div className="mgr-drawer-body">
              <div className="flex items-center gap-xs flex-wrap">
                <span
                  className={`badge ${
                    isMemberDirect(selectedReportee, manager.id)
                      ? "badge-info"
                      : "badge-neutral"
                  }`}
                >
                  {isMemberDirect(selectedReportee, manager.id)
                    ? "Direct Report"
                    : "Indirect Report"}
                </span>
                {selectedReportee.presence_status && (
                  <span
                    className={`badge ${getStatusBadgeClass(
                      selectedReportee.presence_status
                    )}`}
                  >
                    {selectedReportee.presence_status}
                  </span>
                )}
              </div>

              <div className="card card-padded">
                {[
                  ["Department", selectedReportee.department_name || "—"],
                  ["Work Email", selectedReportee.email || "—"],
                  ["Phone", selectedReportee.phone || "—"],
                  ["Location", selectedReportee.location || "—"],
                  ["Joined On", formatShortDate(selectedReportee.joined_on)],
                  [
                    "Employment Status",
                    selectedReportee.employment_status || "—",
                  ],
                ].map(([label, value]) => (
                  <div
                    className="list-row flex-between items-center gap-md text-sm"
                    key={label}
                  >
                    <span className="text-muted">{label}</span>
                    <span className="font-medium text-main">{value}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-3">
                <div className="kpi-card">
                  <span className="kpi-label">Active Leave</span>
                  <span className="kpi-value">
                    {selectedReportee.active_leave_count ?? 0}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Pending</span>
                  <span className="kpi-value">
                    {selectedReportee.pending_approvals_count ?? 0}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Open Claims</span>
                  <span className="text-sm font-bold text-main">
                    {selectedReportee.open_expense_total !== undefined
                      ? formatCurrency(selectedReportee.open_expense_total)
                      : "—"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mgr-drawer-footer">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setApprovalSearch(selectedReportee.full_name || "");
                  setApprovalFilter("all");
                  setApprovalsPage(1);
                  setSelectedReportee(null);
                  navigate("approvals");
                }}
              >
                View Approvals
              </button>
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={() => setSelectedReportee(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ---------- Review / Approve / Reject Modal ---------- */}
      {activeModal === "review" && reviewTarget && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mgr-review-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="mgr-review-title" className="card-title">
                {reviewTarget.decision === "REJECT"
                  ? "Reject Request"
                  : reviewTarget.item.__kind === "expense" &&
                    (Number(reviewTarget.item.amount) >
                      EXPENSE_ESCALATION_THRESHOLD ||
                      Boolean(reviewTarget.item.requires_hr_escalation))
                  ? "Approve & Escalate to HR"
                  : "Approve Request"}
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleReviewSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <div className="card card-padded">
                  <div className="font-semibold text-main">
                    {reviewTarget.item.employee_name || "Employee"}
                  </div>
                  <div className="text-sm text-secondary mt-xs">
                    {renderApprovalSummary(reviewTarget.item)}
                  </div>
                  {reviewTarget.item.reason && (
                    <p className="text-xs text-muted mt-sm">
                      Note: {reviewTarget.item.reason}
                    </p>
                  )}
                  {reviewTarget.item.comments && (
                    <p className="text-xs text-muted mt-sm">
                      Comments: {reviewTarget.item.comments}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-review-remarks">
                    Remarks{" "}
                    {reviewTarget.decision === "REJECT"
                      ? "(required)"
                      : "(optional)"}
                  </label>
                  <textarea
                    id="mgr-review-remarks"
                    className="form-textarea"
                    placeholder={
                      reviewTarget.decision === "REJECT"
                        ? "Explain why this request is rejected..."
                        : "Add an optional note for the employee or HR..."
                    }
                    value={reviewRemarks}
                    onChange={(e) => setReviewRemarks(e.target.value)}
                    required={reviewTarget.decision === "REJECT"}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`btn ${
                    reviewTarget.decision === "REJECT"
                      ? "btn-danger"
                      : "btn-navy"
                  }`}
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Processing..."
                    : reviewTarget.decision === "REJECT"
                    ? "Confirm Rejection"
                    : "Confirm Approval"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Self-Service Apply Leave Modal ---------- */}
      {activeModal === "leave" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mgr-leave-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="mgr-leave-title" className="card-title">
                Apply for Leave
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleLeaveSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                {!hasLeaveBalances && (
                  <div className="form-hint">
                    Leave types have not loaded yet. Connect your leave balances
                    endpoint before submitting.
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-leave-type">
                    Leave Type
                  </label>
                  <select
                    id="mgr-leave-type"
                    className="form-select"
                    value={leaveForm.leave_type_id}
                    disabled={!hasLeaveBalances}
                    onChange={(e) =>
                      setLeaveForm((prev) => ({
                        ...prev,
                        leave_type_id: e.target.value,
                      }))
                    }
                  >
                    {leaveBalances.map((lb) => (
                      <option key={lb.leave_type_id} value={lb.leave_type_id}>
                        {lb.name} ({Math.max(0, (lb.allocated ?? 0) - (lb.used ?? 0))}{" "}
                        left)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="mgr-leave-start">
                      Start Date
                    </label>
                    <input
                      id="mgr-leave-start"
                      type="date"
                      className="form-input"
                      value={leaveForm.start_date}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({
                          ...prev,
                          start_date: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="mgr-leave-end">
                      End Date
                    </label>
                    <input
                      id="mgr-leave-end"
                      type="date"
                      className="form-input"
                      min={leaveForm.start_date || undefined}
                      value={leaveForm.end_date}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({
                          ...prev,
                          end_date: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>
                {computedLeaveDays > 0 && (
                  <p className="text-xs text-muted">
                    Total requested: <strong>{computedLeaveDays}</strong>{" "}
                    {computedLeaveDays === 1 ? "day" : "days"}
                  </p>
                )}
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-leave-reason">
                    Reason
                  </label>
                  <textarea
                    id="mgr-leave-reason"
                    className="form-textarea"
                    placeholder="Briefly describe your leave request..."
                    value={leaveForm.reason}
                    onChange={(e) =>
                      setLeaveForm((prev) => ({
                        ...prev,
                        reason: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting || !hasLeaveBalances}
                >
                  {isSubmitting ? "Submitting..." : "Submit Leave Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Self-Service Submit Expense Modal ---------- */}
      {activeModal === "expense" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mgr-expense-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="mgr-expense-title" className="card-title">
                Submit Expense Claim
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleExpenseSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                {Number(expenseForm.amount) > EXPENSE_ESCALATION_THRESHOLD && (
                  <div className="form-hint">
                    Claims above {formatCurrency(EXPENSE_ESCALATION_THRESHOLD)}{" "}
                    will route to HR / Finance for final approval.
                  </div>
                )}
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="mgr-exp-cat">
                      Category
                    </label>
                    <select
                      id="mgr-exp-cat"
                      className="form-select"
                      value={expenseForm.category}
                      onChange={(e) =>
                        setExpenseForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                    >
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="mgr-exp-amt">
                      Amount (INR)
                    </label>
                    <input
                      id="mgr-exp-amt"
                      type="number"
                      min="1"
                      step="0.01"
                      className="form-input"
                      placeholder="0.00"
                      value={expenseForm.amount}
                      onChange={(e) =>
                        setExpenseForm((prev) => ({
                          ...prev,
                          amount: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-exp-date">
                    Expense Date
                  </label>
                  <input
                    id="mgr-exp-date"
                    type="date"
                    className="form-input"
                    value={expenseForm.expense_date}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        expense_date: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-exp-desc">
                    Description
                  </label>
                  <textarea
                    id="mgr-exp-desc"
                    className="form-textarea"
                    placeholder="What was this expense for?"
                    value={expenseForm.description}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-exp-receipt">
                    Receipt (optional)
                  </label>
                  <input
                    id="mgr-exp-receipt"
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="form-input"
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        receipt: e.target.files?.[0] || null,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Expense Claim"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Submit Resignation Modal (NO Notice Period) ---------- */}
      {activeModal === "resign" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mgr-resign-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="mgr-resign-title" className="card-title text-danger">
                Submit Resignation
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleResignSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="mgr-resign-date">
                      Resignation Date
                    </label>
                    <input
                      id="mgr-resign-date"
                      type="date"
                      className="form-input"
                      value={resignForm.resignation_date}
                      onChange={(e) =>
                        setResignForm((prev) => ({
                          ...prev,
                          resignation_date: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="mgr-resign-lwd">
                      Requested Last Working Day
                    </label>
                    <input
                      id="mgr-resign-lwd"
                      type="date"
                      className="form-input"
                      min={resignForm.resignation_date || undefined}
                      value={resignForm.requested_lwd}
                      onChange={(e) =>
                        setResignForm((prev) => ({
                          ...prev,
                          requested_lwd: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-resign-reason">
                    Reason Category
                  </label>
                  <select
                    id="mgr-resign-reason"
                    className="form-select"
                    value={resignForm.reason_category}
                    onChange={(e) =>
                      setResignForm((prev) => ({
                        ...prev,
                        reason_category: e.target.value,
                      }))
                    }
                  >
                    {RESIGNATION_REASONS.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-resign-comments">
                    Resignation Note / Comments
                  </label>
                  <textarea
                    id="mgr-resign-comments"
                    className="form-textarea"
                    placeholder="Share your reason and transition plan..."
                    value={resignForm.comments}
                    onChange={(e) =>
                      setResignForm((prev) => ({
                        ...prev,
                        comments: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-resign-handover">
                    Handover Notes (optional)
                  </label>
                  <textarea
                    id="mgr-resign-handover"
                    className="form-textarea"
                    placeholder="Direct-report transition and ongoing projects..."
                    value={resignForm.handover_notes}
                    onChange={(e) =>
                      setResignForm((prev) => ({
                        ...prev,
                        handover_notes: e.target.value,
                      }))
                    }
                  />
                </div>
                <label className="checkbox-row" htmlFor="mgr-resign-confirm">
                  <input
                    id="mgr-resign-confirm"
                    type="checkbox"
                    checked={resignForm.confirmed}
                    onChange={(e) =>
                      setResignForm((prev) => ({
                        ...prev,
                        confirmed: e.target.checked,
                      }))
                    }
                  />
                  <span>
                    I understand this initiates a formal resignation request and
                    notifies my reporting manager and HR.
                  </span>
                </label>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Submitting..."
                    : "Confirm & Submit Resignation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Withdraw Resignation Modal ---------- */}
      {activeModal === "withdraw_resign" && activeResignation && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mgr-withdraw-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="mgr-withdraw-title" className="card-title">
                Withdraw Resignation
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleWithdrawSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <p className="text-sm text-secondary">
                  This cancels your pending resignation request and restores
                  your status to <strong>ACTIVE</strong>.
                </p>
                <div className="form-group">
                  <label className="form-label" htmlFor="mgr-withdraw-reason">
                    Reason for Withdrawal (optional)
                  </label>
                  <textarea
                    id="mgr-withdraw-reason"
                    className="form-textarea"
                    placeholder="Add a brief note for your manager and HR..."
                    value={withdrawReason}
                    onChange={(e) => setWithdrawReason(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Keep Request
                </button>
                <button
                  type="submit"
                  className="btn btn-navy"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Withdrawing..." : "Withdraw Resignation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Logout Confirmation Modal ---------- */}
      {activeModal === "logout" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mgr-logout-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="mgr-logout-title" className="card-title">
                Log out of CoreHR?
              </h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p className="text-sm text-secondary">
                You are signed in as <strong>{displayName}</strong>. You will
                need to sign in again to access the manager portal.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={closeModal}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={isSubmitting}
                onClick={handleConfirmLogout}
              >
                {isSubmitting ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;