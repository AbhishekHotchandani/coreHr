package com.example.coreHrBackend.Service;


import com.example.coreHrBackend.DTO.ChecklistStatusUpdateDTO;
import com.example.coreHrBackend.DTO.EmployeeCreateRequestDTO;
import com.example.coreHrBackend.DTO.EmployeeFullDetailDTO;
import com.example.coreHrBackend.DTO.EmployeeProfileUpdateDTO;
import com.example.coreHrBackend.DTO.EmployeeResponseDTO;
import com.example.coreHrBackend.DTO.OnboardingChecklistItemDTO;
import com.example.coreHrBackend.Exceptions.InvalidRequestException;
import com.example.coreHrBackend.Exceptions.ResourceNotFoundException;
import com.example.coreHrBackend.Exceptions.UnAuthorisedException;
import com.example.coreHrBackend.Repository.AuditLogRepository;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Repository.LeaveBalanceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmployeeService {

    private static final Set<String> ALLOWED_CHECKLIST_STATUSES =
            Set.of("PENDING", "IN_PROGRESS", "COMPLETED", "REVERSED");

    private final EmployeeRepository employeeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    public EmployeeResponseDTO getMyProfile(long userId) {
        return employeeRepository.findProfileByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found"));
    }

    public EmployeeResponseDTO getEmployeeById(long actorUserId, long targetEmployeeId) {
        authorizeEmployeeRead(actorUserId, targetEmployeeId);
        return employeeRepository.findById(targetEmployeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + targetEmployeeId));
    }

    public EmployeeFullDetailDTO getMyFullDetails(long userId, Integer year) {
        EmployeeResponseDTO employee = getMyProfile(userId);
        return buildFullDetail(userId, employee, year);
    }

    public EmployeeFullDetailDTO getEmployeeFullDetails(long actorUserId, long targetEmployeeId, Integer year) {
        authorizeEmployeeRead(actorUserId, targetEmployeeId);
        EmployeeResponseDTO employee = employeeRepository.findById(targetEmployeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + targetEmployeeId));
        return buildFullDetail(actorUserId, employee, year);
    }

    public List<Map<String, Object>> getLeaveBalances(long actorUserId, long targetEmployeeId, Integer year) {
        authorizeEmployeeRead(actorUserId, targetEmployeeId);
        if (!employeeRepository.existsById(targetEmployeeId)) {
            throw new ResourceNotFoundException("Employee not found: " + targetEmployeeId);
        }
        int targetYear = year != null ? year : LocalDate.now().getYear();
        return leaveBalanceRepository.findByEmployeeAndYear(targetEmployeeId, targetYear);
    }

    public List<Map<String, Object>> getEmployeeAuditLogs(long targetEmployeeId, int limit) {
        if (!employeeRepository.existsById(targetEmployeeId)) {
            throw new ResourceNotFoundException("Employee not found: " + targetEmployeeId);
        }
        return auditLogRepository.findByEntity("EMPLOYEE", targetEmployeeId, limit);
    }

    @Transactional
    public EmployeeResponseDTO updateMyProfile(long userId, EmployeeProfileUpdateDTO dto) {
        if (dto == null) {
            throw new InvalidRequestException("Profile update payload is required");
        }

        if (dto.getPhone() != null && dto.getPhone().trim().length() > 20) {
            throw new InvalidRequestException("Phone must be at most 20 characters");
        }

        int updated = employeeRepository.updateSelfServiceProfile(
                userId,
                dto.getPhone() != null ? dto.getPhone().trim() : null,
                dto.getDateOfBirth()
        );
        if (updated == 0) {
            throw new ResourceNotFoundException("Employee profile not found");
        }

        EmployeeResponseDTO profile = getMyProfile(userId);
        auditLogRepository.record(
                userId,
                "SELF_PROFILE_UPDATE",
                "EMPLOYEE",
                profile.getId(),
                toJson(Map.of("updatedFields", List.of("phone", "dateOfBirth")))
        );

        return profile;
    }

    public List<EmployeeResponseDTO> getDirectReports(long managerUserId) {
        long managerEmployeeId = employeeRepository.findEmployeeIdByUserId(managerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Manager employee record not found"));
        return employeeRepository.findDirectReports(managerEmployeeId);
    }

    public List<EmployeeResponseDTO> getAllEmployees(int pageNumber, int pageSize,
                                                     Long departmentId, String status) {
        int safePage = Math.max(pageNumber, 1);
        int safeSize = Math.min(Math.max(pageSize, 1), 100);
        long offset = (long) (safePage - 1) * safeSize;
        return employeeRepository.findAllFiltered(departmentId, status, safeSize, offset);
    }

    @Transactional
    public EmployeeResponseDTO createEmployeeWithOnboarding(long actorUserId, EmployeeCreateRequestDTO dto) {
        validateCreateRequest(dto);

        if (employeeRepository.existsByUserId(dto.getUserId())) {
            throw new InvalidRequestException("Employee record already exists for userId " + dto.getUserId());
        }

        if (dto.getManagerId() != null && !employeeRepository.existsById(dto.getManagerId())) {
            throw new InvalidRequestException("Manager not found: " + dto.getManagerId());
        }

        long employeeId = employeeRepository.insertEmployee(
                dto.getUserId(),
                dto.getEmployeeCode().trim().toUpperCase(),
                dto.getFullName().trim(),
                dto.getPhone() != null ? dto.getPhone().trim() : null,
                dto.getDateOfBirth(),
                dto.getDepartmentId(),
                dto.getManagerId(),
                dto.getDesignation().trim(),
                dto.getJoiningDate(),
                "ONBOARDING"
        );

        employeeRepository.seedChecklistFromTemplates(employeeId, "ONBOARDING", dto.getManagerId());
        leaveBalanceRepository.initializeDefaultBalances(employeeId, dto.getJoiningDate().getYear());

        Map<String, Object> details = new LinkedHashMap<>();
        details.put("employeeCode", dto.getEmployeeCode().trim().toUpperCase());
        details.put("departmentId", dto.getDepartmentId());
        details.put("managerId", dto.getManagerId());
        details.put("status", "ONBOARDING");

        auditLogRepository.record(
                actorUserId,
                "EMPLOYEE_CREATE_ONBOARDING",
                "EMPLOYEE",
                employeeId,
                toJson(details)
        );

        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new InvalidRequestException("Failed to load created employee"));
    }

    public List<OnboardingChecklistItemDTO> getChecklist(long actorUserId, long targetEmployeeId) {
        authorizeEmployeeRead(actorUserId, targetEmployeeId);
        return employeeRepository.findChecklistByEmployeeId(targetEmployeeId);
    }

    @Transactional
    public OnboardingChecklistItemDTO updateChecklistItem(long actorUserId, long targetEmployeeId,
                                                          long itemId, ChecklistStatusUpdateDTO dto) {
        if (dto == null || dto.getStatus() == null) {
            throw new InvalidRequestException("Checklist status is required");
        }

        String normalizedStatus = dto.getStatus().trim().toUpperCase();
        if (!ALLOWED_CHECKLIST_STATUSES.contains(normalizedStatus)) {
            throw new InvalidRequestException("Invalid checklist status: " + dto.getStatus());
        }

        boolean isHrOrAdmin = employeeRepository.hasAnyRole(actorUserId, "HR", "ADMIN");
        boolean isSelf = employeeRepository.isUserOwnerOfEmployee(actorUserId, targetEmployeeId);

        if (!isHrOrAdmin && !isSelf) {
            throw new UnAuthorisedException("Not allowed to update this checklist");
        }

        OnboardingChecklistItemDTO item = employeeRepository.findChecklistItem(targetEmployeeId, itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Checklist item not found"));

        // Employees can only mark their own onboarding tasks as COMPLETED; HR/ADMIN controls reversals/reopening.
        if (!isHrOrAdmin) {
            boolean isOnboardingItem = "ONBOARDING".equalsIgnoreCase(item.getLifecycleType());
            if (!isOnboardingItem || !"COMPLETED".equals(normalizedStatus)) {
                throw new UnAuthorisedException("Only HR can verify, revert, or change this checklist step");
            }
        }

        int updated = employeeRepository.updateChecklistStatus(targetEmployeeId, itemId, normalizedStatus, dto.getRemarks());
        if (updated == 0) {
            throw new InvalidRequestException("Unable to update checklist item");
        }

        Map<String, Object> details = new LinkedHashMap<>();
        details.put("employeeId", targetEmployeeId);
        details.put("templateId", item.getTemplateId());
        details.put("lifecycleType", item.getLifecycleType());
        details.put("status", normalizedStatus);

        auditLogRepository.record(
                actorUserId,
                "CHECKLIST_STATUS_UPDATE",
                "EMPLOYEE_CHECKLIST",
                itemId,
                toJson(details)
        );

        return employeeRepository.findChecklistItem(targetEmployeeId, itemId)
                .orElseThrow(() -> new InvalidRequestException("Checklist item not found after update"));
    }

    @Transactional
    public EmployeeResponseDTO offboardEmployee(long actorUserId, long targetEmployeeId, String reason) {
        if (!employeeRepository.existsById(targetEmployeeId)) {
            throw new ResourceNotFoundException("Employee not found: " + targetEmployeeId);
        }

        String note = (reason == null || reason.isBlank()) ? "Offboarding initiated" : reason.trim();

        employeeRepository.updateEmploymentStatus(targetEmployeeId, "OFFBOARDED");
        employeeRepository.seedChecklistFromTemplates(targetEmployeeId, "OFFBOARDING", null);
        employeeRepository.reverseOpenOnboardingItems(targetEmployeeId, note);
        employeeRepository.deactivateUser(targetEmployeeId);

        auditLogRepository.record(
                actorUserId,
                "EMPLOYEE_OFFBOARD",
                "EMPLOYEE",
                targetEmployeeId,
                toJson(Map.of("reason", note, "employmentStatus", "OFFBOARDED"))
        );

        return employeeRepository.findById(targetEmployeeId)
                .orElseThrow(() -> new InvalidRequestException("Employee not found after offboarding"));
    }

    private EmployeeFullDetailDTO buildFullDetail(long actorUserId, EmployeeResponseDTO employee, Integer year) {
        int targetYear = year != null ? year : LocalDate.now().getYear();
        long employeeId = employee.getId();

        List<String> roles = employeeRepository.findRolesByUserId(employee.getUserId());
        List<OnboardingChecklistItemDTO> checklist = employeeRepository.findChecklistByEmployeeId(employeeId);
        List<OnboardingChecklistItemDTO> onboardingChecklist = checklist.stream()
                .filter(item -> "ONBOARDING".equalsIgnoreCase(item.getLifecycleType()))
                .toList();
        List<OnboardingChecklistItemDTO> offboardingChecklist = checklist.stream()
                .filter(item -> "OFFBOARDING".equalsIgnoreCase(item.getLifecycleType()))
                .toList();
        List<Map<String, Object>> leaveBalances = leaveBalanceRepository.findByEmployeeAndYear(employeeId, targetYear);
        List<EmployeeResponseDTO> directReports = employeeRepository.findDirectReports(employeeId);
        List<Map<String, Object>> auditLogs = employeeRepository.hasAnyRole(actorUserId, "HR", "ADMIN")
                ? auditLogRepository.findByEntity("EMPLOYEE", employeeId, 50)
                : List.of();

        log.info("Loaded full employee details for employeeId={} year={}", employeeId, targetYear);

        return new EmployeeFullDetailDTO(
                employee,
                roles,
                onboardingChecklist,
                offboardingChecklist,
                leaveBalances,
                directReports,
                auditLogs
        );
    }

    private void authorizeEmployeeRead(long actorUserId, long targetEmployeeId) {
        if (employeeRepository.hasAnyRole(actorUserId, "HR", "ADMIN")) {
            return;
        }
        boolean isSelf = employeeRepository.isUserOwnerOfEmployee(actorUserId, targetEmployeeId);
        boolean isDirectManager = employeeRepository.isManagerOfEmployee(actorUserId, targetEmployeeId);
        if (!isSelf && !isDirectManager) {
            throw new UnAuthorisedException("Not allowed to view this employee's details");
        }
    }

    private void validateCreateRequest(EmployeeCreateRequestDTO dto) {
        if (dto == null || dto.getUserId() <= 0) {
            throw new InvalidRequestException("Valid userId is required");
        }
        if (dto.getEmployeeCode() == null || dto.getEmployeeCode().isBlank()) {
            throw new InvalidRequestException("employeeCode is required");
        }
        if (dto.getFullName() == null || dto.getFullName().isBlank()) {
            throw new InvalidRequestException("fullName is required");
        }
        if (dto.getDesignation() == null || dto.getDesignation().isBlank()) {
            throw new InvalidRequestException("designation is required");
        }
        if (dto.getJoiningDate() == null) {
            throw new InvalidRequestException("joiningDate is required");
        }
    }

    private String toJson(Map<String, Object> payload) {
        try {
            return objectMapper.writeValueAsString(payload);
        } catch (JacksonException e) {
            throw new IllegalStateException("Failed to serialize audit log details", e);
        }
    }
}