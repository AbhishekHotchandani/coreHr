package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.DTO.SignupRequestDTO;
import com.example.coreHrBackend.Repository.AuthRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AuthService {

    private static final String DEFAULT_ROLE = "EMPLOYEE";

    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(AuthRepository authRepository, PasswordEncoder passwordEncoder) {
        this.authRepository = authRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void signup(SignupRequestDTO request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required");
        }
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }
        if (request.getDeptName() == null || request.getDeptName().isBlank()) {
            throw new IllegalArgumentException("Department name is required");
        }

        String email = request.getEmail().trim().toLowerCase();
        String deptName = request.getDeptName().trim();

        if (authRepository.existsByEmail(email)) {
            throw new IllegalStateException("Email already registered");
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
        Long userId = authRepository.createUser(email, passwordHash);
        authRepository.assignRole(userId, roleId);

        String employeeCode = String.format("EMP-%04d", userId);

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
    }

    public Map<String, Object> getCurrentUserProfile(String email, List<String> roles) {
        Map<String, Object> profile = authRepository.findProfileByEmail(email.trim().toLowerCase());
        if (profile == null) {
            profile = new LinkedHashMap<>();
            profile.put("email", email);
        }
        profile.put("roles", roles);
        return profile;
    }
}