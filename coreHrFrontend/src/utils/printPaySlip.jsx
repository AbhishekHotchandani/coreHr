const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const escapeHtml = (value) =>
  String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatInr = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const toPaise = (amount) => Math.round(Number(amount || 0) * 100);
const isDeduction = (item) => String(item.componentType ?? "").toUpperCase().includes("DEDUCT");
const row = (label, amount, negative = false) =>
  `<tr><td>${escapeHtml(label)}</td><td class="amt">${negative ? "- " : ""}${formatInr(amount)}</td></tr>`;

// Returns rows that add up to net pay, or null if neither source does.
function buildRows(slip) {
  const items = Array.isArray(slip.items) ? slip.items : [];
  const net = toPaise(slip.netPay);
  const base = toPaise(slip.baseSalary);

  const itemTotal = items.reduce(
    (sum, item) => sum + (isDeduction(item) ? -1 : 1) * toPaise(item.amount),
    base
  );
  if (items.length && itemTotal === net) {
    return [
      row("Base Salary", slip.baseSalary),
      ...items.map((i) => row(i.componentName, i.amount, isDeduction(i))),
    ].join("");
  }

  const summaryTotal =
    base +
    toPaise(slip.reimbursementAmount) -
    toPaise(slip.lopAmount) -
    toPaise(slip.deductionAmount);
  if (summaryTotal !== net) return null;

  return [
    row("Base Salary", slip.baseSalary),
    toPaise(slip.reimbursementAmount) ? row("Reimbursements", slip.reimbursementAmount) : "",
    toPaise(slip.lopAmount) ? row(`Loss of Pay (${Number(slip.lopDays || 0)} days)`, slip.lopAmount, true) : "",
    toPaise(slip.deductionAmount) ? row("Other Deductions", slip.deductionAmount, true) : "",
  ].join("");
}

async function fetchPayslip(id) {
  const res = await fetch(`${API_URL}/api/employee/payslips`, {
    credentials: "include",
    cache: "no-store",
  });
  if (res.status === 401) throw new Error("Your session has expired. Please log in again.");
  if (!res.ok) throw new Error(`Could not load the payslip (error ${res.status}).`);

  const list = await res.json();
  const slip = Array.isArray(list) ? list.find((p) => p.id === id) : null;
  if (!slip) throw new Error("This payslip is no longer available.");
  return slip;
}

export async function printPayslip(slip, person = {}) {
  if (!slip?.id) return;

  // Open popup before await so the browser doesn't block it
  const win = window.open("", "_blank", "width=820,height=920");
  if (!win) {
    alert("Popup blocked! Please allow popups for this site.");
    return;
  }

  let latest;
  let rows;
  try {
    latest = await fetchPayslip(slip.id);
    if (String(latest.status).toUpperCase() === "DRAFT") {
      throw new Error("This payslip is still a draft.");
    }
    rows = buildRows(latest);
    if (rows === null) {
      throw new Error("The payslip amounts do not add up to net pay. Please contact HR.");
    }
  } catch (error) {
    win.close();
    alert(error.message);
    return;
  }

  const period =
    latest.month && latest.year
      ? new Date(latest.year, latest.month - 1, 1).toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        })
      : "-";

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Payslip - ${escapeHtml(period)}</title>
  <style>
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { font-family: Arial, sans-serif; color: #111827; padding: 32px; margin: 0; }
    .header { background: #0e1628; color: #fff; padding: 20px 24px; border-radius: 8px; }
    .header h1 { margin: 0; font-size: 22px; }
    .header p { margin: 4px 0 0; color: #cbd5e1; font-size: 13px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; margin: 24px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border: 1px solid #e2e8f0; padding: 9px 12px; text-align: left; }
    th { background: #f5f0e6; color: #0e1628; }
    .label { background: #f5f0e6; font-weight: 600; width: 20%; }
    .amt { text-align: right; white-space: nowrap; }
    .net td { background: #0e1628; color: #fff; font-weight: 700; font-size: 15px; border-color: #0e1628; }
    .footer { margin-top: 24px; font-size: 11px; color: #64748b; font-style: italic; }
  </style>
</head>
<body>
  <div class="header">
    <h1>CoreHR</h1>
    <p>Salary Payslip — ${escapeHtml(period)}</p>
  </div>

  <h2>Employee Details</h2>
  <table>
    <tr>
      <td class="label">Name</td><td>${escapeHtml(person.full_name || person.fullName)}</td>
      <td class="label">Employee Code</td><td>${escapeHtml(person.employee_code || person.employeeCode)}</td>
    </tr>
    <tr>
      <td class="label">Designation</td><td>${escapeHtml(person.designation)}</td>
      <td class="label">Department</td><td>${escapeHtml(person.department?.department_name || person.departmentName)}</td>
    </tr>
    <tr>
      <td class="label">Email</td><td>${escapeHtml(person.email)}</td>
      <td class="label">Status</td><td>${escapeHtml(latest.status)}</td>
    </tr>
  </table>

  <h2>Earnings &amp; Deductions</h2>
  <table>
    <thead><tr><th>Component</th><th class="amt">Amount</th></tr></thead>
    <tbody>
      ${rows}
      <tr class="net"><td>Net Pay</td><td class="amt">${formatInr(latest.netPay)}</td></tr>
    </tbody>
  </table>

  <p class="footer">This is a system-generated payslip from CoreHR.</p>
  <script>window.onload = function () { window.print(); };</script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}