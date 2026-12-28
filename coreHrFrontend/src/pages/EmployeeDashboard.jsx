import { useEffect, useState } from "react";
import "../styles/EmployeeDashboard.css";

const PAGE_SIZE = 5;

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
  Dashboard: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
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
  Checklist: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <polyline points="8 12 11 15 16 9" />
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
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", Icon: Icons.Dashboard },
  { id: "leaves", label: "My Leaves", Icon: Icons.Calendar },
  { id: "expenses", label: "My Expenses", Icon: Icons.Receipt },
  { id: "payslips", label: "Payslips", Icon: Icons.Payslip },
  { id: "checklist", label: "Checklist", Icon: Icons.Checklist },
  { id: "profile", label: "Profile", Icon: Icons.Profile },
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

const addDaysToIso = (isoDate, days) => {
  const d = parseLocalDate(isoDate);
  if (!d || typeof days !== "number") return "";
  d.setDate(d.getDate() + days);
  return toLocalIsoDate(d);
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

  const sMonthDay = s.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const eMonthDay = e.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  if (s.getFullYear() === e.getFullYear()) {
    return `${sMonthDay} – ${eMonthDay}, ${e.getFullYear()}`;
  }
  return `${sMonthDay}, ${s.getFullYear()} – ${eMonthDay}, ${e.getFullYear()}`;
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
    ["HR_APPROVED", "APPROVED", "REIMBURSED", "FINALIZED", "COMPLETED", "ACTIVE"].includes(
      normalized
    )
  ) {
    return "badge-success";
  }
  if (
    ["PENDING", "PENDING_MANAGER", "SUBMITTED", "QUEUED", "PROCESSING"].includes(normalized)
  ) {
    return "badge-warning";
  }
  if (["MANAGER_APPROVED", "NOTICE_PERIOD", "RESIGNATION_PENDING"].includes(normalized)) {
    return "badge-info";
  }
  if (["REJECTED", "CANCELLED"].includes(normalized)) {
    return "badge-danger";
  }
  return "badge-neutral";
};

const getLeaveFillClass = (code) => {
  if (code === "CL") return "leave-fill--casual";
  if (code === "SL") return "leave-fill--sick";
  return "leave-fill--earned";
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

const createInitialResignForm = (todayIso, noticePeriodDays) => ({
  resignation_date: todayIso,
  requested_lwd:
    typeof noticePeriodDays === "number" ? addDaysToIso(todayIso, noticePeriodDays) : "",
  reason_category: RESIGNATION_REASONS[0],
  comments: "",
  handover_notes: "",
  confirmed: false,
});

const extractContactProfile = (emp) => ({
  phone: emp?.phone || "",
  location: emp?.location || "",
  emergency_contact_name: emp?.emergency_contact_name || "",
  emergency_contact_phone: emp?.emergency_contact_phone || "",
});

/* ---------- Component ---------- */
const EmployeeDashboard = ({
  data = null,
  loading = false,
  error = "",
  onRetry,
  onLogout,
  onSubmitLeave,
  onSubmitExpense,
  onSubmitResignation,
  onWithdrawResignation,
  onUpdateProfile,
  onDownloadPayslip,
}) => {
  const safeData = data || {};
  const employee = safeData.employee || {};
  const departmentName = employee.department?.department_name || "";
  const manager = employee.manager || null;
  const noticePeriodDays =
    typeof employee.notice_period_days === "number" ? employee.notice_period_days : null;
  const leaveBalances = Array.isArray(safeData.leaveBalances) ? safeData.leaveBalances : [];
  const payslips = Array.isArray(safeData.payslips) ? safeData.payslips : [];
  const checklist = Array.isArray(safeData.checklist) ? safeData.checklist : [];
  const offboardingChecklist = Array.isArray(safeData.offboardingChecklist)
    ? safeData.offboardingChecklist
    : [];
  const teamOverlapNotices = Array.isArray(safeData.teamOverlapNotices)
    ? safeData.teamOverlapNotices
    : [];

  const latestPayslip = payslips[0] || null;
  const displayName = employee.full_name?.trim() || "Employee";
  const firstName = employee.full_name?.trim()
    ? employee.full_name.trim().split(/\s+/)[0]
    : "";
  const todayIso = toLocalIsoDate();
  const standardLwdIso =
    noticePeriodDays !== null ? addDaysToIso(todayIso, noticePeriodDays) : "";

  const [activeRoute, setActiveRoute] = useState("dashboard");
  const [scrollToResign, setScrollToResign] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false); // Desktop toggle
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile drawer
  const [payVisible, setPayVisible] = useState(false);
  // "leave" | "expense" | "resign" | "withdraw_resign" | "logout" | null
  const [activeModal, setActiveModal] = useState(null);

  // Per-table pagination state (5 rows per page)
  const [leavesPage, setLeavesPage] = useState(1);
  const [expensesPage, setExpensesPage] = useState(1);
  const [payslipsPage, setPayslipsPage] = useState(1);
  const [checklistPage, setChecklistPage] = useState(1);
  const [offboardingPage, setOffboardingPage] = useState(1);

  // Local mirrors synced strictly from backend `data` prop
  const [leaveRequests, setLeaveRequests] = useState(() =>
    Array.isArray(safeData.leaveRequests) ? safeData.leaveRequests : []
  );
  const [expenseClaims, setExpenseClaims] = useState(() =>
    Array.isArray(safeData.expenseClaims) ? safeData.expenseClaims : []
  );
  const [resignations, setResignations] = useState(() =>
    Array.isArray(safeData.resignations) ? safeData.resignations : []
  );
  const [resignNotice, setResignNotice] = useState("");

  // Editable self-service contact details on Profile page
  const [contactProfile, setContactProfile] = useState(() =>
    extractContactProfile(employee)
  );
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [contactForm, setContactForm] = useState(() =>
    extractContactProfile(employee)
  );
  const [contactError, setContactError] = useState("");
  const [contactSavedMsg, setContactSavedMsg] = useState("");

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
    createInitialResignForm(todayIso, noticePeriodDays)
  );
  const [withdrawReason, setWithdrawReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const nextData = data || {};
    setLeaveRequests(Array.isArray(nextData.leaveRequests) ? nextData.leaveRequests : []);
    setExpenseClaims(Array.isArray(nextData.expenseClaims) ? nextData.expenseClaims : []);
    setResignations(Array.isArray(nextData.resignations) ? nextData.resignations : []);
    const nextContact = extractContactProfile(nextData.employee);
    setContactProfile(nextContact);
    setContactForm(nextContact);
  }, [data]);

  useEffect(() => {
    if (activeRoute === "profile" && scrollToResign) {
      document
        .getElementById("resignation-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setScrollToResign(false);
    }
  }, [activeRoute, scrollToResign]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        setFormError("");
        setActiveModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal, isSubmitting]);

  /* Derived KPI, status & pagination slices */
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
  const pendingApprovalCount = leaveRequests.filter(
    (r) => String(r.status).toUpperCase() === "PENDING"
  ).length;
  const openExpenseCount = expenseClaims.filter((c) =>
    ["SUBMITTED", "APPROVED", "QUEUED"].includes(String(c.status).toUpperCase())
  ).length;

  const activeResignation =
    resignations.find((r) =>
      ACTIVE_RESIGNATION_STATUSES.includes(String(r.status).toUpperCase())
    ) || null;
  const canWithdraw =
    activeResignation &&
    WITHDRAWABLE_STATUSES.includes(String(activeResignation.status).toUpperCase());
  const effectiveLwd =
    activeResignation?.approved_last_working_day ||
    activeResignation?.requested_last_working_day ||
    null;
  const employmentStatus = activeResignation
    ? activeResignation.status === "NOTICE_PERIOD"
      ? "NOTICE_PERIOD"
      : "RESIGNATION_PENDING"
    : employee.employment_status || "";

  const leavesPagination = paginateRows(leaveRequests, leavesPage);
  const expensesPagination = paginateRows(expenseClaims, expensesPage);
  const payslipsPagination = paginateRows(payslips, payslipsPage);
  const checklistPagination = paginateRows(checklist, checklistPage);
  const offboardingPagination = paginateRows(offboardingChecklist, offboardingPage);

  const computedLeaveDays = getDaysInclusive(leaveForm.start_date, leaveForm.end_date);
  const selectedNoticeDays = diffDaysIso(
    resignForm.resignation_date,
    resignForm.requested_lwd
  );
  const isEarlyRelease =
    noticePeriodDays !== null &&
    selectedNoticeDays !== null &&
    selectedNoticeDays >= 0 &&
    selectedNoticeDays < noticePeriodDays;

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeRoute)?.label || "Dashboard";
  const primaryOverlap = teamOverlapNotices[0] || null;
  const greetingMeta = [
    formatTodayHeader(),
    employee.designation || null,
    manager?.full_name ? `Reports to ${manager.full_name}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      setSidebarOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  const navigate = (routeId) => {
    setActiveRoute(routeId);
    setSidebarOpen(false);
  };

  const openResignationInProfile = () => {
    setActiveRoute("profile");
    setSidebarOpen(false);
    setScrollToResign(true);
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
      setResignForm(createInitialResignForm(todayIso, noticePeriodDays));
    } else if (type === "withdraw_resign") {
      setWithdrawReason("");
    }
    setActiveModal(type);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setFormError("");
    setActiveModal(null);
  };

  /* ---------- Backend Action Handlers ---------- */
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
        if (created) {
          setLeaveRequests((prev) => [created, ...prev]);
        }
        setLeavesPage(1);
        setActiveModal(null);
        return;
      }

      // TODO: Connect your backend endpoint (or pass onSubmitLeave prop from App.jsx):
      // const res = await fetch("/api/leave-requests", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(payload),
      // });
      // if (!res.ok) throw new Error("Failed to submit leave request.");
      // const created = await res.json();
      // setLeaveRequests((prev) => [created, ...prev]);
      // setLeavesPage(1);
      // setActiveModal(null);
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
        if (created) {
          setExpenseClaims((prev) => [created, ...prev]);
        }
        setExpensesPage(1);
        setActiveModal(null);
        return;
      }

      // TODO: Connect your backend endpoint (or pass onSubmitExpense prop from App.jsx):
      // const res = await fetch("/api/expense-claims", { method: "POST", body: formData });
      // if (!res.ok) throw new Error("Failed to submit expense claim.");
      // const created = await res.json();
      // setExpenseClaims((prev) => [created, ...prev]);
      // setExpensesPage(1);
      // setActiveModal(null);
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
    if (selectedNoticeDays === null || selectedNoticeDays < 0) {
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
      notice_period_days: noticePeriodDays,
      is_early_release_requested: Boolean(isEarlyRelease),
      reason_category: resignForm.reason_category,
      comments: resignForm.comments.trim(),
      handover_notes: resignForm.handover_notes.trim() || null,
    };

    try {
      setIsSubmitting(true);

      if (typeof onSubmitResignation === "function") {
        const created = await onSubmitResignation(payload);
        if (created) {
          setResignations((prev) => [created, ...prev]);
        }
        setResignNotice("");
        setActiveModal(null);
        return;
      }

      // TODO: Connect your backend endpoint (or pass onSubmitResignation prop from App.jsx):
      // const res = await fetch("/api/resignations", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(payload),
      // });
      // if (!res.ok) throw new Error("Failed to submit resignation request.");
      // const created = await res.json();
      // setResignations((prev) => [created, ...prev]);
      // setResignNotice("");
      // setActiveModal(null);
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

    const payload = {
      withdrawal_reason: withdrawReason.trim() || null,
    };

    try {
      setIsSubmitting(true);

      if (typeof onWithdrawResignation === "function") {
        const updated = await onWithdrawResignation(activeResignation.id, payload);
        if (updated) {
          setResignations((prev) =>
            prev.map((row) => (row.id === activeResignation.id ? updated : row))
          );
        }
        setResignNotice(
          "Your resignation request was withdrawn. Your employment status is ACTIVE."
        );
        setActiveModal(null);
        return;
      }

      // TODO: Connect your backend endpoint (or pass onWithdrawResignation prop from App.jsx):
      // const res = await fetch(`/api/resignations/${activeResignation.id}/withdraw`, {
      //   method: "PATCH",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(payload),
      // });
      // if (!res.ok) throw new Error("Failed to withdraw resignation.");
      // const updated = await res.json();
      // setResignations((prev) =>
      //   prev.map((row) => (row.id === activeResignation.id ? updated : row))
      // );
      // setResignNotice("Your resignation request was withdrawn. Your employment status is ACTIVE.");
      // setActiveModal(null);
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
        const nextContact = updated ? extractContactProfile(updated) : cleaned;
        setContactProfile(nextContact);
        setContactForm(nextContact);
        setIsEditingContact(false);
        setContactSavedMsg("Contact details updated.");
        return;
      }

      // TODO: Connect your backend endpoint (or pass onUpdateProfile prop from App.jsx):
      // const res = await fetch("/api/employees/me/profile", {
      //   method: "PATCH",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(cleaned),
      // });
      // if (!res.ok) throw new Error("Failed to update contact details.");
      // setContactProfile(cleaned);
      // setContactForm(cleaned);
      // setIsEditingContact(false);
      // setContactSavedMsg("Contact details updated.");
      throw new Error("Profile update API is not connected yet.");
    } catch (err) {
      setContactError(err.message || "Could not save contact details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmLogout = async () => {
    try {
      setIsSubmitting(true);

      // TODO: Call your logout API and clear JWT/session storage if not handled in onLogout:
      // await fetch("/api/auth/logout", { method: "POST" });
      // localStorage.removeItem("token");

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

  /* ---------- Reusable Table & Stepper Blocks (No Reference IDs) ---------- */
  const renderLeaveTable = (rows, { showDays = false } = {}) => {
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
              {showDays && <th className="cell-right">Days</th>}
              <th className="cell-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((req) => (
              <tr key={req.id}>
                <td className="font-medium">{req.leave_type}</td>
                <td className="cell-nowrap">{formatLeaveRange(req.start_date, req.end_date)}</td>
                {showDays && <td className="cell-right cell-nowrap">{req.total_days}</td>}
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

  const renderExpenseTable = (rows, { showDate = false } = {}) => {
    if (rows.length === 0) {
      return <div className="empty-state">No expense claims found.</div>;
    }
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              {showDate && <th>Date</th>}
              <th className="cell-right">Amount</th>
              <th className="cell-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((claim) => (
              <tr key={claim.id}>
                <td className="font-medium">{claim.category}</td>
                {showDate && (
                  <td className="cell-nowrap">{formatShortDate(claim.expense_date)}</td>
                )}
                <td className="cell-right cell-nowrap font-medium">
                  {formatCurrency(claim.amount)}
                </td>
                <td className="cell-right">
                  <span className={`badge ${getStatusBadgeClass(claim.status)}`}>
                    {claim.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
            ? manager?.full_name
              ? `Awaiting ${manager.full_name}`
              : "Awaiting manager"
            : "Approved by manager",
        state: normalized === "PENDING_MANAGER" ? "is-active" : "is-done",
      },
      {
        label: "HR Finalization",
        desc:
          normalized === "NOTICE_PERIOD"
            ? "LWD confirmed by HR"
            : normalized === "MANAGER_APPROVED"
            ? "Pending HR sign-off"
            : "Queued after manager",
        state:
          normalized === "NOTICE_PERIOD"
            ? "is-done"
            : normalized === "MANAGER_APPROVED"
            ? "is-active"
            : "",
      },
      {
        label: "Notice & Offboarding",
        desc:
          normalized === "NOTICE_PERIOD"
            ? "Complete handover tasks"
            : "Opens after HR approval",
        state: normalized === "NOTICE_PERIOD" ? "is-active" : "",
      },
    ];
  };

  return (
    <div className="app-shell">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "is-open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Collapsible Sidebar (6 tabs — Resignation lives inside Profile) */}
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

          <nav className="sidebar-nav" aria-label="Employee portal navigation">
            {NAV_ITEMS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`sidebar-link ${activeRoute === id ? "active" : ""}`}
                onClick={() => navigate(id)}
              >
                <Icon />
                <span>{label}</span>
                {id === "profile" && activeResignation && (
                  <span className="sidebar-link-dot" title="Active resignation request" />
                )}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="flex items-center gap-sm min-w-0">
              <div className="avatar">{getInitials(employee.full_name)}</div>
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
        {/* Shared Aligned Topbar: [≡] Title ............. [Avatar] Full Name */}
        <header className="topbar">
          <div className="topbar-inner">
            <div className="flex items-center gap-md min-w-0">
              <button
                type="button"
                className="sidebar-toggle-btn"
                aria-label="Toggle navigation menu"
                onClick={toggleSidebar}
              >
                <Icons.Menu />
              </button>
              <h1 className="topbar-title">{activeNavLabel}</h1>
            </div>

            <div className="topbar-user">
              <div className="avatar avatar-sm">{getInitials(employee.full_name)}</div>
              <span className="topbar-user-name">{displayName}</span>
            </div>
          </div>
        </header>

        <main className="main-content">
          {loading ? (
            <div className="state-panel" role="status">
              <span className="spinner" aria-hidden="true" />
              <p className="text-sm text-muted">Loading employee portal...</p>
            </div>
          ) : error ? (
            <div className="state-panel" role="alert">
              <p className="text-base font-semibold text-danger">
                Unable to load dashboard data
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
              {/* ---------- DASHBOARD VIEW ---------- */}
              {activeRoute === "dashboard" && (
                <>
                  <div className="greeting-bar">
                    <div className="min-w-0">
                      <h2 className="greeting-title">
                        {getGreeting()}
                        {firstName ? `, ${firstName}` : ""}
                      </h2>
                      <p className="greeting-sub">{greetingMeta}</p>
                    </div>

                    <div className="greeting-actions flex items-center gap-sm">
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
                        onClick={() => openModal("expense")}
                      >
                        + Submit Expense
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => handleDownloadPayslip(latestPayslip)}
                        disabled={!latestPayslip}
                      >
                        Latest Payslip
                      </button>
                    </div>
                  </div>

                  <section className="grid grid-4 mb-md">
                    <div className="kpi-card">
                      <span className="kpi-label">Available Leave Days</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">
                          {hasLeaveBalances ? totalAvailableLeave : "—"}
                        </span>
                      </div>
                      <span className="kpi-meta">{leaveBreakdownText}</span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Pending Approvals</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">{pendingApprovalCount}</span>
                      </div>
                      <span className="kpi-meta">Awaiting Manager/HR</span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Open Expense Claims</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">{openExpenseCount}</span>
                      </div>
                      <span className="kpi-meta">Submitted / Queued</span>
                    </div>

                    <div className="kpi-card">
                      <button
                        type="button"
                        className="btn-icon kpi-eye-btn"
                        aria-label={payVisible ? "Hide net pay" : "Show net pay"}
                        onClick={() => setPayVisible((v) => !v)}
                        disabled={!latestPayslip}
                      >
                        {payVisible ? <Icons.EyeOff /> : <Icons.Eye />}
                      </button>
                      <span className="kpi-label">Latest Net Pay</span>
                      <div className="kpi-value-wrap">
                        <span
                          className={`kpi-value ${
                            latestPayslip && !payVisible ? "mask-dots" : ""
                          }`}
                        >
                          {latestPayslip
                            ? payVisible
                              ? formatCurrency(latestPayslip.net_pay)
                              : "₹•••,•••.••"
                            : "—"}
                        </span>
                      </div>
                      <span className="kpi-meta">
                        {latestPayslip
                          ? `${formatPayPeriod(latestPayslip.month, latestPayslip.year)} · ${latestPayslip.status}`
                          : "No payroll finalized"}
                      </span>
                    </div>
                  </section>

                  {activeResignation && (
                    <div className="alert alert-danger mb-md items-center" role="status">
                      <Icons.Info />
                      <span>
                        <strong>Resignation ({activeResignation.status}):</strong>{" "}
                        {activeResignation.approved_last_working_day
                          ? `Confirmed last working day is ${formatShortDate(effectiveLwd)}.`
                          : `Requested last working day is ${formatShortDate(effectiveLwd)} (pending review).`}
                      </span>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm alert-action"
                        onClick={openResignationInProfile}
                      >
                        View Details
                      </button>
                    </div>
                  )}

                  {primaryOverlap && (
                    <div className="alert alert-warning mb-lg" role="status">
                      <Icons.Warning />
                      <span>
                        <strong>Team Overlap Notice:</strong> Teammate{" "}
                        {primaryOverlap.teammate_name} has approved leave on{" "}
                        {formatShortDate(primaryOverlap.overlap_date)}. This is a soft warning
                        only — your request remains allowed.
                      </span>
                    </div>
                  )}

                  <section className="dash-tables-grid">
                    <div className="card">
                      <div className="card-header">
                        <h3 className="card-title">Recent Leave Activity</h3>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate("leaves")}
                        >
                          View All
                        </button>
                      </div>
                      {renderLeaveTable(leaveRequests.slice(0, PAGE_SIZE))}
                    </div>

                    <div className="card">
                      <div className="card-header">
                        <h3 className="card-title">Recent Expense Activity</h3>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate("expenses")}
                        >
                          View All
                        </button>
                      </div>
                      {renderExpenseTable(expenseClaims.slice(0, PAGE_SIZE))}
                    </div>
                  </section>
                </>
              )}

              {/* ---------- MY LEAVES VIEW ---------- */}
              {activeRoute === "leaves" && (
                <>
                  <div className="flex-between items-center gap-md mb-md flex-wrap">
                    <p className="text-sm text-muted">
                      Allocated balances and full leave request history.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openModal("leave")}
                    >
                      + Apply Leave
                    </button>
                  </div>

                  {hasLeaveBalances ? (
                    <section className="grid grid-3 mb-lg">
                      {leaveBalances.map((lb) => {
                        const allocated = lb.allocated ?? 0;
                        const used = lb.used ?? 0;
                        const remaining = Math.max(0, allocated - used);
                        const pct = allocated > 0 ? (remaining / allocated) * 100 : 0;
                        return (
                          <div className="kpi-card" key={lb.leave_type_id}>
                            <span className="kpi-label">{lb.name}</span>
                            <div className="progress-track">
                              <div
                                className={`progress-fill ${getLeaveFillClass(lb.code)}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="kpi-meta">
                              <strong>{remaining}</strong> of {allocated} days remaining
                            </span>
                          </div>
                        );
                      })}
                    </section>
                  ) : (
                    <div className="card mb-lg">
                      <div className="empty-state">No leave balances available.</div>
                    </div>
                  )}

                  <div className="card">
                    <div className="card-header">
                      <h3 className="card-title">All Leave Requests</h3>
                    </div>
                    {renderLeaveTable(leavesPagination.items, { showDays: true })}
                    <Pagination {...leavesPagination} onPageChange={setLeavesPage} />
                  </div>
                </>
              )}

              {/* ---------- MY EXPENSES VIEW ---------- */}
              {activeRoute === "expenses" && (
                <>
                  <div className="flex-between items-center gap-md mb-md flex-wrap">
                    <p className="text-sm text-muted">
                      Track submitted claims, approvals, and reimbursements.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openModal("expense")}
                    >
                      + Submit Expense
                    </button>
                  </div>
                  <div className="card">
                    <div className="card-header">
                      <h3 className="card-title">All Expense Claims</h3>
                    </div>
                    {renderExpenseTable(expensesPagination.items, { showDate: true })}
                    <Pagination {...expensesPagination} onPageChange={setExpensesPage} />
                  </div>
                </>
              )}

              {/* ---------- PAYSLIPS VIEW ---------- */}
              {activeRoute === "payslips" && (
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
                                  {payVisible ? formatCurrency(slip.gross_pay) : "••••••"}
                                </td>
                                <td
                                  className={`cell-right cell-nowrap ${
                                    !payVisible ? "cell-masked" : ""
                                  }`}
                                >
                                  {payVisible ? formatCurrency(slip.deductions) : "••••••"}
                                </td>
                                <td
                                  className={`cell-right cell-nowrap font-semibold ${
                                    !payVisible ? "cell-masked" : ""
                                  }`}
                                >
                                  {payVisible ? formatCurrency(slip.net_pay) : "••••••"}
                                </td>
                                <td className="cell-center">
                                  <span className={`badge ${getStatusBadgeClass(slip.status)}`}>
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
                      <Pagination {...payslipsPagination} onPageChange={setPayslipsPage} />
                    </>
                  )}
                </div>
              )}

              {/* ---------- CHECKLIST VIEW ---------- */}
              {activeRoute === "checklist" && (
                <div className="flex-col gap-lg">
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
                                  String(item.status).toUpperCase() === "COMPLETED"
                                    ? "dot-success"
                                    : "dot-muted"
                                }`}
                              />
                              <span className="text-base">{item.task_name}</span>
                            </div>
                            <div className="checklist-meta">
                              <span className="checklist-due">{item.due || "—"}</span>
                              <span className="checklist-status">
                                <span className={`badge ${getStatusBadgeClass(item.status)}`}>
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
                      <h3 className="card-title">Onboarding & Action Checklist</h3>
                    </div>
                    {checklist.length === 0 ? (
                      <div className="empty-state">No checklist tasks assigned.</div>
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
                                    String(item.status).toUpperCase() === "COMPLETED"
                                      ? "dot-success"
                                      : "dot-muted"
                                  }`}
                                />
                                <span className="text-base">{item.task_name}</span>
                              </div>
                              <div className="checklist-meta">
                                <span className="checklist-due">{item.due || "—"}</span>
                                <span className="checklist-status">
                                  <span className={`badge ${getStatusBadgeClass(item.status)}`}>
                                    {item.status}
                                  </span>
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <Pagination {...checklistPagination} onPageChange={setChecklistPage} />
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* ---------- PROFILE VIEW (Includes Separation & Resignation) ---------- */}
              {activeRoute === "profile" && (
                <div className="flex-col gap-lg">
                  <div className="card card-padded profile-hero">
                    <div className="flex items-center gap-lg min-w-0">
                      <div className="avatar avatar-lg">{getInitials(employee.full_name)}</div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-sm flex-wrap">
                          <h2 className="greeting-title">{displayName}</h2>
                          {employmentStatus && (
                            <span className={`badge ${getStatusBadgeClass(employmentStatus)}`}>
                              {employmentStatus}
                            </span>
                          )}
                        </div>
                        <p className="greeting-sub mt-xs">
                          {[employee.designation, departmentName].filter(Boolean).join(" · ") ||
                            "—"}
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
                    {/* Left Column */}
                    <div className="profile-stack">
                      <div className="card card-padded">
                        <h3 className="card-title mb-sm">Employee Profile & Employment</h3>
                        {[
                          ["Full Name", employee.full_name || "—"],
                          ["Designation", employee.designation || "—"],
                          ["Department", departmentName || "—"],
                          ["Work Email", employee.email || "—"],
                          ["Joined On", formatShortDate(employee.joined_on)],
                          [
                            "Notice Period",
                            noticePeriodDays !== null ? `${noticePeriodDays} days` : "—",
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
                        <div className="list-row flex-between items-center gap-md text-sm">
                          <span className="text-muted">Employment Status</span>
                          {employmentStatus ? (
                            <span className={`badge ${getStatusBadgeClass(employmentStatus)}`}>
                              {employmentStatus}
                            </span>
                          ) : (
                            <span className="font-medium text-main">—</span>
                          )}
                        </div>
                      </div>

                      <div className="card card-padded">
                        <h3 className="card-title mb-sm">Reporting Manager</h3>
                        {manager?.full_name ? (
                          <div className="manager-box">
                            <div className="avatar avatar-navy">
                              {getInitials(manager.full_name)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-base font-semibold text-main">
                                {manager.full_name}
                              </div>
                              {manager.designation && (
                                <div className="text-xs text-muted">{manager.designation}</div>
                              )}
                              {manager.email && (
                                <div className="text-xs text-secondary mt-xs">
                                  {manager.email}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted">No reporting manager assigned.</p>
                        )}
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="profile-stack">
                      <div className="card card-padded">
                        <div className="flex-between items-center gap-md mb-sm">
                          <h3 className="card-title">Contact & Emergency Details</h3>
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
                            {contactError && <div className="form-error">{contactError}</div>}
                            <div className="form-group">
                              <label className="form-label" htmlFor="prof-phone">
                                Phone Number
                              </label>
                              <input
                                id="prof-phone"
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
                              <label className="form-label" htmlFor="prof-location">
                                Location
                              </label>
                              <input
                                id="prof-location"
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
                                <label className="form-label" htmlFor="prof-ec-name">
                                  Emergency Contact
                                </label>
                                <input
                                  id="prof-ec-name"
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
                                <label className="form-label" htmlFor="prof-ec-phone">
                                  Emergency Phone
                                </label>
                                <input
                                  id="prof-ec-phone"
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
                              aria-label={payVisible ? "Hide compensation" : "Show compensation"}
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
                                {formatPayPeriod(latestPayslip.month, latestPayslip.year)}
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
                          <p className="text-sm text-muted">No payslips finalized yet.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Separation & Resignation Section inside Profile */}
                  <section
                    id="resignation-section"
                    className="card card-padded resign-zone"
                  >
                    <div className="flex-between items-center gap-md flex-wrap mb-md">
                      <div>
                        <div className="flex items-center gap-sm flex-wrap">
                          <h3 className="card-title text-danger">
                            Separation & Resignation
                          </h3>
                          {activeResignation && (
                            <span
                              className={`badge ${getStatusBadgeClass(activeResignation.status)}`}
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
                            onClick={() => navigate("checklist")}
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

                    <div className="grid grid-3 mb-md">
                      <div className="kpi-card resign-metric">
                        <span className="kpi-label">Employment Status</span>
                        <div className="kpi-value-wrap">
                          {employmentStatus ? (
                            <span className={`badge ${getStatusBadgeClass(employmentStatus)}`}>
                              {employmentStatus}
                            </span>
                          ) : (
                            <span className="kpi-value">—</span>
                          )}
                        </div>
                        <span className="kpi-meta">{departmentName || "—"}</span>
                      </div>

                      <div className="kpi-card resign-metric">
                        <span className="kpi-label">Standard Notice Period</span>
                        <div className="kpi-value-wrap">
                          <span className="kpi-value">
                            {noticePeriodDays !== null ? `${noticePeriodDays} days` : "—"}
                          </span>
                        </div>
                        <span className="kpi-meta">Based on current policy config</span>
                      </div>

                      <div className="kpi-card resign-metric">
                        <span className="kpi-label">
                          {activeResignation ? "Days Until LWD" : "Projected LWD (If Today)"}
                        </span>
                        <div className="kpi-value-wrap">
                          <span className="kpi-value">
                            {activeResignation
                              ? getDaysUntil(effectiveLwd)
                              : standardLwdIso
                              ? formatShortDate(standardLwdIso)
                              : "—"}
                          </span>
                        </div>
                        <span className="kpi-meta">
                          {activeResignation
                            ? `Target: ${formatShortDate(effectiveLwd)}`
                            : "Subject to Manager & HR review"}
                        </span>
                      </div>
                    </div>

                    {!activeResignation ? (
                      <div className="alert alert-info">
                        <Icons.Info />
                        <span>
                          Submitting a resignation notifies{" "}
                          <strong>{manager?.full_name || "your reporting manager"}</strong> and
                          HR. Approval stages and final last working day are managed by your
                          manager and HR; you can withdraw while the request is still pending.
                        </span>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-muted mb-md">
                          Submitted {formatShortDate(activeResignation.resignation_date)} · Last
                          updated {formatShortDate(activeResignation.updated_at)}
                        </p>

                        <div className="stepper mb-md">
                          {getResignationSteps(activeResignation.status).map((step, index) => (
                            <div className={`step ${step.state}`} key={step.label}>
                              <div className="step-indicator">{index + 1}</div>
                              <div className="step-content">
                                <div className="step-title">{step.label}</div>
                                <div className="step-desc">{step.desc}</div>
                              </div>
                            </div>
                          ))}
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
                              {formatShortDate(activeResignation.requested_last_working_day)}
                            </span>
                          </div>
                          <div className="flex-between items-center gap-md">
                            <span className="text-muted">Confirmed LWD</span>
                            <span className="font-medium text-main">
                              {activeResignation.approved_last_working_day
                                ? formatShortDate(activeResignation.approved_last_working_day)
                                : "Pending HR confirmation"}
                            </span>
                          </div>
                          <div className="flex-between items-center gap-md">
                            <span className="text-muted">Early Release</span>
                            <span className="font-medium text-main">
                              {activeResignation.is_early_release_requested ? "Requested" : "No"}
                            </span>
                          </div>
                        </div>

                        {activeResignation.comments && (
                          <div className="mt-md">
                            <div className="form-label mb-sm">Employee Remarks</div>
                            <p className="text-sm text-secondary">{activeResignation.comments}</p>
                          </div>
                        )}

                        {activeResignation.handover_notes && (
                          <div className="mt-md">
                            <div className="form-label mb-sm">Handover Notes</div>
                            <p className="text-sm text-secondary">
                              {activeResignation.handover_notes}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </section>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ---------- Apply Leave Modal ---------- */}
      {activeModal === "leave" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="leave-modal-title" className="card-title">
                Apply for Leave
              </h3>
              <button type="button" className="modal-close" aria-label="Close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleLeaveSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}

                {!hasLeaveBalances && (
                  <div className="form-hint">
                    Leave types have not loaded yet. Connect your leave balances endpoint before
                    submitting.
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="leave-type">
                    Leave Type
                  </label>
                  <select
                    id="leave-type"
                    className="form-select"
                    value={leaveForm.leave_type_id}
                    disabled={!hasLeaveBalances}
                    onChange={(e) =>
                      setLeaveForm((prev) => ({ ...prev, leave_type_id: e.target.value }))
                    }
                  >
                    {leaveBalances.map((lb) => (
                      <option key={lb.leave_type_id} value={lb.leave_type_id}>
                        {lb.name} ({Math.max(0, (lb.allocated ?? 0) - (lb.used ?? 0))} left)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="leave-start">
                      Start Date
                    </label>
                    <input
                      id="leave-start"
                      type="date"
                      className="form-input"
                      value={leaveForm.start_date}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({ ...prev, start_date: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="leave-end">
                      End Date
                    </label>
                    <input
                      id="leave-end"
                      type="date"
                      className="form-input"
                      min={leaveForm.start_date || undefined}
                      value={leaveForm.end_date}
                      onChange={(e) =>
                        setLeaveForm((prev) => ({ ...prev, end_date: e.target.value }))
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
                  <label className="form-label" htmlFor="leave-reason">
                    Reason
                  </label>
                  <textarea
                    id="leave-reason"
                    className="form-textarea"
                    placeholder="Briefly describe your leave request..."
                    value={leaveForm.reason}
                    onChange={(e) =>
                      setLeaveForm((prev) => ({ ...prev, reason: e.target.value }))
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

      {/* ---------- Submit Expense Modal ---------- */}
      {activeModal === "expense" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="expense-modal-title" className="card-title">
                Submit Expense Claim
              </h3>
              <button type="button" className="modal-close" aria-label="Close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="expense-category">
                      Category
                    </label>
                    <select
                      id="expense-category"
                      className="form-select"
                      value={expenseForm.category}
                      onChange={(e) =>
                        setExpenseForm((prev) => ({ ...prev, category: e.target.value }))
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
                    <label className="form-label" htmlFor="expense-amount">
                      Amount (INR)
                    </label>
                    <input
                      id="expense-amount"
                      type="number"
                      min="1"
                      step="0.01"
                      className="form-input"
                      placeholder="0.00"
                      value={expenseForm.amount}
                      onChange={(e) =>
                        setExpenseForm((prev) => ({ ...prev, amount: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="expense-date">
                    Expense Date
                  </label>
                  <input
                    id="expense-date"
                    type="date"
                    className="form-input"
                    value={expenseForm.expense_date}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({ ...prev, expense_date: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="expense-desc">
                    Description
                  </label>
                  <textarea
                    id="expense-desc"
                    className="form-textarea"
                    placeholder="What was this expense for?"
                    value={expenseForm.description}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="expense-receipt">
                    Receipt (optional)
                  </label>
                  <input
                    id="expense-receipt"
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
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Expense Claim"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Submit Resignation Modal ---------- */}
      {activeModal === "resign" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="resign-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="resign-modal-title" className="card-title text-danger">
                Submit Resignation
              </h3>
              <button type="button" className="modal-close" aria-label="Close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleResignSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="resign-date">
                      Resignation Date
                    </label>
                    <input
                      id="resign-date"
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
                    <label className="form-label" htmlFor="resign-lwd">
                      Requested Last Working Day
                    </label>
                    <input
                      id="resign-lwd"
                      type="date"
                      className="form-input"
                      min={resignForm.resignation_date || undefined}
                      value={resignForm.requested_lwd}
                      onChange={(e) =>
                        setResignForm((prev) => ({ ...prev, requested_lwd: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                {isEarlyRelease && (
                  <div className="form-hint">
                    Early release requested: <strong>{selectedNoticeDays}</strong> days notice (
                    {noticePeriodDays - selectedNoticeDays} days short of the {noticePeriodDays}-day
                    notice period). Final release date is subject to manager and HR approval.
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="resign-reason">
                    Reason Category
                  </label>
                  <select
                    id="resign-reason"
                    className="form-select"
                    value={resignForm.reason_category}
                    onChange={(e) =>
                      setResignForm((prev) => ({ ...prev, reason_category: e.target.value }))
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
                  <label className="form-label" htmlFor="resign-comments">
                    Resignation Note / Comments
                  </label>
                  <textarea
                    id="resign-comments"
                    className="form-textarea"
                    placeholder="Share your reason and transition plan..."
                    value={resignForm.comments}
                    onChange={(e) =>
                      setResignForm((prev) => ({ ...prev, comments: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="resign-handover">
                    Handover Notes (optional)
                  </label>
                  <textarea
                    id="resign-handover"
                    className="form-textarea"
                    placeholder="Ongoing projects, repositories, or key contacts..."
                    value={resignForm.handover_notes}
                    onChange={(e) =>
                      setResignForm((prev) => ({ ...prev, handover_notes: e.target.value }))
                    }
                  />
                </div>

                <label className="checkbox-row" htmlFor="resign-confirm">
                  <input
                    id="resign-confirm"
                    type="checkbox"
                    checked={resignForm.confirmed}
                    onChange={(e) =>
                      setResignForm((prev) => ({ ...prev, confirmed: e.target.checked }))
                    }
                  />
                  <span>
                    I understand this initiates a formal resignation request and notifies my
                    reporting manager and HR.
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
                <button type="submit" className="btn btn-danger" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Confirm & Submit Resignation"}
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
            aria-labelledby="withdraw-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="withdraw-modal-title" className="card-title">
                Withdraw Resignation
              </h3>
              <button type="button" className="modal-close" aria-label="Close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleWithdrawSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <p className="text-sm text-secondary">
                  This will cancel your pending resignation request and restore your status to{" "}
                  <strong>ACTIVE</strong>.
                </p>
                <div className="form-group">
                  <label className="form-label" htmlFor="withdraw-reason">
                    Reason for Withdrawal (optional)
                  </label>
                  <textarea
                    id="withdraw-reason"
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
                <button type="submit" className="btn btn-navy" disabled={isSubmitting}>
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
            aria-labelledby="logout-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="logout-modal-title" className="card-title">
                Log out of CoreHR?
              </h3>
              <button type="button" className="modal-close" aria-label="Close" onClick={closeModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <p className="text-sm text-secondary">
                You are signed in as <strong>{displayName}</strong>. You will need to sign in
                again to access your dashboard.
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

export default EmployeeDashboard;