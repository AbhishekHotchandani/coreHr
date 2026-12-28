const API_URL = "http://localhost:8080";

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

export async function printPayslip(slip, person = {}) {
  if (!slip?.id) return;

  // Open popup before await so the browser doesn't block it
  const win = window.open("", "_blank", "width=820,height=920");
  if (!win) {
    alert("Popup blocked! Please allow popups for localhost:5173.");
    return;
  }

  let latestSlip = slip;
  try {
    const res = await fetch(`${API_URL}/api/employee/payslips`, {
      credentials: "include",
      cache: "no-store",
    });
    if (res.ok) {
      const list = await res.json();
      const found = Array.isArray(list) ? list.find((p) => p.id === slip.id) : null;
      if (found) latestSlip = found;
    }
  } catch {
    // Fallback to already-loaded slip if fetch fails
  }

  const period =
    latestSlip.month && latestSlip.year
      ? new Date(latestSlip.year, latestSlip.month - 1, 1).toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        })
      : "-";

  const baseSalary = Number(latestSlip.base_salary ?? latestSlip.baseSalary ?? 0);
  const reimbursement = Number(latestSlip.reimbursement_amount ?? latestSlip.reimbursementAmount ?? 0);
  const lopDays = Number(latestSlip.lop_days ?? latestSlip.lopDays ?? 0);
  const lopAmount = Number(latestSlip.lop_amount ?? latestSlip.lopAmount ?? 0);
  const deduction = Number(latestSlip.deduction_amount ?? latestSlip.deductionAmount ?? 0);
  const netPay = Number(latestSlip.net_pay ?? latestSlip.netPay ?? 0);
  const items = Array.isArray(latestSlip.items) ? latestSlip.items : [];

  const itemRows = items
    .map((item) => {
      const name = escapeHtml(item.componentName ?? item.component_name);
      const type = String(item.componentType ?? item.component_type ?? "").toUpperCase();
      const sign = type.includes("DEDUCT") ? "- " : "";
      return `<tr><td>${name} (${escapeHtml(type)})</td><td class="amt">${sign}${formatInr(item.amount)}</td></tr>`;
    })
    .join("");

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Payslip - ${escapeHtml(period)}</title>
  <style>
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
      <td class="label">Status</td><td>${escapeHtml(latestSlip.status)}</td>
    </tr>
  </table>

  <h2>Earnings &amp; Deductions</h2>
  <table>
    <thead><tr><th>Component</th><th class="amt">Amount</th></tr></thead>
    <tbody>
      <tr><td>Base Salary</td><td class="amt">${formatInr(baseSalary)}</td></tr>
      ${itemRows}
      ${reimbursement > 0 ? `<tr><td>Reimbursements</td><td class="amt">${formatInr(reimbursement)}</td></tr>` : ""}
      ${lopAmount > 0 ? `<tr><td>Loss of Pay (${lopDays} days)</td><td class="amt">- ${formatInr(lopAmount)}</td></tr>` : ""}
      ${deduction > 0 ? `<tr><td>Other Deductions</td><td class="amt">- ${formatInr(deduction)}</td></tr>` : ""}
      <tr class="net"><td>Net Pay</td><td class="amt">${formatInr(netPay)}</td></tr>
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