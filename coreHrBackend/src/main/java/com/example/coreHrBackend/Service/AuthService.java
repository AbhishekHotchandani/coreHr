package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Repository.LeaveBalanceRepository;
import java.time.LocalDate;
import com.example.coreHrBackend.DTO.SignupRequestDTO;
import com.example.coreHrBackend.Exceptions.InvalidRequestException;
import com.example.coreHrBackend.Exceptions.ResourceNotFoundException;
import com.example.coreHrBackend.Exceptions.UnAuthorisedException;
import com.example.coreHrBackend.Exceptions.UserAlreadyExistException;
import com.example.coreHrBackend.Repository.AuthRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AuthService {

    public static final int MIN_PASSWORD_LENGTH = 8;
    private static final String DEFAULT_ROLE = "EMPLOYEE";
    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmployeeRepository employeeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;

    public long getCurrentUserId(UserDetails userDetails) {
        if (userDetails == null || isBlank(userDetails.getUsername())) {
            throw new UnAuthorisedException("Authenticated user not found");
        }
        return getUserIdByEmail(userDetails.getUsername());
    }

    public long getUserIdByEmail(String email) {
        if (isBlank(email)) {
            throw new InvalidRequestException("Email is required");
        }
        String normalizedEmail = email.trim().toLowerCase();
        Long userId = authRepository.findActiveUserIdByEmail(normalizedEmail);
        if (userId == null) {
            throw new UnAuthorisedException("Active user not found for email: " + normalizedEmail);
        }
        return userId;
    }

    @Transactional
    public void signup(SignupRequestDTO request) {
        if (request == null) {
            throw new InvalidRequestException("Request body is required");
        }
        if (isBlank(request.getName())) {
            throw new InvalidRequestException("Name is required");
        }
        if (isBlank(request.getEmail())) {
            throw new InvalidRequestException("Email is required");
        }
        if (isBlank(request.getPassword())) {
            throw new InvalidRequestException("Password is required");
        }
        if (request.getPassword().length() < MIN_PASSWORD_LENGTH) {
            throw new InvalidRequestException("Password must be at least " + MIN_PASSWORD_LENGTH + " characters");
        }
        if (isBlank(request.getDeptName())) {
            throw new InvalidRequestException("Department name is required");
        }

        String email = request.getEmail().trim().toLowerCase();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new InvalidRequestException("Invalid email format");
        }
        String deptName = request.getDeptName().trim();

        if (email.length() > 150 || deptName.length() > 100 || request.getName().trim().length() > 150
                || (request.getContact() != null && request.getContact().trim().length() > 20)
                || (request.getDesignation() != null && request.getDesignation().trim().length() > 100)) {
            throw new InvalidRequestException("One or more fields are too long");
        }

        if (authRepository.existsByEmail(email)) {
            throw new UserAlreadyExistException();
        }

        Long roleId = authRepository.findRoleIdByName(DEFAULT_ROLE);
        if (roleId == null) {
            throw new IllegalStateException("Default role '" + DEFAULT_ROLE + "' not found in roles table");
        }

        Long departmentId = authRepository.findDepartmentIdByName(deptName);
        if (departmentId == null) {
            departmentId = authRepository.createDepartment(deptName);
        }

        String passwordHash = passwordEncoder.encode(request.getPassword());
        Long userId;
        try {
            userId = authRepository.createUser(email, passwordHash);
        } catch (DuplicateKeyException e) {
            // Two requests passed the exists check at the same time; the UNIQUE constraint caught it.
            throw new UserAlreadyExistException();
        }
        authRepository.assignRole(userId, roleId);

        String employeeCode = String.format("EMP-%04d", userId);

        for (int i = 1; employeeRepository.existsByEmployeeCode(employeeCode); i++) {
            employeeCode = String.format("EMP-%04d-%d", userId, i);
        }

        authRepository.createEmployee(
                userId,
                employeeCode,
                request.getName().trim(),
                request.getContact() != null ? request.getContact().trim() : null,
                request.getDob(),
                departmentId,
                request.getDesignation() != null ? request.getDesignation().trim() : null,
                request.getJoiningDate()
        );

        long employeeId = employeeRepository.findEmployeeIdByUserId(userId)
                .orElseThrow(() -> new IllegalStateException("Employee not created"));
        employeeRepository.seedChecklistFromTemplates(employeeId, "ONBOARDING", null);
        leaveBalanceRepository.initializeDefaultBalances(employeeId, LocalDate.now().getYear());
    }

    public Map<String, Object> getCurrentUserProfile(String email, List<String> roles) {
        String normalizedEmail = email.trim().toLowerCase();
        Map<String, Object> profile = authRepository.findProfileByEmail(normalizedEmail);
        if (profile == null) {
            profile = new LinkedHashMap<>();
            profile.put("email", normalizedEmail);
        }
        profile.put("roles", roles);
        return profile;
    }

    public Map<String, Object> getEmployeeDashboard(String email, List<String> roles) {
        Map<String, Object> profile = getCurrentUserProfile(email, roles);

        String deptName = (String) profile.get("deptName");
        Map<String, Object> department = null;
        if (deptName != null && !deptName.isBlank()) {
            department = new LinkedHashMap<>();
            department.put("department_name", deptName);
        }

        Map<String, Object> employee = new LinkedHashMap<>();
        employee.put("id", profile.get("employeeId"));
        employee.put("user_id", profile.get("userId"));
        employee.put("employee_code", profile.get("employeeCode"));
        employee.put("full_name", profile.get("name"));
        employee.put("email", profile.get("email"));
        employee.put("phone", profile.get("contact"));
        employee.put("dob", profile.get("dob"));
        employee.put("designation", profile.get("designation"));
        employee.put("joined_on", profile.get("joiningDate"));
        employee.put("employment_status", profile.get("employmentStatus"));
        employee.put("department", department);
        employee.put("manager", null);
        employee.put("location", null);
        employee.put("emergency_contact_name", null);
        employee.put("emergency_contact_phone", null);
        employee.put("roles", roles);

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("employee", employee);
        dashboard.put("leaveBalances", List.of());
        dashboard.put("leaveRequests", List.of());
        dashboard.put("expenseClaims", List.of());
        dashboard.put("payslips", List.of());
        dashboard.put("checklist", List.of());
        dashboard.put("offboardingChecklist", List.of());
        dashboard.put("teamOverlapNotices", List.of());
        dashboard.put("resignations", List.of());
        return dashboard;
    }

    @Transactional
    public Map<String, Object> updateEmployeeContact(String email, String phone) {
        if (isBlank(phone)) {
            throw new InvalidRequestException("Phone number is required");
        }
        String normalizedEmail = email.trim().toLowerCase();
        String trimmedPhone = phone.trim();

        int updated = authRepository.updateEmployeePhoneByEmail(normalizedEmail, trimmedPhone);
        if (updated == 0) {
            throw new ResourceNotFoundException("Employee record not found for current user");
        }

        Map<String, Object> contact = new LinkedHashMap<>();
        contact.put("phone", trimmedPhone);
        contact.put("location", null);
        contact.put("emergency_contact_name", null);
        contact.put("emergency_contact_phone", null);
        return contact;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}