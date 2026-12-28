package com.example.coreHrBackend.Repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class LeaveBalanceRepository {

    private final JdbcTemplate jdbcTemplate;

    public int initializeDefaultBalances(long employeeId, int year) {
        String sql = "INSERT INTO leave_balances (employee_id, leave_type_id, year, allocated, used, active_yn) " +
                "SELECT ?, lt.id, ?, lt.annual_quota, 0.00, TRUE " +
                "FROM leave_types lt " +
                "WHERE lt.active_yn = TRUE " +
                "AND NOT EXISTS (" +
                "    SELECT 1 FROM leave_balances lb " +
                "    WHERE lb.employee_id = ? AND lb.leave_type_id = lt.id AND lb.year = ?" +
                ")";
        return jdbcTemplate.update(sql, employeeId, year, employeeId, year);
    }

    public List<Map<String, Object>> findByEmployeeAndYear(long employeeId, int year) {
        String sql = "SELECT lb.id, lb.employee_id, lb.leave_type_id, lt.name AS leave_type, " +
                "lt.is_paid, lb.year, lb.allocated, lb.used, " +
                "(lb.allocated - lb.used) AS remaining " +
                "FROM leave_balances lb " +
                "JOIN leave_types lt ON lt.id = lb.leave_type_id " +
                "WHERE lb.employee_id = ? AND lb.year = ? AND lb.active_yn = TRUE " +
                "ORDER BY lt.name ASC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapBalanceRow(rs), employeeId, year);
    }

    public Optional<BigDecimal> findRemainingBalance(long employeeId, long leaveTypeId, int year) {
        String sql = "SELECT (allocated - used) AS remaining " +
                "FROM leave_balances " +
                "WHERE employee_id = ? AND leave_type_id = ? AND year = ? AND active_yn = TRUE";
        List<BigDecimal> rows = jdbcTemplate.query(
                sql,
                (rs, rowNum) -> rs.getBigDecimal("remaining"),
                employeeId, leaveTypeId, year
        );
        return rows.stream().findFirst();
    }

    public int incrementUsed(long employeeId, long leaveTypeId, int year, BigDecimal days) {
        String sql = "UPDATE leave_balances " +
                "SET used = used + ? " +
                "WHERE employee_id = ? AND leave_type_id = ? AND year = ? " +
                "AND active_yn = TRUE AND (allocated - used) >= ?";
        return jdbcTemplate.update(sql, days, employeeId, leaveTypeId, year, days);
    }

    public int restoreUsed(long employeeId, long leaveTypeId, int year, BigDecimal days) {
        String sql = "UPDATE leave_balances " +
                "SET used = GREATEST(0, used - ?) " +
                "WHERE employee_id = ? AND leave_type_id = ? AND year = ? AND active_yn = TRUE";
        return jdbcTemplate.update(sql, days, employeeId, leaveTypeId, year);
    }

    private Map<String, Object> mapBalanceRow(ResultSet rs) throws SQLException {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", rs.getLong("id"));
        row.put("employeeId", rs.getLong("employee_id"));
        row.put("leaveTypeId", rs.getLong("leave_type_id"));
        row.put("leaveType", rs.getString("leave_type"));
        row.put("isPaid", rs.getBoolean("is_paid"));
        row.put("year", rs.getInt("year"));
        row.put("allocated", rs.getBigDecimal("allocated"));
        row.put("used", rs.getBigDecimal("used"));
        row.put("remaining", rs.getBigDecimal("remaining"));
        return row;
    }
}