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
public class LeaveRequestRepository {
    public int countTeamConflicts(
            long employeeId,
            LocalDate startDate,
            LocalDate endDate) {

        String sql = """
        SELECT COUNT(DISTINCT peer.id)
        FROM leave_requests lr
        JOIN employees peer ON peer.id = lr.employee_id
        JOIN employees me ON me.id = ?
        WHERE me.manager_id IS NOT NULL
          AND peer.manager_id = me.manager_id
          AND peer.id <> me.id
          AND peer.active_yn = TRUE
          AND me.active_yn = TRUE
          AND lr.active_yn = TRUE
          AND lr.status IN (
              'PENDING', 'MANAGER_APPROVED',
              'HR_APPROVED', 'APPROVED'
          )
          AND lr.start_date <= ?
          AND lr.end_date >= ?
        """;

        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                employeeId,
                Date.valueOf(endDate),
                Date.valueOf(startDate)
        );

        return count == null ? 0 : count;
    }

    private static final String SELECT_WITH_LATEST_APPROVAL = """
            SELECT lr.id, lr.employee_id, lr.leave_type_id, lt.name AS leave_type, lt.is_paid,
                   lr.start_date, lr.end_date, lr.total_days, lr.reason, lr.status,
                   lr.created_at, lr.updated_at,
                   (
                       SELECT COUNT(DISTINCT peer.id)
                       FROM leave_requests other
                       JOIN employees peer ON peer.id = other.employee_id
                       JOIN employees me ON me.id = lr.employee_id
                       WHERE peer.manager_id = me.manager_id
                         AND peer.id <> me.id
                         AND peer.active_yn = TRUE
                         AND other.active_yn = TRUE
                         AND other.status IN (
                             'PENDING', 'APPROVED',
                             'MANAGER_APPROVED', 'HR_APPROVED'
                         )
                         AND other.start_date <= lr.end_date
                         AND other.end_date >= lr.start_date
                   ) AS team_conflict_count,
                   la.approver_id, la.action AS approval_action, la.remarks AS approval_remarks,
                   la.action_date AS approval_date
            FROM leave_requests lr
            JOIN leave_types lt ON lt.id = lr.leave_type_id
            LEFT JOIN leave_approvals la ON la.id = (
                SELECT MAX(la2.id)
                FROM leave_approvals la2
                WHERE la2.leave_request_id = lr.id AND la2.active_yn = TRUE
            )
            """;

    private final JdbcTemplate jdbcTemplate;

    public Optional<Map<String, Object>> findLeaveTypeById(long leaveTypeId) {
        String sql = "SELECT id, name, is_paid, annual_quota FROM leave_types WHERE id = ? AND active_yn = TRUE";
        List<Map<String, Object>> rows = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("name", rs.getString("name"));
            row.put("isPaid", rs.getBoolean("is_paid"));
            row.put("annualQuota", rs.getBigDecimal("annual_quota"));
            return row;
        }, leaveTypeId);
        return rows.stream().findFirst();
    }

    public boolean hasOverlappingRequest(long employeeId, LocalDate startDate, LocalDate endDate) {
        String sql = """
                SELECT COUNT(*) FROM leave_requests
                WHERE employee_id = ?
                  AND active_yn = TRUE
                  AND status IN (
                          'PENDING',
                          'MANAGER_APPROVED',
                          'HR_APPROVED',
                          'APPROVED'
                      )
                  AND start_date <= ?
                  AND end_date >= ?
                """;
        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                employeeId,
                Date.valueOf(endDate),
                Date.valueOf(startDate)
        );
        return count != null && count > 0;
    }

    public long insert(long employeeId, long leaveTypeId, LocalDate startDate, LocalDate endDate,
                       BigDecimal totalDays, String reason) {
        String sql = """
                INSERT INTO leave_requests
                (employee_id, leave_type_id, start_date, end_date, total_days, reason, status, active_yn)
                VALUES (?, ?, ?, ?, ?, ?, 'PENDING', TRUE)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(conn -> {
            PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, employeeId);
            ps.setLong(2, leaveTypeId);
            ps.setDate(3, Date.valueOf(startDate));
            ps.setDate(4, Date.valueOf(endDate));
            ps.setBigDecimal(5, totalDays);
            ps.setString(6, reason);
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Failed to retrieve generated leave request id");
        }
        return key.longValue();
    }

    public List<Map<String, Object>> findByEmployeeId(long employeeId) {
        String sql = SELECT_WITH_LATEST_APPROVAL +
                "WHERE lr.employee_id = ? AND lr.active_yn = TRUE " +
                "ORDER BY lr.created_at DESC, lr.id DESC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapLeaveRequest(rs), employeeId);
    }

    public Optional<Map<String, Object>> findByIdAndEmployeeId(long id, long employeeId) {
        String sql = SELECT_WITH_LATEST_APPROVAL +
                "WHERE lr.id = ? AND lr.employee_id = ? AND lr.active_yn = TRUE";
        List<Map<String, Object>> rows = jdbcTemplate.query(sql, (rs, rowNum) -> mapLeaveRequest(rs), id, employeeId);
        return rows.stream().findFirst();
    }

    public List<Map<String, Object>> findTeamOverlaps(long employeeId, LocalDate fromDate) {
        String sql = """
                SELECT lr.id, peer.id AS peer_employee_id, peer.full_name AS peer_name,
                       lt.name AS leave_type, lr.start_date, lr.end_date, lr.status
                FROM leave_requests lr
                JOIN employees peer ON peer.id = lr.employee_id AND peer.active_yn = TRUE
                JOIN employees me ON me.id = ? AND me.active_yn = TRUE
                JOIN leave_types lt ON lt.id = lr.leave_type_id
                WHERE me.manager_id IS NOT NULL
                  AND peer.manager_id = me.manager_id
                  AND peer.id <> me.id
                  AND lr.active_yn = TRUE
                  AND lr.status IN (
                             'PENDING',
                             'MANAGER_APPROVED',
                             'HR_APPROVED',
                             'APPROVED'
                         )
                  AND lr.end_date >= ?
                ORDER BY lr.start_date ASC
                LIMIT 20
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("leaveRequestId", rs.getLong("id"));
            row.put("employeeId", rs.getLong("peer_employee_id"));
            row.put("employeeName", rs.getString("peer_name"));
            row.put("leaveType", rs.getString("leave_type"));
            LocalDate start = rs.getObject("start_date", LocalDate.class);
            LocalDate end = rs.getObject("end_date", LocalDate.class);
            row.put("startDate", start != null ? start.toString() : null);
            row.put("endDate", end != null ? end.toString() : null);
            row.put("status", rs.getString("status"));
            return row;
        }, employeeId, Date.valueOf(fromDate));
    }

    private Map<String, Object> mapLeaveRequest(ResultSet rs) throws SQLException {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", rs.getLong("id"));
        row.put("employeeId", rs.getLong("employee_id"));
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
        int count = rs.getInt("team_conflict_count");

        row.put("teamConflict", count > 0);
        row.put("teamConflictCount", count);
        row.put("approverId", rs.getObject("approver_id", Long.class));
        row.put("approvalAction", rs.getString("approval_action"));
        row.put("reviewerRemarks", rs.getString("approval_remarks"));
        row.put("actionDate", rs.getTimestamp("approval_date"));
        row.put("createdAt", rs.getTimestamp("created_at"));
        row.put("updatedAt", rs.getTimestamp("updated_at"));
        return row;
    }
}
