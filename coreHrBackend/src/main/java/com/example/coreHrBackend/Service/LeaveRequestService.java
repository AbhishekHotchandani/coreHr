package com.example.coreHrBackend.Service;

import org.springframework.transaction.annotation.Isolation;
import com.example.coreHrBackend.DTO.LeaveRequestCreateDTO;
import com.example.coreHrBackend.Exceptions.InvalidRequestException;
import com.example.coreHrBackend.Exceptions.ResourceNotFoundException;
import com.example.coreHrBackend.Repository.AuditLogRepository;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Repository.LeaveBalanceRepository;
import com.example.coreHrBackend.Repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    public List<Map<String, Object>> getMyLeaveBalances(long userId, Integer year) {
        long employeeId = getEmployeeId(userId);
        int targetYear = year != null ? year : LocalDate.now().getYear();
        return leaveBalanceRepository.findByEmployeeAndYear(employeeId, targetYear);
    }

    public List<Map<String, Object>> getMyLeaveRequests(long userId) {
        long employeeId = getEmployeeId(userId);
        return leaveRequestRepository.findByEmployeeId(employeeId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Map<String, Object> applyLeave(long userId, LeaveRequestCreateDTO dto) {
        validate(dto);
        long employeeId = getEmployeeId(userId);

        int teamConflictCount = leaveRequestRepository.countTeamConflicts(
                employeeId,
                dto.getStartDate(),
                dto.getEndDate()
        );

        leaveRequestRepository.findLeaveTypeById(dto.getLeaveTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Leave type not found: " + dto.getLeaveTypeId()));

        if (dto.getStartDate().getYear() != dto.getEndDate().getYear()) {
            throw new InvalidRequestException("Leave request must be within a single calendar year");
        }

        employeeRepository.lockEmployee(employeeId);

        if (leaveRequestRepository.hasOverlappingRequest(employeeId, dto.getStartDate(), dto.getEndDate())) {
            throw new InvalidRequestException("You already have a pending or approved leave overlapping these dates");
        }

        BigDecimal totalDays = BigDecimal.valueOf(
                ChronoUnit.DAYS.between(dto.getStartDate(), dto.getEndDate()) + 1
        );
        int year = dto.getStartDate().getYear();

        int currentYear = LocalDate.now().getYear();
        if (year == currentYear || year == currentYear + 1) {
            leaveBalanceRepository.initializeDefaultBalances(employeeId, year);
        }

        BigDecimal remaining = leaveBalanceRepository.findRemainingBalance(employeeId, dto.getLeaveTypeId(), year)
                .orElseThrow(() -> new InvalidRequestException("Leave balance not initialized for year " + year));
        if (remaining.compareTo(totalDays) < 0) {
            throw new InvalidRequestException("Insufficient leave balance. Remaining days: " + remaining);
        }

        // Atomically reserve days so two simultaneous requests cannot overdraw the same balance.
        if (leaveBalanceRepository.incrementUsed(employeeId, dto.getLeaveTypeId(), year, totalDays) == 0) {
            throw new InvalidRequestException("Insufficient leave balance for requested dates");
        }

        String reason = dto.getReason() != null ? dto.getReason().trim() : null;
        long leaveRequestId = leaveRequestRepository.insert(
                employeeId,
                dto.getLeaveTypeId(),
                dto.getStartDate(),
                dto.getEndDate(),
                totalDays,
                reason
        );

        Map<String, Object> auditDetails = new LinkedHashMap<>();
        auditDetails.put("leaveRequestId", leaveRequestId);
        auditDetails.put("leaveTypeId", dto.getLeaveTypeId());
        auditDetails.put("startDate", dto.getStartDate().toString());
        auditDetails.put("endDate", dto.getEndDate().toString());
        auditDetails.put("totalDays", totalDays);
        auditDetails.put("teamConflictCount", teamConflictCount);

        auditLogRepository.record(userId, "LEAVE_APPLY", "EMPLOYEE", employeeId, toJson(auditDetails));
        log.info("Leave request applied id={} employeeId={} days={}", leaveRequestId, employeeId, totalDays);

        Map<String, Object> response = new LinkedHashMap<>(
                leaveRequestRepository
                        .findByIdAndEmployeeId(leaveRequestId, employeeId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Leave request not found after creation"
                                ))
        );

        response.put("teamConflict", teamConflictCount > 0);
        response.put("teamConflictCount", teamConflictCount);

        return response;
    }

    private long getEmployeeId(long userId) {
        return employeeRepository.findEmployeeIdByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found"));
    }

    private void validate(LeaveRequestCreateDTO dto) {
        if (dto == null) {
            throw new InvalidRequestException("Leave request payload is required");
        }
        if (dto.getLeaveTypeId() == null || dto.getLeaveTypeId() <= 0) {
            throw new InvalidRequestException("Valid leaveTypeId is required");
        }
        if (dto.getStartDate() == null || dto.getEndDate() == null) {
            throw new InvalidRequestException("startDate and endDate are required");
        }
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new InvalidRequestException("endDate cannot be before startDate");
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
