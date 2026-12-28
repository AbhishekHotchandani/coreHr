package com.example.coreHrBackend.Repository;

import com.example.coreHrBackend.Model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class AuthRepository {

    private final JdbcTemplate jdbcTemplate;

    public User findByEmail(String email) {
        String sql = """
            SELECT u.id, u.email, u.password_hash, r.name AS role_name
            FROM users u
            JOIN user_roles ur ON ur.user_id = u.id
            JOIN roles r ON r.id = ur.role_id
            WHERE u.email = ?
              AND u.active_yn = true
              AND ur.active_yn = true
              AND r.active_yn = true
            """;

        return jdbcTemplate.query(sql, rs -> {
            User user = null;
            List<String> roles = new ArrayList<>();

            while (rs.next()) {
                if (user == null) {
                    user = new User();
                    user.setId(rs.getLong("id"));
                    user.setEmail(rs.getString("email"));
                    user.setPasswordHash(rs.getString("password_hash"));
                }
                roles.add(rs.getString("role_name"));
            }

            if (user != null) {
                user.setRoles(roles);
            }
            return user;
        }, email);
    }

    public boolean existsByEmail(String email) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE email = ?",
                Integer.class,
                email
        );
        return count != null && count > 0;
    }

    public Long createUser(String email, String passwordHash) {
        String sql = "INSERT INTO users (email, password_hash, active_yn) VALUES (?, ?, true)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, email);
            ps.setString(2, passwordHash);
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Failed to retrieve generated user id");
        }
        return key.longValue();
    }

    public Long findRoleIdByName(String roleName) {
        List<Long> ids = jdbcTemplate.query(
                "SELECT id FROM roles WHERE UPPER(name) = UPPER(?) AND active_yn = true",
                (rs, rowNum) -> rs.getLong("id"),
                roleName
        );
        return ids.isEmpty() ? null : ids.get(0);
    }

    public void assignRole(Long userId, Long roleId) {
        jdbcTemplate.update(
                "INSERT INTO user_roles (user_id, role_id, active_yn) VALUES (?, ?, true)",
                userId,
                roleId
        );
    }

    public Long findDepartmentIdByName(String departmentName) {
        List<Long> ids = jdbcTemplate.query(
                "SELECT id FROM departments WHERE UPPER(department_name) = UPPER(?) AND active_yn = true",
                (rs, rowNum) -> rs.getLong("id"),
                departmentName
        );
        return ids.isEmpty() ? null : ids.get(0);
    }

    public Long createDepartment(String departmentName) {
        String sql = "INSERT INTO departments (department_name, active_yn) VALUES (?, true)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, departmentName);
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Failed to retrieve generated department id");
        }
        return key.longValue();
    }

    public void createEmployee(
            Long userId,
            String employeeCode,
            String fullName,
            String phone,
            LocalDate dob,
            Long departmentId,
            String designation,
            LocalDate joiningDate
    ) {
        String sql = """
            INSERT INTO employees (
                user_id, employee_code, full_name, phone, date_of_birth,
                department_id, designation, joining_date, employment_status, active_yn
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ONBOARDING', true)
            """;

        jdbcTemplate.update(
                sql,
                userId,
                employeeCode,
                fullName,
                phone,
                dob != null ? Date.valueOf(dob) : null,
                departmentId,
                designation,
                joiningDate != null ? Date.valueOf(joiningDate) : null
        );
    }

    public Map<String, Object> findProfileByEmail(String email) {
        String sql = """
            SELECT u.id AS user_id,
                   u.email,
                   e.id AS employee_id,
                   e.employee_code,
                   e.full_name,
                   e.phone,
                   e.date_of_birth,
                   e.department_id,
                   d.department_name,
                   e.manager_id,
                   m.employee_code AS manager_code,
                   m.full_name AS manager_name,
                   m.designation AS manager_designation,
                   mu.email AS manager_email,
                   e.designation,
                   e.joining_date,
                   e.employment_status
            FROM users u
            LEFT JOIN employees e ON e.user_id = u.id AND e.active_yn = true
            LEFT JOIN departments d ON d.id = e.department_id AND d.active_yn = true
            LEFT JOIN employees m ON m.id = e.manager_id AND m.active_yn = true
            LEFT JOIN users mu ON mu.id = m.user_id AND mu.active_yn = true
            WHERE u.email = ?
              AND u.active_yn = true
            """;

        return jdbcTemplate.query(sql, rs -> {
            if (!rs.next()) {
                return null;
            }
            Map<String, Object> profile = new LinkedHashMap<>();
            profile.put("userId", rs.getLong("user_id"));
            profile.put("email", rs.getString("email"));
            profile.put("employeeId", rs.getObject("employee_id", Long.class));
            profile.put("employeeCode", rs.getString("employee_code"));
            profile.put("name", rs.getString("full_name"));
            profile.put("contact", rs.getString("phone"));
            Date dob = rs.getDate("date_of_birth");
            profile.put("dob", dob != null ? dob.toLocalDate().toString() : null);
            profile.put("departmentId", rs.getObject("department_id", Long.class));
            profile.put("deptName", rs.getString("department_name"));
            profile.put("managerId", rs.getObject("manager_id", Long.class));
            profile.put("managerCode", rs.getString("manager_code"));
            profile.put("managerName", rs.getString("manager_name"));
            profile.put("managerDesignation", rs.getString("manager_designation"));
            profile.put("managerEmail", rs.getString("manager_email"));
            profile.put("designation", rs.getString("designation"));
            Date joiningDate = rs.getDate("joining_date");
            profile.put("joiningDate", joiningDate != null ? joiningDate.toLocalDate().toString() : null);
            profile.put("employmentStatus", rs.getString("employment_status"));
            return profile;
        }, email);

    }

    public int updateEmployeePhoneByEmail(String email, String phone) {
        String sql = """
            UPDATE employees e
            JOIN users u ON u.id = e.user_id
            SET e.phone = ?
            WHERE u.email = ?
              AND u.active_yn = true
              AND e.active_yn = true
            """;
        return jdbcTemplate.update(sql, phone, email);
    }
    public Long findActiveUserIdByEmail(String email) {
        String sql = "SELECT id FROM users WHERE LOWER(email) = ? AND active_yn = TRUE";
        List<Long> ids = jdbcTemplate.query(sql, (rs, rowNum) -> rs.getLong("id"), email);
        return ids.isEmpty() ? null : ids.get(0);
    }
}