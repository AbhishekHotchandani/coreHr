package com.example.coreHrBackend.Repository;


import com.example.coreHrBackend.DTO.EmployeeResponseDTO;
import com.example.coreHrBackend.DTO.OnboardingChecklistItemDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.*;
import java.sql.Date;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@Repository
@RequiredArgsConstructor
public class EmployeeRepository {

    private final JdbcTemplate jdbcTemplate;
    private List<Map<String, Object>> findLifecycleQueue(
            String lifecycleType) {

        String sql = """
            SELECT
                ec.id,
                ec.employee_id,
                e.full_name AS employee_name,
                d.department_name,
                ct.task_name,
                ct.sequence_number,
                ct.mandatory,
                ec.status,
                ec.remarks,
                ec.completed_at
            FROM employee_checklists ec
            JOIN employees e
                ON e.id = ec.employee_id
            JOIN checklist_templates ct
                ON ct.id = ec.template_id
            LEFT JOIN departments d
                ON d.id = e.department_id
            WHERE ct.lifecycle_type = ?
              AND e.employment_status = ?
              AND e.active_yn = TRUE
              AND ec.active_yn = TRUE
            ORDER BY e.full_name, ct.sequence_number
            """;

        return jdbcTemplate.queryForList(
                sql, lifecycleType, lifecycleType);
    }
    public List<Map<String, Object>> findOnboardingQueue() {
        return findLifecycleQueue("ONBOARDING");
    }

    public List<Map<String, Object>> findOffboardingQueue() {
        return findLifecycleQueue("OFFBOARDING");
    }

    private static final String SELECT_EMPLOYEE_BASE =
            "SELECT e.id, e.user_id, u.email, e.employee_code, e.full_name, e.phone, " +
                    "e.date_of_birth, e.department_id, d.department_name, e.manager_id, " +
                    "m.full_name AS manager_name, e.designation, e.joining_date, e.employment_status " +
                    "FROM employees e " +
                    "LEFT JOIN users u ON u.id = e.user_id " +
                    "LEFT JOIN departments d ON d.id = e.department_id " +
                    "LEFT JOIN employees m ON m.id = e.manager_id ";

    private final RowMapper<EmployeeResponseDTO> employeeRowMapper = (rs, rowNum) -> {
        EmployeeResponseDTO dto = new EmployeeResponseDTO();
        dto.setId(rs.getLong("id"));
        dto.setUserId(rs.getObject("user_id", Long.class));
        dto.setEmail(rs.getString("email"));
        dto.setEmployeeCode(rs.getString("employee_code"));
        dto.setFullName(rs.getString("full_name"));
        dto.setPhone(rs.getString("phone"));
        dto.setDateOfBirth(rs.getObject("date_of_birth", LocalDate.class));
        dto.setDepartmentId(rs.getObject("department_id", Long.class));
        dto.setDepartmentName(rs.getString("department_name"));
        dto.setManagerId(rs.getObject("manager_id", Long.class));
        dto.setManagerName(rs.getString("manager_name"));
        dto.setDesignation(rs.getString("designation"));
        dto.setJoiningDate(rs.getObject("joining_date", LocalDate.class));
        dto.setEmploymentStatus(rs.getString("employment_status"));
        return dto;
    };

    private final RowMapper<OnboardingChecklistItemDTO> checklistRowMapper = (rs, rowNum) -> {
        OnboardingChecklistItemDTO dto = new OnboardingChecklistItemDTO();
        dto.setId(rs.getLong("id"));
        dto.setEmployeeId(rs.getLong("employee_id"));
        dto.setTemplateId(rs.getLong("template_id"));
        dto.setTaskName(rs.getString("task_name"));
        dto.setLifecycleType(rs.getString("lifecycle_type"));
        dto.setSequenceNumber(rs.getInt("sequence_number"));
        dto.setMandatory(rs.getBoolean("mandatory"));
        dto.setAssignedTo(rs.getObject("assigned_to", Long.class));
        dto.setStatus(rs.getString("status"));
        dto.setRemarks(rs.getString("remarks"));
        Timestamp completed = rs.getTimestamp("completed_at");
        dto.setCompletedAt(completed != null ? completed.toInstant() : null);
        return dto;
    };

    public Optional<EmployeeResponseDTO> findProfileByUserId(long userId) {
        String sql = SELECT_EMPLOYEE_BASE + "WHERE e.user_id = ? AND e.active_yn = TRUE";
        List<EmployeeResponseDTO> rows = jdbcTemplate.query(sql, employeeRowMapper, userId);
        return rows.stream().findFirst();
    }

    public Optional<EmployeeResponseDTO> findById(long employeeId) {
        String sql = SELECT_EMPLOYEE_BASE + "WHERE e.id = ? AND e.active_yn = TRUE";
        List<EmployeeResponseDTO> rows = jdbcTemplate.query(sql, employeeRowMapper, employeeId);
        return rows.stream().findFirst();
    }

    public Optional<Long> findEmployeeIdByUserId(long userId) {
        String sql = "SELECT id FROM employees WHERE user_id = ? AND active_yn = TRUE";
        List<Long> ids = jdbcTemplate.query(sql, (rs, i) -> rs.getLong("id"), userId);
        return ids.stream().findFirst();
    }

    public List<EmployeeResponseDTO> findDirectReports(long managerEmployeeId) {
        String sql = SELECT_EMPLOYEE_BASE +
                "WHERE e.manager_id = ? AND e.active_yn = TRUE ORDER BY e.full_name ASC";
        return jdbcTemplate.query(sql, employeeRowMapper, managerEmployeeId);
    }

    public List<EmployeeResponseDTO> findAllFiltered(Long departmentId, String status, int limit, long offset) {
        StringBuilder sql = new StringBuilder(SELECT_EMPLOYEE_BASE)
                .append("WHERE e.active_yn = TRUE ");
        List<Object> params = new ArrayList<>();

        if (departmentId != null) {
            sql.append("AND e.department_id = ? ");
            params.add(departmentId);
        }
        if (status != null && !status.isBlank()) {
            sql.append("AND e.employment_status = ? ");
            params.add(status.trim().toUpperCase());
        }
        sql.append("ORDER BY e.id DESC LIMIT ? OFFSET ?");
        params.add(limit);
        params.add(offset);

        return jdbcTemplate.query(sql.toString(), employeeRowMapper, params.toArray());
    }

    public int updateSelfServiceProfile(long userId, String phone, LocalDate dateOfBirth) {
        String sql = "UPDATE employees SET phone = COALESCE(?, phone), date_of_birth = COALESCE(?, date_of_birth) " +
                "WHERE user_id = ? AND active_yn = TRUE";
        return jdbcTemplate.update(
                sql,
                phone,
                dateOfBirth != null ? Date.valueOf(dateOfBirth) : null,
                userId
        );
    }

    public boolean existsByUserId(long userId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM employees WHERE user_id = ? AND active_yn = TRUE",
                Integer.class, userId);
        return count != null && count > 0;
    }

    public boolean existsById(long employeeId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM employees WHERE id = ? AND active_yn = TRUE",
                Integer.class, employeeId);
        return count != null && count > 0;
    }

    public long insertEmployee(Long userId, String employeeCode, String fullName, String phone,
                               LocalDate dateOfBirth, Long departmentId, Long managerId,
                               String designation, LocalDate joiningDate, String status) {
        String sql = "INSERT INTO employees " +
                "(user_id, employee_code, full_name, phone, date_of_birth, department_id, " +
                "manager_id, designation, joining_date, employment_status, active_yn) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)";

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(conn -> {
            PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            setNullableLong(ps, 1, userId);
            ps.setString(2, employeeCode);
            ps.setString(3, fullName);
            ps.setString(4, phone);
            ps.setDate(5, dateOfBirth != null ? Date.valueOf(dateOfBirth) : null);
            setNullableLong(ps, 6, departmentId);
            setNullableLong(ps, 7, managerId);
            ps.setString(8, designation);
            ps.setDate(9, joiningDate != null ? Date.valueOf(joiningDate) : null);
            ps.setString(10, status);
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Failed to retrieve generated employee id");
        }
        return key.longValue();
    }

    public int seedChecklistFromTemplates(long employeeId, String lifecycleType, Long defaultAssigneeId) {
        String sql = "INSERT INTO employee_checklists (employee_id, template_id, assigned_to, status, active_yn) " +
                "SELECT ?, ct.id, ?, 'PENDING', TRUE " +
                "FROM checklist_templates ct " +
                "WHERE ct.lifecycle_type = ? AND ct.active_yn = TRUE " +
                "AND NOT EXISTS (" +
                "    SELECT 1 FROM employee_checklists ec " +
                "    WHERE ec.employee_id = ? AND ec.template_id = ct.id AND ec.active_yn = TRUE" +
                ") " +
                "ORDER BY ct.sequence_number ASC";
        return jdbcTemplate.update(sql, employeeId, defaultAssigneeId, lifecycleType, employeeId);
    }

    public List<OnboardingChecklistItemDTO> findChecklistByEmployeeId(long employeeId) {
        String sql = "SELECT ec.id, ec.employee_id, ec.template_id, ct.task_name, ct.lifecycle_type, " +
                "ct.sequence_number, ct.mandatory, ec.assigned_to, ec.status, ec.remarks, ec.completed_at " +
                "FROM employee_checklists ec " +
                "JOIN checklist_templates ct ON ct.id = ec.template_id " +
                "WHERE ec.employee_id = ? AND ec.active_yn = TRUE " +
                "ORDER BY ct.lifecycle_type, ct.sequence_number ASC";
        return jdbcTemplate.query(sql, checklistRowMapper, employeeId);
    }

    public Optional<OnboardingChecklistItemDTO> findChecklistItem(long employeeId, long itemId) {
        String sql = "SELECT ec.id, ec.employee_id, ec.template_id, ct.task_name, ct.lifecycle_type, " +
                "ct.sequence_number, ct.mandatory, ec.assigned_to, ec.status, ec.remarks, ec.completed_at " +
                "FROM employee_checklists ec " +
                "JOIN checklist_templates ct ON ct.id = ec.template_id " +
                "WHERE ec.employee_id = ? AND ec.id = ? AND ec.active_yn = TRUE";
        List<OnboardingChecklistItemDTO> rows = jdbcTemplate.query(sql, checklistRowMapper, employeeId, itemId);
        return rows.stream().findFirst();
    }

    public int updateChecklistStatus(long employeeId, long itemId, String status, String remarks) {
        Timestamp completedAt = "COMPLETED".equals(status) ? Timestamp.from(Instant.now()) : null;
        String sql = "UPDATE employee_checklists SET status = ?, remarks = ?, completed_at = ? " +
                "WHERE employee_id = ? AND id = ? AND active_yn = TRUE";
        return jdbcTemplate.update(sql, status, remarks, completedAt, employeeId, itemId);
    }

    public int updateEmploymentStatus(long employeeId, String status) {
        String sql = "UPDATE employees SET employment_status = ? WHERE id = ? AND active_yn = TRUE";
        return jdbcTemplate.update(sql, status, employeeId);
    }

    public int reverseOpenOnboardingItems(long employeeId, String reason) {
        String sql = "UPDATE employee_checklists ec " +
                "JOIN checklist_templates ct ON ct.id = ec.template_id " +
                "SET ec.status = 'REVERSED', ec.remarks = ?, ec.completed_at = NULL " +
                "WHERE ec.employee_id = ? AND ct.lifecycle_type = 'ONBOARDING' " +
                "AND ec.status NOT IN ('REVERSED', 'COMPLETED') AND ec.active_yn = TRUE";
        return jdbcTemplate.update(sql, reason, employeeId);
    }

    public boolean hasAnyRole(long userId, String... roleNames) {
        if (roleNames == null || roleNames.length == 0) {
            return false;
        }
        String placeholders = String.join(",", Collections.nCopies(roleNames.length, "?"));
        String sql = "SELECT COUNT(*) FROM user_roles ur " +
                "JOIN roles r ON r.id = ur.role_id " +
                "WHERE ur.user_id = ? AND ur.active_yn = TRUE AND r.active_yn = TRUE " +
                "AND UPPER(r.name) IN (" + placeholders + ")";

        List<Object> params = new ArrayList<>();
        params.add(userId);
        for (String role : roleNames) {
            params.add(role.trim().toUpperCase());
        }
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, params.toArray());
        return count != null && count > 0;
    }

    public boolean isUserOwnerOfEmployee(long userId, long employeeId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM employees WHERE id = ? AND user_id = ? AND active_yn = TRUE",
                Integer.class, employeeId, userId);
        return count != null && count > 0;
    }

    public List<String> findRolesByUserId(Long userId) {
        if (userId == null) {
            return List.of();
        }
        String sql = "SELECT r.name FROM user_roles ur " +
                "JOIN roles r ON r.id = ur.role_id " +
                "WHERE ur.user_id = ? AND ur.active_yn = TRUE AND r.active_yn = TRUE " +
                "ORDER BY r.name ASC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> rs.getString("name"), userId);
    }

    public boolean isManagerOfEmployee(long managerUserId, long employeeId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM employees e " +
                        "JOIN employees m ON m.id = e.manager_id " +
                        "WHERE e.id = ? AND m.user_id = ? AND e.active_yn = TRUE AND m.active_yn = TRUE",
                Integer.class, employeeId, managerUserId);
        return count != null && count > 0;
    }

    private void setNullableLong(PreparedStatement ps, int index, Long value) throws java.sql.SQLException {
        if (value == null) {
            ps.setNull(index, Types.BIGINT);
        } else {
            ps.setLong(index, value);
        }
    }

    public void deactivateUser(long employeeId) {
        jdbcTemplate.update("UPDATE users u JOIN employees e ON e.user_id = u.id " +
                "SET u.active_yn = FALSE WHERE e.id = ?", employeeId);
    }

    public boolean existsByEmployeeCode(String code) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM employees WHERE employee_code = ?", Integer.class, code);
        return count != null && count > 0;
    }

    public void lockEmployee(long employeeId) {
        jdbcTemplate.queryForList("SELECT id FROM employees WHERE id = ? FOR UPDATE", employeeId);
    }
}
