package com.example.coreHrBackend.Repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class ExpenseClaimRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final String SELECT_WITH_APPROVAL_AND_PAYMENT = """
            SELECT ec.id,
                   ec.employee_id,
                   e.full_name AS employee_name,
                   d.department_name,
                   ec.category,
                   ec.description,
                   ec.amount,
                   ec.expense_date,
                   ec.receipt_url,
                   ec.status,
                   ec.created_at,
                   ec.updated_at,
                   ea.approver_id,
                   ea.action AS approval_action,
                   ea.remarks AS approval_remarks,
                   ea.action_date AS approval_date,
                   ep.paid_amount,
                   ep.payment_date,
                   ep.payment_reference
            FROM expense_claims ec
            JOIN employees e ON e.id = ec.employee_id
            LEFT JOIN departments d ON d.id = e.department_id
            LEFT JOIN expense_approvals ea ON ea.id = (
                SELECT MAX(ea2.id)
                FROM expense_approvals ea2
                WHERE ea2.expense_id = ec.id
                AND ea2.active_yn = TRUE
            )
            LEFT JOIN expense_payments ep ON ep.id = (
                SELECT MAX(ep2.id)
                FROM expense_payments ep2
                WHERE ep2.expense_id = ec.id
                AND ep2.active_yn = TRUE
            )
            """;

    public long insert(
            long employeeId,
            String category,
            String description,
            BigDecimal amount,
            LocalDate expenseDate,
            String receiptUrl
    ) {

        String sql = """
                INSERT INTO expense_claims
                (employee_id, category, description, amount,
                 expense_date, receipt_url, status, active_yn)
                VALUES (?, ?, ?, ?, ?, ?, 'PENDING', TRUE)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(conn -> {

            PreparedStatement ps = conn.prepareStatement(
                    sql,
                    Statement.RETURN_GENERATED_KEYS
            );

            ps.setLong(1, employeeId);
            ps.setString(2, category);
            ps.setString(3, description);
            ps.setBigDecimal(4, amount);
            ps.setDate(5, Date.valueOf(expenseDate));
            ps.setString(6, receiptUrl);

            return ps;

        }, keyHolder);

        Number key = keyHolder.getKey();

        if (key == null) {
            throw new IllegalStateException(
                    "Failed to retrieve generated expense claim id"
            );
        }

        return key.longValue();
    }

    public List<Map<String, Object>> findByEmployeeId(long employeeId) {

        String sql = SELECT_WITH_APPROVAL_AND_PAYMENT + """
                WHERE ec.employee_id = ?
                AND ec.active_yn = TRUE
                ORDER BY ec.expense_date DESC, ec.id DESC
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapExpenseClaim(rs),
                employeeId
        );
    }

    public Optional<Map<String, Object>> findByIdAndEmployeeId(
            long id,
            long employeeId
    ) {

        String sql = SELECT_WITH_APPROVAL_AND_PAYMENT + """
                WHERE ec.id = ?
                AND ec.employee_id = ?
                AND ec.active_yn = TRUE
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapExpenseClaim(rs),
                id,
                employeeId
        ).stream().findFirst();
    }

    public Optional<Long> findReceiptOwner(String receiptUrl) {

        String sql = """
                SELECT employee_id
                FROM expense_claims
                WHERE receipt_url = ?
                AND active_yn = TRUE
                """;

        return jdbcTemplate.queryForList(
                sql,
                Long.class,
                receiptUrl
        ).stream().findFirst();
    }

    public List<Map<String, Object>> findAllForHr() {

        String sql = SELECT_WITH_APPROVAL_AND_PAYMENT + """
                WHERE ec.active_yn = TRUE
                ORDER BY ec.expense_date DESC, ec.id DESC
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapExpenseClaim(rs)
        );
    }

    public Optional<Map<String, Object>> findById(long expenseId) {

        String sql = SELECT_WITH_APPROVAL_AND_PAYMENT + """
                WHERE ec.id = ?
                AND ec.active_yn = TRUE
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> mapExpenseClaim(rs),
                expenseId
        ).stream().findFirst();
    }

    public int markReimbursedIfApproved(long expenseId) {

        String sql = """
                UPDATE expense_claims ec
                SET ec.status = 'REIMBURSED'
                WHERE ec.id = ?
                AND ec.active_yn = TRUE
                AND ec.status = 'APPROVED'
                AND NOT EXISTS (
                    SELECT 1
                    FROM expense_payments ep
                    WHERE ep.expense_id = ec.id
                    AND ep.active_yn = TRUE
                )
                """;

        return jdbcTemplate.update(sql, expenseId);
    }

    public void insertPayment(
            long expenseId,
            BigDecimal amount,
            LocalDate paymentDate,
            String reference,
            long processedBy
    ) {

        String sql = """
                INSERT INTO expense_payments
                (expense_id, paid_amount, payment_date,
                 payment_reference, processed_by, active_yn)
                VALUES (?, ?, ?, ?, ?, TRUE)
                """;

        jdbcTemplate.update(
                sql,
                expenseId,
                amount,
                Date.valueOf(paymentDate),
                reference,
                processedBy
        );
    }

    private Map<String, Object> mapExpenseClaim(ResultSet rs)
            throws SQLException {

        Map<String, Object> row = new LinkedHashMap<>();

        row.put("id", rs.getLong("id"));
        row.put("employeeId", rs.getLong("employee_id"));
        row.put("employeeName", rs.getString("employee_name"));
        row.put("departmentName", rs.getString("department_name"));
        row.put("category", rs.getString("category"));
        row.put("description", rs.getString("description"));
        row.put("amount", rs.getBigDecimal("amount"));

        LocalDate expenseDate = rs.getObject(
                "expense_date",
                LocalDate.class
        );

        row.put(
                "expenseDate",
                expenseDate != null ? expenseDate.toString() : null
        );

        row.put("receiptUrl", rs.getString("receipt_url"));
        row.put("status", rs.getString("status"));
        row.put("approverId", rs.getObject("approver_id", Long.class));
        row.put("approvalAction", rs.getString("approval_action"));
        row.put("reviewerRemarks", rs.getString("approval_remarks"));
        row.put("actionDate", rs.getTimestamp("approval_date"));
        row.put("paidAmount", rs.getBigDecimal("paid_amount"));

        LocalDate paymentDate = rs.getObject(
                "payment_date",
                LocalDate.class
        );

        row.put(
                "paymentDate",
                paymentDate != null ? paymentDate.toString() : null
        );

        row.put("paymentReference", rs.getString("payment_reference"));
        row.put("createdAt", rs.getTimestamp("created_at"));
        row.put("updatedAt", rs.getTimestamp("updated_at"));

        return row;
    }
}