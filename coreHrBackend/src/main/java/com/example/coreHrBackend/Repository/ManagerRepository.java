package com.example.coreHrBackend.Repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class ManagerRepository {

    private final JdbcTemplate jdbcTemplate;
    public List<Map<String, Object>> findHrPendingLeaveRequests(
            long hrEmployeeId) {

        String sql = """
        SELECT
            lr.id,
            lr.employee_id AS employeeId,
            e.full_name AS employeeName,
            d.department_name AS departmentName,
            lt.name AS leaveType,
            lr.leave_type_id AS leaveTypeId,
            lr.start_date AS startDate,
            lr.end_date AS endDate,
            lr.total_days AS totalDays,
            lr.reason,
            lr.status
        FROM leave_requests lr
        JOIN employees e ON e.id = lr.employee_id
        LEFT JOIN departments d ON d.id = e.department_id
        JOIN leave_types lt ON lt.id = lr.leave_type_id
        WHERE lr.active_yn = TRUE
          AND e.active_yn = TRUE
          AND e.id <> ?
          AND (
              lr.status = 'MANAGER_APPROVED'
              OR (
                  lr.status = 'PENDING'
                  AND e.manager_id = ?
              )
          )
        ORDER BY lr.created_at DESC
        """;

        return jdbcTemplate.queryForList(
                sql,
                hrEmployeeId,
                hrEmployeeId
        );
    }
    public int updateHrLeaveStatus(
            long leaveRequestId,
            long hrEmployeeId,
            String currentStatus,
            String newStatus) {

        String sql = """
        UPDATE leave_requests lr
        JOIN employees e ON e.id = lr.employee_id
        SET lr.status = ?
        WHERE lr.id = ?
          AND lr.status = ?
          AND lr.active_yn = TRUE
          AND e.active_yn = TRUE
          AND e.id <> ?
          AND (
              lr.status = 'MANAGER_APPROVED'
              OR (
                  lr.status = 'PENDING'
                  AND e.manager_id = ?
              )
          )
        """;

        return jdbcTemplate.update(
                sql,
                newStatus,
                leaveRequestId,
                currentStatus,
                hrEmployeeId,
                hrEmployeeId
        );
    }

    public List<Map<String, Object>> findDirectReports(long managerEmployeeId) {
        String sql = """
                SELECT e.id, e.user_id, u.email, e.employee_code, e.full_name, e.phone,
                       e.department_id, d.department_name, e.manager_id, e.designation,
                       e.joining_date, e.employment_status, 1 AS depth
                FROM employees e
                LEFT JOIN users u ON u.id = e.user_id AND u.active_yn = TRUE
                LEFT JOIN departments d ON d.id = e.department_id AND d.active_yn = TRUE
                WHERE e.manager_id = ? AND e.active_yn = TRUE
                ORDER BY e.full_name ASC
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapReportee(rs), managerEmployeeId);
    }

    public List<Map<String, Object>> findSubtree(long managerEmployeeId) {
        // Recursive CTE capped at depth < 10 to guard against accidental manager_id cycles.
        String sql = """
                WITH RECURSIVE org_tree AS (
                    SELECT e.id, e.user_id, e.employee_code, e.full_name, e.phone,
                           e.department_id, e.manager_id, e.designation,
                           e.joining_date, e.employment_status, 1 AS depth
                    FROM employees e
                    WHERE e.manager_id = ? AND e.active_yn = TRUE
                    UNION ALL
                    SELECT child.id, child.user_id, child.employee_code, child.full_name, child.phone,
                           child.department_id, child.manager_id, child.designation,
                           child.joining_date, child.employment_status, ot.depth + 1
                    FROM employees child
                    INNER JOIN org_tree ot ON child.manager_id = ot.id
                    WHERE child.active_yn = TRUE AND ot.depth < 10
                )
                SELECT ot.id, ot.user_id, u.email, ot.employee_code, ot.full_name, ot.phone,
                       ot.department_id, d.department_name, ot.manager_id, ot.designation,
                       ot.joining_date, ot.employment_status, ot.depth
                FROM org_tree ot
                LEFT JOIN users u ON u.id = ot.user_id AND u.active_yn = TRUE
                LEFT JOIN departments d ON d.id = ot.department_id AND d.active_yn = TRUE
                ORDER BY ot.depth ASC, ot.full_name ASC
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapReportee(rs), managerEmployeeId);
    }

    public List<Map<String, Object>> findTeamLeaveRequests(List<Long> employeeIds, String status) {
        if (employeeIds == null || employeeIds.isEmpty()) {
            return List.of();
        }
        String placeholders = placeholders(employeeIds.size());
        StringBuilder sql = new StringBuilder("""
                SELECT lr.id, lr.employee_id, e.employee_code, e.full_name AS employee_name,
                       d.department_name, lr.leave_type_id, lt.name AS leave_type, lt.is_paid,
                       lr.start_date, lr.end_date, lr.total_days, lr.reason, lr.status,
                       lr.created_at, lr.updated_at,
                
                       (
                           SELECT COUNT(DISTINCT peer.id)
                           FROM leave_requests other
                           JOIN employees peer ON peer.id = other.employee_id
                           WHERE peer.manager_id = e.manager_id
                             AND peer.id <> e.id
                             AND peer.active_yn = TRUE
                             AND other.active_yn = TRUE
                             AND other.status IN (
                                 'PENDING', 'MANAGER_APPROVED',
                                 'HR_APPROVED', 'APPROVED'
                             )
                             AND other.start_date <= lr.end_date
                             AND other.end_date >= lr.start_date
                       ) AS team_conflict_count,
                
                       la.approver_id, la.action AS approval_action,
                       la.remarks AS approval_remarks, la.action_date AS approval_date
                FROM leave_requests lr
                JOIN employees e ON e.id = lr.employee_id AND e.active_yn = TRUE
                LEFT JOIN departments d ON d.id = e.department_id AND d.active_yn = TRUE
                JOIN leave_types lt ON lt.id = lr.leave_type_id
                LEFT JOIN leave_approvals la ON la.id = (
                    SELECT MAX(la2.id) FROM leave_approvals la2
                    WHERE la2.leave_request_id = lr.id AND la2.active_yn = TRUE
                )
                WHERE lr.active_yn = TRUE
                """);
        sql.append(" AND lr.employee_id IN (").append(placeholders).append(") ");

        List<Object> params = new ArrayList<>(employeeIds);
        if (status != null && !status.isBlank()) {
            sql.append(" AND lr.status = ? ");
            params.add(status.trim().toUpperCase());
        }
        sql.append(" ORDER BY lr.created_at DESC, lr.id DESC");

        return jdbcTemplate.query(sql.toString(), (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("employeeId", rs.getLong("employee_id"));
            row.put("employeeCode", rs.getString("employee_code"));
            row.put("employeeName", rs.getString("employee_name"));
            row.put("departmentName", rs.getString("department_name"));
            row.put("leaveTypeId", rs.getLong("leave_type_id"));
            row.put("leaveType", rs.getString("leave_type"));
            row.put("isPaid", rs.getBoolean("is_paid"));
            LocalDate start = rs.getObject("start_date", LocalDate.class);
            LocalDate end = rs.getObject("end_date", LocalDate.class);
            row.put("startDate", start != null ? start.toString() : null);
            row.put("endDate", end != null ? end.toString() : null);
            row.put("totalDays", rs.getBigDecimal("total_days"));
            row.put("reason", rs.getString("reason"));
            row.put("status", rs.getString("status"));
            int teamConflictCount = rs.getInt("team_conflict_count");

            row.put("teamConflict", teamConflictCount > 0);
            row.put("teamConflictCount", teamConflictCount);
            row.put("approverId", rs.getObject("approver_id", Long.class));
            row.put("approvalAction", rs.getString("approval_action"));
            row.put("reviewerRemarks", rs.getString("approval_remarks"));
            row.put("actionDate", rs.getTimestamp("approval_date"));
            row.put("createdAt", rs.getTimestamp("created_at"));
            row.put("updatedAt", rs.getTimestamp("updated_at"));
            return row;
        }, params.toArray());
    }

    public List<Map<String, Object>> findTeamExpenseClaims(List<Long> employeeIds, String status) {
        if (employeeIds == null || employeeIds.isEmpty()) {
            return List.of();
        }
        String placeholders = placeholders(employeeIds.size());
        StringBuilder sql = new StringBuilder("""
                SELECT ec.id, ec.employee_id, e.employee_code, e.full_name AS employee_name,
                       d.department_name, ec.category, ec.description, ec.amount, ec.expense_date,
                       ec.receipt_url, ec.status, ec.created_at, ec.updated_at,
                       ea.approver_id, ea.action AS approval_action,
                       ea.remarks AS approval_remarks, ea.action_date AS approval_date,
                       ep.paid_amount, ep.payment_date, ep.payment_reference
                FROM expense_claims ec
                JOIN employees e ON e.id = ec.employee_id AND e.active_yn = TRUE
                LEFT JOIN departments d ON d.id = e.department_id AND d.active_yn = TRUE
                LEFT JOIN expense_approvals ea ON ea.id = (
                    SELECT MAX(ea2.id) FROM expense_approvals ea2
                    WHERE ea2.expense_id = ec.id AND ea2.active_yn = TRUE
                )
                LEFT JOIN expense_payments ep ON ep.id = (
                    SELECT MAX(ep2.id) FROM expense_payments ep2
                    WHERE ep2.expense_id = ec.id AND ep2.active_yn = TRUE
                )
                WHERE ec.active_yn = TRUE
                """);
        sql.append(" AND ec.employee_id IN (").append(placeholders).append(") ");

        List<Object> params = new ArrayList<>(employeeIds);
        if (status != null && !status.isBlank()) {
            sql.append(" AND ec.status = ? ");
            params.add(status.trim().toUpperCase());
        }
        sql.append(" ORDER BY ec.expense_date DESC, ec.id DESC");

        return jdbcTemplate.query(sql.toString(), (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("employeeId", rs.getLong("employee_id"));
            row.put("employeeCode", rs.getString("employee_code"));
            row.put("employeeName", rs.getString("employee_name"));
            row.put("departmentName", rs.getString("department_name"));
            row.put("category", rs.getString("category"));
            row.put("description", rs.getString("description"));
            row.put("amount", rs.getBigDecimal("amount"));
            LocalDate expenseDate = rs.getObject("expense_date", LocalDate.class);
            row.put("expenseDate", expenseDate != null ? expenseDate.toString() : null);
            row.put("receiptUrl", rs.getString("receipt_url"));
            row.put("status", rs.getString("status"));
            row.put("approverId", rs.getObject("approver_id", Long.class));
            row.put("approvalAction", rs.getString("approval_action"));
            row.put("reviewerRemarks", rs.getString("approval_remarks"));
            row.put("actionDate", rs.getTimestamp("approval_date"));
            row.put("paidAmount", rs.getBigDecimal("paid_amount"));
            LocalDate paymentDate = rs.getObject("payment_date", LocalDate.class);
            row.put("paymentDate", paymentDate != null ? paymentDate.toString() : null);
            row.put("paymentReference", rs.getString("payment_reference"));
            row.put("createdAt", rs.getTimestamp("created_at"));
            row.put("updatedAt", rs.getTimestamp("updated_at"));
            return row;
        }, params.toArray());
    }

    public List<Map<String, Object>> findTeamCalendar(List<Long> employeeIds, LocalDate fromDate, LocalDate toDate) {
        if (employeeIds == null || employeeIds.isEmpty()) {
            return List.of();
        }
        String placeholders = placeholders(employeeIds.size());
        String sql = "SELECT lr.id, lr.employee_id, e.employee_code, e.full_name AS employee_name, " +
                "d.department_name, lt.name AS leave_type, lr.start_date, lr.end_date, " +
                "lr.total_days, lr.status " +
                "FROM leave_requests lr " +
                "JOIN employees e ON e.id = lr.employee_id AND e.active_yn = TRUE " +
                "LEFT JOIN departments d ON d.id = e.department_id AND d.active_yn = TRUE " +
                "JOIN leave_types lt ON lt.id = lr.leave_type_id " +
                "WHERE lr.active_yn = TRUE " +
                "AND lr.status IN (\n" +
                "    'PENDING',\n" +
                "    'MANAGER_APPROVED',\n" +
                "    'HR_APPROVED',\n" +
                "    'APPROVED'\n" +
                ") " +
                "AND lr.employee_id IN (" + placeholders + ") " +
                "AND lr.start_date <= ? AND lr.end_date >= ? " +
                "ORDER BY lr.start_date ASC, e.full_name ASC";

        List<Object> params = new ArrayList<>(employeeIds);
        params.add(Date.valueOf(toDate));
        params.add(Date.valueOf(fromDate));

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("leaveRequestId", rs.getLong("id"));
            row.put("employeeId", rs.getLong("employee_id"));
            row.put("employeeCode", rs.getString("employee_code"));
            row.put("employeeName", rs.getString("employee_name"));
            row.put("departmentName", rs.getString("department_name"));
            row.put("leaveType", rs.getString("leave_type"));
            LocalDate start = rs.getObject("start_date", LocalDate.class);
            LocalDate end = rs.getObject("end_date", LocalDate.class);
            row.put("startDate", start != null ? start.toString() : null);
            row.put("endDate", end != null ? end.toString() : null);
            row.put("totalDays", rs.getBigDecimal("total_days"));
            row.put("status", rs.getString("status"));
            return row;
        }, params.toArray());
    }

    public List<Map<String, Object>> findTeamActivity(List<Long> employeeIds, int limit) {
        if (employeeIds == null || employeeIds.isEmpty()) {
            return List.of();
        }
        String placeholders = placeholders(employeeIds.size());
        String sql = "SELECT al.id, al.user_id, al.action, al.entity_type, al.entity_id, " +
                "al.details, al.created_at, e.full_name AS employee_name, e.employee_code " +
                "FROM audit_logs al " +
                "JOIN employees e ON e.id = al.entity_id AND e.active_yn = TRUE " +
                "WHERE al.entity_type = 'EMPLOYEE' AND al.active_yn = TRUE " +
                "AND al.entity_id IN (" + placeholders + ") " +
                "ORDER BY al.created_at DESC, al.id DESC LIMIT ?";

        List<Object> params = new ArrayList<>(employeeIds);
        params.add(Math.min(Math.max(limit, 1), 100));

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("actorUserId", rs.getObject("user_id", Long.class));
            row.put("employeeId", rs.getLong("entity_id"));
            row.put("employeeCode", rs.getString("employee_code"));
            row.put("employeeName", rs.getString("employee_name"));
            row.put("action", rs.getString("action"));
            row.put("entityType", rs.getString("entity_type"));
            row.put("details", rs.getString("details"));
            row.put("createdAt", rs.getTimestamp("created_at"));
            return row;
        }, params.toArray());
    }

    public Optional<Map<String, Object>> findLeaveRequestForDecision(long leaveRequestId) {
        String sql = """
                SELECT id, employee_id, leave_type_id, start_date, total_days, status
                FROM leave_requests
                WHERE id = ? AND active_yn = TRUE
                """;
        List<Map<String, Object>> rows = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("employeeId", rs.getLong("employee_id"));
            row.put("leaveTypeId", rs.getLong("leave_type_id"));
            row.put("startDate", rs.getObject("start_date", LocalDate.class));
            row.put("totalDays", rs.getBigDecimal("total_days"));
            row.put("status", rs.getString("status"));
            return row;
        }, leaveRequestId);
        return rows.stream().findFirst();
    }

    // Atomic conditional update so two simultaneous approval requests can never both succeed.
    public int updateLeaveRequestStatusIfManagerApproved(
            long leaveRequestId, String newStatus) {

        String sql = """
            UPDATE leave_requests
            SET status = ?
            WHERE id = ?
              AND status = 'MANAGER_APPROVED'
              AND active_yn = TRUE
            """;

        return jdbcTemplate.update(
                sql, newStatus, leaveRequestId
        );
    }
    public void insertLeaveApproval(long leaveRequestId, long approverUserId, String action, String remarks) {
        String sql = """
                INSERT INTO leave_approvals
                (leave_request_id, approver_id, action, remarks, action_date, active_yn)
                VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, TRUE)
                """;
        jdbcTemplate.update(sql, leaveRequestId, approverUserId, action, remarks);
    }

    public Optional<Map<String, Object>> findExpenseClaimForDecision(long expenseId) {
        String sql = """
                SELECT id, employee_id, amount, category, status
                FROM expense_claims
                WHERE id = ? AND active_yn = TRUE
                """;
        List<Map<String, Object>> rows = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("employeeId", rs.getLong("employee_id"));
            row.put("amount", rs.getBigDecimal("amount"));
            row.put("category", rs.getString("category"));
            row.put("status", rs.getString("status"));
            return row;
        }, expenseId);
        return rows.stream().findFirst();
    }

    // Atomic conditional update so two simultaneous approval requests can never both succeed.
    public int updateExpenseClaimStatusIfPending(long expenseId, String newStatus) {
        String sql = "UPDATE expense_claims SET status = ? WHERE id = ? AND status = 'PENDING' AND active_yn = TRUE";
        return jdbcTemplate.update(sql, newStatus, expenseId);
    }

    public void insertExpenseApproval(long expenseId, long approverUserId, String action, String remarks) {
        String sql = """
                INSERT INTO expense_approvals
                (expense_id, approver_id, action, remarks, action_date, active_yn)
                VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, TRUE)
                """;
        jdbcTemplate.update(sql, expenseId, approverUserId, action, remarks);
    }

    private Map<String, Object> mapReportee(ResultSet rs) throws SQLException {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", rs.getLong("id"));
        row.put("userId", rs.getObject("user_id", Long.class));
        row.put("email", rs.getString("email"));
        row.put("employeeCode", rs.getString("employee_code"));
        row.put("fullName", rs.getString("full_name"));
        row.put("phone", rs.getString("phone"));
        row.put("departmentId", rs.getObject("department_id", Long.class));
        row.put("departmentName", rs.getString("department_name"));
        row.put("managerId", rs.getObject("manager_id", Long.class));
        row.put("designation", rs.getString("designation"));
        LocalDate joiningDate = rs.getObject("joining_date", LocalDate.class);
        row.put("joiningDate", joiningDate != null ? joiningDate.toString() : null);
        row.put("employmentStatus", rs.getString("employment_status"));
        row.put("depth", rs.getInt("depth"));
        return row;
    }

    private String placeholders(int count) {
        return String.join(",", Collections.nCopies(count, "?"));
    }
    public List<Long> findAllActiveEmployeeIds() {

        String sql = """
            SELECT id
            FROM employees
            WHERE active_yn = TRUE
            """;

        return jdbcTemplate.queryForList(sql, Long.class);
    }
    public int updateLeaveRequestStatusIfPending(
            long leaveRequestId, String newStatus) {

        String sql = """
            UPDATE leave_requests
            SET status = ?
            WHERE id = ?
              AND status = 'PENDING'
              AND active_yn = TRUE
            """;

        return jdbcTemplate.update(sql, newStatus, leaveRequestId);
    }
}
