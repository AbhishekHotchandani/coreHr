package com.example.coreHrBackend.Repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class PayslipRepository {

    private final JdbcTemplate jdbcTemplate;

    public List<Map<String, Object>> findByEmployeeId(long employeeId) {
        String sql = """
                SELECT ps.id, ps.payroll_id, p.employee_id,
                       p.month, p.year, p.base_salary, p.lop_days, p.lop_amount,
                       p.reimbursement_amount, p.deduction_amount, p.net_pay,
                       p.status, p.finalized_at,
                       ps.file_url, ps.generated_at, ps.created_at
                FROM payslips ps
                JOIN payroll p ON p.id = ps.payroll_id AND p.active_yn = TRUE
                WHERE p.employee_id = ? AND ps.active_yn = TRUE
                ORDER BY p.year DESC, p.month DESC, ps.id DESC
                """;

        List<Map<String, Object>> payslips = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("payrollId", rs.getLong("payroll_id"));
            row.put("employeeId", rs.getLong("employee_id"));
            row.put("month", rs.getInt("month"));
            row.put("year", rs.getInt("year"));
            row.put("baseSalary", rs.getBigDecimal("base_salary"));
            row.put("lopDays", rs.getBigDecimal("lop_days"));
            row.put("lopAmount", rs.getBigDecimal("lop_amount"));
            row.put("reimbursementAmount", rs.getBigDecimal("reimbursement_amount"));
            row.put("deductionAmount", rs.getBigDecimal("deduction_amount"));
            row.put("netPay", rs.getBigDecimal("net_pay"));
            row.put("status", rs.getString("status"));
            row.put("finalizedAt", rs.getTimestamp("finalized_at"));
            row.put("fileUrl", rs.getString("file_url"));
            row.put("generatedAt", rs.getTimestamp("generated_at"));
            row.put("createdAt", rs.getTimestamp("created_at"));
            return row;
        }, employeeId);

        if (payslips.isEmpty()) {
            return payslips;
        }

        List<Long> payrollIds = payslips.stream()
                .map(row -> (Long) row.get("payrollId"))
                .distinct()
                .toList();
        Map<Long, List<Map<String, Object>>> itemsByPayroll = findPayrollItemsByPayrollIds(payrollIds);

        for (Map<String, Object> payslip : payslips) {
            Long payrollId = (Long) payslip.get("payrollId");
            payslip.put("items", itemsByPayroll.getOrDefault(payrollId, List.of()));
        }
        return payslips;
    }

    private Map<Long, List<Map<String, Object>>> findPayrollItemsByPayrollIds(List<Long> payrollIds) {
        String placeholders = String.join(",", Collections.nCopies(payrollIds.size(), "?"));
        String sql = "SELECT id, payroll_id, component_name, component_type, amount " +
                "FROM payroll_items " +
                "WHERE payroll_id IN (" + placeholders + ") AND active_yn = TRUE " +
                "ORDER BY id ASC";

        Map<Long, List<Map<String, Object>>> grouped = new HashMap<>();
        jdbcTemplate.query(sql, rs -> {
            long payrollId = rs.getLong("payroll_id");
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", rs.getLong("id"));
            item.put("componentName", rs.getString("component_name"));
            item.put("componentType", rs.getString("component_type"));
            item.put("amount", rs.getBigDecimal("amount"));
            grouped.computeIfAbsent(payrollId, k -> new ArrayList<>()).add(item);
        }, payrollIds.toArray());
        return grouped;
    }
}
