import { useEffect, useMemo, useState } from "react";
import "../styles/EmployeeDashboard.css";

const PAGE_SIZE = 5;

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

const TOP_MODE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "dashboard", label: "Dashboard" },
  { id: "payslips", label: "Payslips" },
];

const INNER_TABS = [
  { id: "leave", label: "Leave" },
  { id: "expenses", label: "Expenses" },
  { id: "checklist", label: "Checklist" },
  { id: "profile", label: "Profile" },
];

/* ---------- Inline Stroke Icons ---------- */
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
  { id: "leave", label: "Leave", Icon: Icons.Calendar },
  { id: "expenses", label: "Expenses", Icon: Icons.Receipt },
  { id: "payslips", label: "Payslips", Icon: Icons.Payslip },
  { id: "profile", label: "Profile", Icon: Icons.Profile },
];

/* ---------- Helpers ---------- */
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
  if (["HR_APPROVED", "APPROVED", "REIMBURSED", "FINALIZED", "COMPLETED", "ACTIVE"].includes(normalized)) {
    return "badge-success";
  }
  if (["PENDING", "PENDING_MANAGER", "SUBMITTED", "PROCESSING"].includes(normalized)) {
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

const getLeaveIconConfig = (code) => {
  const c = String(code || "").toUpperCase();
  if (c === "CL") return { tileClass: "emp-icon-tile--cl", Icon: Icons.Sun };
  if (c === "SL") return { tileClass: "emp-icon-tile--sl", Icon: Icons.Heart };
  if (c === "EL" || c === "AL") return { tileClass: "emp-icon-tile--el", Icon: Icons.Leaf };
  return { tileClass: "emp-icon-tile--other", Icon: Icons.Calendar };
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

const createInitialResignForm = (todayIso) => ({
  resignation_date: todayIso,
  requested_lwd: "",
  reason_category: RESIGNATION_REASONS[0],
  comments: "",
  handover_notes: "",
  confirmed: false,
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
  const safeData = useMemo(() => data || {}, [data]);
  const employee = useMemo(() => safeData.employee || {}, [safeData]);
  const departmentName = employee.department?.department_name || "";
  const reportingTo = employee.reporting_to || employee.manager || null;
  const displayName = employee.full_name?.trim() || "Employee";
  const firstName = employee.full_name?.trim()
    ? employee.full_name.trim().split(/\s+/)[0]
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

  const [activeView, setActiveView] = useState("overview");
  const [innerTab, setInnerTab] = useState("leave");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [payVisible, setPayVisible] = useState(false);

  // Pagination state (5 rows per page)
  const [leavesPage, setLeavesPage] = useState(1);
  const [expensesPage, setExpensesPage] = useState(1);
  const [payslipsPage, setPayslipsPage] = useState(1);
  const [checklistPage, setChecklistPage] = useState(1);
  const [offboardingPage, setOffboardingPage] = useState(1);

  // Modals: "leave" | "expense" | "resign" | "withdraw_resign" | "logout" | null
  const [activeModal, setActiveModal] = useState(null);

  // Mutation deltas layered cleanly on top of backend `data` prop
  const [createdLeaves, setCreatedLeaves] = useState([]);
  const [createdExpenses, setCreatedExpenses] = useState([]);
  const [createdResignations, setCreatedResignations] = useState([]);
  const [resignationOverrides, setResignationOverrides] = useState({});
  const [contactOverride, setContactOverride] = useState(null);

  const [isEditingContact, setIsEditingContact] = useState(false);
  const [contactForm, setContactForm] = useState(() =>
    extractContactProfile(employee)
  );
  const [contactError, setContactError] = useState("");
  const [contactSavedMsg, setContactSavedMsg] = useState("");
  const [resignNotice, setResignNotice] = useState("");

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

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setSidebarOpen(false);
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

  const contactProfile = useMemo(
    () => contactOverride || extractContactProfile(employee),
    [contactOverride, employee]
  );

  const leaveRequests = useMemo(() => {
    const base = Array.isArray(safeData.leaveRequests) ? safeData.leaveRequests : [];
    const ids = new Set(createdLeaves.map((r) => r.id));
    return [...createdLeaves, ...base.filter((r) => !ids.has(r.id))];
  }, [createdLeaves, safeData]);

  const expenseClaims = useMemo(() => {
    const base = Array.isArray(safeData.expenseClaims) ? safeData.expenseClaims : [];
    const ids = new Set(createdExpenses.map((r) => r.id));
    return [...createdExpenses, ...base.filter((r) => !ids.has(r.id))];
  }, [createdExpenses, safeData]);

  const resignations = useMemo(() => {
    const base = Array.isArray(safeData.resignations) ? safeData.resignations : [];
    const ids = new Set(createdResignations.map((r) => r.id));
    return [...createdResignations, ...base.filter((r) => !ids.has(r.id))].map(
      (row) =>
        resignationOverrides[row.id]
          ? { ...row, ...resignationOverrides[row.id] }
          : row
    );
  }, [createdResignations, resignationOverrides, safeData]);

  const latestPayslip = payslips[0] || null;
  const hasLeaveBalances = leaveBalances.length > 0;
  const totalAvailableLeave = leaveBalances.reduce(
    (sum, lb) => sum + Math.max(0, (lb.allocated ?? 0) - (lb.used ?? 0)),
    0
  );
  const leaveBreakdownText = hasLeaveBalances
    ? leaveBalances
        .map(
          (lb) =>
            `${lb.code} ${Math.max(0, (lb.allocated ?? 0) - (lb.used ?? 0))}`
        )
        .join(" · ")
    : "No leave balances loaded";

  const pendingExpenses = expenseClaims.filter((c) =>
    ["SUBMITTED", "PENDING_MANAGER", "PENDING"].includes(
      String(c.status || "").toUpperCase()
    )
  );
  const pendingExpenseTotal = pendingExpenses.reduce(
    (sum, c) => sum + (Number(c.amount) || 0),
    0
  );
  const pendingExpenseText =
    expenseClaims.length === 0
      ? "No expense claims submitted"
      : pendingExpenses.length > 0
      ? `${pendingExpenses.length} pending · ${formatCurrency(pendingExpenseTotal)}`
      : "All claims settled";

  const activeResignation =
    resignations.find((r) =>
      ACTIVE_RESIGNATION_STATUSES.includes(String(r.status || "").toUpperCase())
    ) || null;
  const canWithdraw =
    activeResignation &&
    WITHDRAWABLE_STATUSES.includes(
      String(activeResignation.status || "").toUpperCase()
    );
  const effectiveLwd =
    activeResignation?.approved_last_working_day ||
    activeResignation?.requested_last_working_day ||
    null;
  const employmentStatus = activeResignation
    ? activeResignation.status === "NOTICE_PERIOD"
      ? "NOTICE_PERIOD"
      : "RESIGNATION_PENDING"
    : employee.employment_status || "";

  const computedLeaveDays = getDaysInclusive(
    leaveForm.start_date,
    leaveForm.end_date
  );
  const selectedResignDays = diffDaysIso(
    resignForm.resignation_date,
    resignForm.requested_lwd
  );

  // Pagination slices
  const leavesPagination = paginateRows(leaveRequests, leavesPage);
  const expensesPagination = paginateRows(expenseClaims, expensesPage);
  const payslipsPagination = paginateRows(payslips, payslipsPage);
  const checklistPagination = paginateRows(checklist, checklistPage);
  const offboardingPagination = paginateRows(
    offboardingChecklist,
    offboardingPage
  );

  const isTopModeView = ["overview", "dashboard", "payslips"].includes(activeView);
  const activeNavId = activeView === "dashboard" ? "overview" : activeView;
  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeView)?.label || "Dashboard";

  const greetingMeta = [
    formatTodayHeader(),
    employee.designation || null,
    reportingTo?.full_name ? `Reports to ${reportingTo.full_name}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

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

  const closeModal = () => {
    if (isSubmitting) return;
    setFormError("");
    setActiveModal(null);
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
        setLeavesPage(1);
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
        setExpensesPage(1);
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
      setFormError(
        "Select both the resignation date and requested last working day."
      );
      return;
    }
    if (selectedResignDays === null || selectedResignDays < 0) {
      setFormError(
        "Last working day must be on or after the resignation date."
      );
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
      setContactError(
        "Emergency contact name and phone number are required."
      );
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

  /* ---------- Reusable Table Renderers ---------- */
  const renderLeavesTable = (rows) => {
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
                <td className="font-medium">
    {req.leave_type || req.leaveType}

    {req.teamConflict && (
        <div>
            <span className="badge badge-warning">
                Team overlap: {req.teamConflictCount}
            </span>
        </div>
    )}
</td>
                <td className="cell-nowrap">
                  {formatLeaveRange(req.start_date, req.end_date)}
                </td>
                <td className="cell-right cell-nowrap">{req.total_days}</td>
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

  const renderExpensesTable = (rows) => {
    if (rows.length === 0) {
      return <div className="empty-state">No expense claims found.</div>;
    }
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Date</th>
              <th className="cell-right">Amount</th>
              <th className="cell-center">Status</th>
              <th className="cell-right">Receipt</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((claim) => (
              <tr key={claim.id}>
                <td>
                  <div className="font-medium">{claim.category}</div>
                  {claim.description && (
                    <div className="text-xs text-muted">{claim.description}</div>
                  )}
                </td>
                <td className="cell-nowrap">
                  {formatShortDate(claim.expense_date)}
                </td>
                <td className="cell-right cell-nowrap font-semibold">
                  {formatCurrency(claim.amount)}
                </td>
                <td className="cell-center">
                  <span className={`badge ${getStatusBadgeClass(claim.status)}`}>
                    {claim.status}
                  </span>
                </td>
                <td className="cell-right">
                  {claim.receipt_url ? (
                    <a
                      href={claim.receipt_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm no-underline"
                    >
                      View
                    </a>
                  ) : (
                    <span className="text-xs text-muted">—</span>
                  )}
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
            ? reportingTo?.full_name
              ? `Awaiting ${reportingTo.full_name}`
              : "Awaiting reviewer"
            : "Approved",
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
        label: "Handover & Offboarding",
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
      <div
        className={`sidebar-overlay ${sidebarOpen ? "is-open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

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
                className={`sidebar-link ${activeNavId === id ? "active" : ""}`}
                onClick={() => navigate(id)}
              >
                <Icon />
                <span>{label}</span>
                {id === "expenses" && pendingExpenses.length > 0 && (
                  <span className="emp-sidebar-count">
                    {pendingExpenses.length}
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

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-inner">
            <div className="emp-topbar-left">
              <button
                type="button"
                className="sidebar-toggle-btn"
                aria-label="Toggle navigation menu"
                onClick={toggleSidebar}
              >
                <Icons.Menu />
              </button>

              {isTopModeView ? (
                <div
                  className="emp-topbar-modes"
                  role="tablist"
                  aria-label="Workspace view"
                >
                  {TOP_MODE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeView === tab.id}
                      className={`emp-mode-tab ${
                        activeView === tab.id ? "active" : ""
                      }`}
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

            <div className="topbar-user">
              <div className="avatar avatar-sm">
                {getInitials(employee.full_name)}
              </div>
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
                Unable to load dashboard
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
              {/* ---------- OVERVIEW VIEW (Left Rail: Profile + Leave + Manager) ---------- */}
              {activeView === "overview" && (
                <>
                  <div className="emp-overview-banner">
                    <span className="emp-banner-meta">
                      {formatTodayHeader()}
                      {departmentName ? ` · ${departmentName}` : ""}
                    </span>
                    <div className="emp-banner-actions">
                      <span className="emp-banner-pill">
                        Available Leave:{" "}
                        {hasLeaveBalances ? `${totalAvailableLeave}d` : "—"}
                      </span>
                      <span className="emp-banner-pill">
                        Claims: {expenseClaims.length}
                      </span>
                    </div>
                  </div>

                  <div className="emp-overview-grid">
                    <div className="emp-left-rail">
                      {/* 1. Employee Profile Card */}
                      <div className="card emp-profile-card">
                        <div className="emp-profile-avatar-wrap">
                          <div className="emp-profile-avatar">
                            {getInitials(employee.full_name)}
                          </div>
                        </div>
                        <div className="emp-profile-name">{displayName}</div>
                        <div className="emp-profile-role">
                          {employee.designation || "Role pending"}
                        </div>

                        <div className="emp-quick-stack">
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

                      {/* 2. Left-Side Leave Balances Section */}
                      <div className="card">
                        <div className="card-header">
                          <h3 className="card-title">Leave Balances</h3>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openModal("leave")}
                          >
                            Apply
                          </button>
                        </div>
                        <div className="card-padded">
                          {!hasLeaveBalances ? (
                            <p className="text-sm text-muted text-center">
                              No leave balances loaded.
                            </p>
                          ) : (
                            <div className="emp-rail-leave-list">
                              {leaveBalances.map((lb) => {
                                const allocated = lb.allocated ?? 0;
                                const used = lb.used ?? 0;
                                const available = Math.max(0, allocated - used);
                                const { tileClass, Icon } = getLeaveIconConfig(
                                  lb.code
                                );
                                return (
                                  <button
                                    type="button"
                                    key={lb.leave_type_id}
                                    className="emp-rail-leave-row"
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
                                    <div className="emp-rail-leave-left">
                                      <span
                                        className={`emp-rail-leave-tile ${tileClass}`}
                                      >
                                        <Icon />
                                      </span>
                                      <div className="min-w-0">
                                        <div className="emp-rail-leave-name">
                                          {lb.name}
                                        </div>
                                        <div className="emp-rail-leave-sub">
                                          {used} used / {allocated}d
                                        </div>
                                      </div>
                                    </div>
                                    <span className="emp-rail-leave-val">
                                      {available}d
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 3. Manager Profile Card */}
                      <div className="card card-padded">
                        <h3 className="card-title mb-sm">Reporting Manager</h3>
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

                    <section className="card emp-portal-card">
                      <div
                        className="emp-subtabs"
                        role="tablist"
                        aria-label="Portal sections"
                      >
                        {INNER_TABS.map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={innerTab === tab.id}
                            className={`emp-subtab ${
                              innerTab === tab.id ? "active" : ""
                            }`}
                            onClick={() => setInnerTab(tab.id)}
                          >
                            <span>{tab.label}</span>
                            {tab.id === "expenses" &&
                              pendingExpenses.length > 0 && (
                                <span className="emp-subtab-pill">
                                  {pendingExpenses.length}
                                </span>
                              )}
                          </button>
                        ))}
                      </div>

                      <div className="emp-portal-body">
                        {innerTab === "leave" && (
                          <div className="flex-col gap-lg">
                            <div className="flex-between items-center gap-md flex-wrap">
                              <p className="text-sm text-muted">
                                Leave balances are shown on the left; review your
                                request history below.
                              </p>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => openModal("leave")}
                              >
                                + Apply Leave
                              </button>
                            </div>

                            <div className="card">
                              <div className="card-header">
                                <h3 className="card-title">Leave Requests</h3>
                              </div>
                              {renderLeavesTable(leavesPagination.items)}
                              <Pagination
                                {...leavesPagination}
                                onPageChange={setLeavesPage}
                              />
                            </div>
                          </div>
                        )}

                        {innerTab === "expenses" && (
                          <div className="flex-col gap-md">
                            <div className="flex-between items-center gap-md flex-wrap">
                              <p className="text-sm text-muted">
                                {pendingExpenseText}
                              </p>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => openModal("expense")}
                              >
                                + Submit Expense
                              </button>
                            </div>
                            <div className="card">
                              {renderExpensesTable(expensesPagination.items)}
                              <Pagination
                                {...expensesPagination}
                                onPageChange={setExpensesPage}
                              />
                            </div>
                          </div>
                        )}

                        {innerTab === "checklist" && (
                          <div className="flex-col gap-md">
                            {activeResignation &&
                              offboardingChecklist.length > 0 && (
                                <div className="card">
                                  <div className="card-header">
                                    <h3 className="card-title">
                                      Offboarding Checklist
                                    </h3>
                                    <span className="badge badge-info">
                                      In Progress
                                    </span>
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
                                    {...offboardingPagination}
                                    onPageChange={setOffboardingPage}
                                  />
                                </div>
                              )}

                            <div className="card">
                              <div className="card-header">
                                <h3 className="card-title">
                                  Onboarding Checklist
                                </h3>
                              </div>
                              {checklist.length === 0 ? (
                                <div className="empty-state">
                                  No onboarding tasks assigned.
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
                                ["Full Name", employee.full_name || "—"],
                                ["Designation", employee.designation || "—"],
                                ["Department", departmentName || "—"],
                                ["Work Email", employee.email || "—"],
                                ["Joined On", formatShortDate(employee.joined_on)],
                              ].map(([label, value]) => (
                                <div
                                  className="list-row flex-between items-center gap-md text-sm"
                                  key={label}
                                >
                                  <span className="text-muted">{label}</span>
                                  <span className="font-medium text-main">
                                    {value}
                                  </span>
                                </div>
                              ))}
                              <div className="list-row flex-between items-center gap-md text-sm">
                                <span className="text-muted">
                                  Employment Status
                                </span>
                                {employmentStatus ? (
                                  <span
                                    className={`badge ${getStatusBadgeClass(
                                      employmentStatus
                                    )}`}
                                  >
                                    {employmentStatus}
                                  </span>
                                ) : (
                                  <span className="font-medium text-main">
                                    —
                                  </span>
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

              {/* ---------- DASHBOARD VIEW ---------- */}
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

                  {activeResignation && (
                    <div
                      className="alert alert-danger mb-md items-center"
                      role="status"
                    >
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

                  <section className="grid grid-3 mb-md">
                    <div className="kpi-card">
                      <span className="kpi-label">Available Leave</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">
                          {hasLeaveBalances ? totalAvailableLeave : "—"}
                        </span>
                        {hasLeaveBalances && (
                          <span className="kpi-unit">days</span>
                        )}
                      </div>
                      <span className="kpi-meta">{leaveBreakdownText}</span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Pending Expenses</span>
                      <div className="kpi-value-wrap">
                        <span className="kpi-value">
                          {expenseClaims.length > 0
                            ? formatCurrency(pendingExpenseTotal)
                            : "—"}
                        </span>
                      </div>
                      <span className="kpi-meta">{pendingExpenseText}</span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">Latest Net Pay</span>
                      <button
                        type="button"
                        className="btn-icon kpi-eye-btn"
                        aria-label={payVisible ? "Hide net pay" : "Show net pay"}
                        aria-pressed={payVisible}
                        disabled={!latestPayslip}
                        onClick={() => setPayVisible((v) => !v)}
                      >
                        {payVisible ? <Icons.EyeOff /> : <Icons.Eye />}
                      </button>
                      <div className="kpi-value-wrap">
                        <span
                          className={`kpi-value ${
                            latestPayslip && !payVisible ? "mask-dots" : ""
                          }`}
                        >
                          {!latestPayslip
                            ? "—"
                            : payVisible
                            ? formatCurrency(latestPayslip.net_pay)
                            : "••••••"}
                        </span>
                      </div>
                      <span className="kpi-meta">
                        {latestPayslip
                          ? `${formatPayPeriod(
                              latestPayslip.month,
                              latestPayslip.year
                            )} · ${latestPayslip.status}`
                          : "No payslips available"}
                      </span>
                    </div>
                  </section>

                  <section className="dash-tables-grid">
                    <div className="card">
                      <div className="card-header">
                        <h3 className="card-title">Recent Leave Requests</h3>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate("leave")}
                        >
                          View All
                        </button>
                      </div>
                      {renderLeavesTable(leaveRequests.slice(0, PAGE_SIZE))}
                    </div>

                    <div className="card">
                      <div className="card-header">
                        <h3 className="card-title">Recent Expense Claims</h3>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate("expenses")}
                        >
                          View All
                        </button>
                      </div>
                      {renderExpensesTable(expenseClaims.slice(0, PAGE_SIZE))}
                    </div>
                  </section>
                </>
              )}

              {/* ---------- LEAVE VIEW ---------- */}
              {activeView === "leave" && (
                <div className="flex-col gap-lg">
                  <div className="flex-between items-center gap-md flex-wrap">
                    <div>
                      <h2 className="greeting-title">Leave Balances & Requests</h2>
                      <p className="greeting-sub">
                        Annual allocations and request history.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openModal("leave")}
                    >
                      + Apply Leave
                    </button>
                  </div>

                  {hasLeaveBalances ? (
                    <div className="emp-leave-stack">
                      {leaveBalances.map((lb) => {
                        const allocated = lb.allocated ?? 0;
                        const used = lb.used ?? 0;
                        const available = Math.max(0, allocated - used);
                        const { tileClass, Icon } = getLeaveIconConfig(lb.code);
                        return (
                          <div className="emp-leave-row" key={lb.leave_type_id}>
                            <div className="emp-leave-left">
                              <span className={`emp-icon-tile ${tileClass}`}>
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

                            <div className="emp-leave-stats">
                              <div className="emp-stat-col">
                                <span className="emp-stat-label">Available</span>
                                <span className="emp-stat-value">
                                  {available} days
                                </span>
                              </div>
                              <div className="emp-stat-col">
                                <span className="emp-stat-label">Booked</span>
                                <span className="emp-stat-value">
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
                      <h3 className="card-title">Leave Requests</h3>
                    </div>
                    {renderLeavesTable(leavesPagination.items)}
                    <Pagination
                      {...leavesPagination}
                      onPageChange={setLeavesPage}
                    />
                  </div>
                </div>
              )}

              {/* ---------- EXPENSES VIEW ---------- */}
              {activeView === "expenses" && (
                <div className="flex-col gap-lg">
                  <div className="flex-between items-center gap-md flex-wrap">
                    <div>
                      <h2 className="greeting-title">Expense Claims</h2>
                      <p className="greeting-sub">{pendingExpenseText}</p>
                    </div>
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
                      <h3 className="card-title">Submitted Claims</h3>
                    </div>
                    {renderExpensesTable(expensesPagination.items)}
                    <Pagination
                      {...expensesPagination}
                      onPageChange={setExpensesPage}
                    />
                  </div>
                </div>
              )}

              {/* ---------- PAYSLIPS VIEW ---------- */}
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

              {/* ---------- PROFILE VIEW ---------- */}
              {activeView === "profile" && (
                <div className="flex-col gap-lg">
                  <div className="card card-padded profile-hero">
                    <div className="flex items-center gap-lg min-w-0">
                      <div className="avatar avatar-lg">
                        {getInitials(employee.full_name)}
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
                          {[employee.designation, departmentName]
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
                          Employee Profile & Employment
                        </h3>
                        {[
                          ["Full Name", employee.full_name || "—"],
                          ["Designation", employee.designation || "—"],
                          ["Department", departmentName || "—"],
                          ["Work Email", employee.email || "—"],
                          ["Joined On", formatShortDate(employee.joined_on)],
                        ].map(([label, value]) => (
                          <div
                            className="list-row flex-between items-center gap-md text-sm"
                            key={label}
                          >
                            <span className="text-muted">{label}</span>
                            <span className="font-medium text-main">
                              {value}
                            </span>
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
                              <span className="text-muted">
                                Emergency Contact
                              </span>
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
                          <form
                            className="flex-col gap-md"
                            onSubmit={handleContactSave}
                          >
                            {contactError && (
                              <div className="form-error">{contactError}</div>
                            )}
                            <div className="form-group">
                              <label
                                className="form-label"
                                htmlFor="emp-prof-phone"
                              >
                                Phone Number
                              </label>
                              <input
                                id="emp-prof-phone"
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
                              <label
                                className="form-label"
                                htmlFor="emp-prof-loc"
                              >
                                Location
                              </label>
                              <input
                                id="emp-prof-loc"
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
                                <label
                                  className="form-label"
                                  htmlFor="emp-ec-name"
                                >
                                  Emergency Contact
                                </label>
                                <input
                                  id="emp-ec-name"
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
                                <label
                                  className="form-label"
                                  htmlFor="emp-ec-phone"
                                >
                                  Emergency Phone
                                </label>
                                <input
                                  id="emp-ec-phone"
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
                                payVisible
                                  ? "Hide compensation"
                                  : "Show compensation"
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
                      <div
                        className="alert alert-success mb-md items-center"
                        role="status"
                      >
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

                    <div
                      className={
                        activeResignation ? "resign-summary-grid mb-md" : "mb-md"
                      }
                    >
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
                            {reportingTo?.full_name || "your manager"}
                          </strong>{" "}
                          and HR.
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="stepper mb-md">
                          {getResignationSteps(activeResignation.status).map(
                            (step, index) => (
                              <div
                                className={`step ${step.state}`}
                                key={step.label}
                              >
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

      {/* ---------- Apply Leave Modal ---------- */}
      {activeModal === "leave" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="emp-leave-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="emp-leave-title" className="card-title">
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
                  <label className="form-label" htmlFor="emp-leave-type">
                    Leave Type
                  </label>
                  <select
                    id="emp-leave-type"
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
                        {lb.name} (
                        {Math.max(0, (lb.allocated ?? 0) - (lb.used ?? 0))}{" "}
                        left)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-leave-start">
                      Start Date
                    </label>
                    <input
                      id="emp-leave-start"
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
                    <label className="form-label" htmlFor="emp-leave-end">
                      End Date
                    </label>
                    <input
                      id="emp-leave-end"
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
                  <label className="form-label" htmlFor="emp-leave-reason">
                    Reason
                  </label>
                  <textarea
                    id="emp-leave-reason"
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

      {/* ---------- Submit Expense Modal ---------- */}
      {activeModal === "expense" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="emp-expense-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="emp-expense-title" className="card-title">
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
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-exp-cat">
                      Category
                    </label>
                    <select
                      id="emp-exp-cat"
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
                    <label className="form-label" htmlFor="emp-exp-amt">
                      Amount (INR)
                    </label>
                    <input
                      id="emp-exp-amt"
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
                  <label className="form-label" htmlFor="emp-exp-date">
                    Expense Date
                  </label>
                  <input
                    id="emp-exp-date"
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
                  <label className="form-label" htmlFor="emp-exp-desc">
                    Description
                  </label>
                  <textarea
                    id="emp-exp-desc"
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
                  <label className="form-label" htmlFor="emp-exp-receipt">
                    Receipt (optional)
                  </label>
                  <input
                    id="emp-exp-receipt"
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

      {/* ---------- Submit Resignation Modal ---------- */}
      {activeModal === "resign" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="emp-resign-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="emp-resign-title" className="card-title text-danger">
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
                    <label className="form-label" htmlFor="emp-resign-date">
                      Resignation Date
                    </label>
                    <input
                      id="emp-resign-date"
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
                    <label className="form-label" htmlFor="emp-resign-lwd">
                      Requested Last Working Day
                    </label>
                    <input
                      id="emp-resign-lwd"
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
                  <label className="form-label" htmlFor="emp-resign-reason">
                    Reason Category
                  </label>
                  <select
                    id="emp-resign-reason"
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
                  <label className="form-label" htmlFor="emp-resign-comments">
                    Resignation Note / Comments
                  </label>
                  <textarea
                    id="emp-resign-comments"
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
                  <label className="form-label" htmlFor="emp-resign-handover">
                    Handover Notes (optional)
                  </label>
                  <textarea
                    id="emp-resign-handover"
                    className="form-textarea"
                    placeholder="Ongoing tasks, documentation links, or owners..."
                    value={resignForm.handover_notes}
                    onChange={(e) =>
                      setResignForm((prev) => ({
                        ...prev,
                        handover_notes: e.target.value,
                      }))
                    }
                  />
                </div>
                <label className="checkbox-row" htmlFor="emp-resign-confirm">
                  <input
                    id="emp-resign-confirm"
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
                    notifies my manager and HR.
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
            aria-labelledby="emp-withdraw-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="emp-withdraw-title" className="card-title">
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
                  This cancels your pending resignation request and restores your
                  status to <strong>ACTIVE</strong>.
                </p>
                <div className="form-group">
                  <label className="form-label" htmlFor="emp-withdraw-reason">
                    Reason for Withdrawal (optional)
                  </label>
                  <textarea
                    id="emp-withdraw-reason"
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
            aria-labelledby="emp-logout-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="emp-logout-title" className="card-title">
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
                need to sign in again to access your portal.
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