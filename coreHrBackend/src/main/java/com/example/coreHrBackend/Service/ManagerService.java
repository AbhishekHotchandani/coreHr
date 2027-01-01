package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.DTO.ApprovalActionDTO;
import com.example.coreHrBackend.Exceptions.InvalidRequestException;
import com.example.coreHrBackend.Exceptions.ResourceNotFoundException;
import com.example.coreHrBackend.Exceptions.UnAuthorisedException;
import com.example.coreHrBackend.Repository.AuditLogRepository;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Repository.LeaveBalanceRepository;
import com.example.coreHrBackend.Repository.ManagerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class ManagerService {

    private static final Set<String> ALLOWED_DECISIONS =
            Set.of("APPROVED", "REJECTED");

    private final EmployeeDashboardService employeeDashboardService;
    private final EmployeeRepository employeeRepository;
    private final ManagerRepository managerRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    // ==========================================
    // HR PENDING LEAVE REQUESTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getHrPendingLeaveRequests(
            long actorUserId) {

        if (!employeeRepository.hasAnyRole(
                actorUserId, "HR", "ADMIN")) {

            throw new UnAuthorisedException(
                    "Only HR or Admin can access leave approvals"
            );
        }

        long hrEmployeeId = employeeRepository
                .findEmployeeIdByUserId(actorUserId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "HR employee record not found"
                ));

        return managerRepository
                .findHrPendingLeaveRequests(hrEmployeeId);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getHrPendingLeaves(
            long actorUserId) {

        return getHrPendingLeaveRequests(actorUserId);
    }

    // ==========================================
    // MANAGER DASHBOARD
    // ==========================================

    public Map<String, Object> getManagerDashboard(
            String email,
            List<String> roles,
            long userId,
            String scope,
            Integer year) {

        Map<String, Object> dashboard = new LinkedHashMap<>(
                employeeDashboardService.getDashboard(
                        email, roles, year
                )
        );

        long managerEmployeeId =
                getManagerEmployeeId(userId);

        List<Map<String, Object>> directReports =
                managerRepository.findDirectReports(managerEmployeeId);

        List<Map<String, Object>> subtree =
                managerRepository.findSubtree(managerEmployeeId);

        boolean useSubtree = "subtree".equalsIgnoreCase(scope);

        List<Long> scopedIds =
                extractIds(useSubtree ? subtree : directReports);

        List<Map<String, Object>> pendingLeaveApprovals =
                managerRepository.findTeamLeaveRequests(
                        scopedIds, "PENDING"
                );

        List<Map<String, Object>> pendingExpenseApprovals =
                managerRepository.findTeamExpenseClaims(
                        scopedIds, "PENDING"
                );

        List<Map<String, Object>> teamExpenses =
                managerRepository.findTeamExpenseClaims(
                        scopedIds, null
                );

        LocalDate today = LocalDate.now();

        List<Map<String, Object>> teamCalendar =
                managerRepository.findTeamCalendar(
                        scopedIds,
                        today,
                        today.plusDays(30)
                );

        List<Map<String, Object>> teamActivity =
                managerRepository.findTeamActivity(scopedIds, 20);

        dashboard.put("scope", useSubtree ? "SUBTREE" : "DIRECT");
        dashboard.put("directCount", directReports.size());
        dashboard.put("subtreeCount", subtree.size());

        dashboard.put(
                "pendingCount",
                pendingLeaveApprovals.size()
                        + pendingExpenseApprovals.size()
        );

        dashboard.put("teamExpenses", teamExpenses);
        dashboard.put("teamCalendar", teamCalendar);
        dashboard.put("teamActivity", teamActivity);
        dashboard.put("teamMembers", directReports);
        dashboard.put("teamLeaveApprovals", pendingLeaveApprovals);
        dashboard.put("teamExpenseApprovals", pendingExpenseApprovals);

        log.info(
                "Loaded manager dashboard for managerEmployeeId={} scope={} direct={} subtree={}",
                managerEmployeeId,
                useSubtree ? "SUBTREE" : "DIRECT",
                directReports.size(),
                subtree.size()
        );

        return dashboard;
    }

    // ==========================================
    // MANAGER PENDING APPROVALS
    // ==========================================

    public Map<String, Object> getPendingApprovals(
            long userId,
            String scope) {

        List<Long> scopedIds =
                getScopedEmployeeIds(userId, scope);

        List<Map<String, Object>> leaveRequests =
                managerRepository.findTeamLeaveRequests(
                        scopedIds, "PENDING"
                );

        List<Map<String, Object>> expenseClaims =
                managerRepository.findTeamExpenseClaims(
                        scopedIds, "PENDING"
                );

        Map<String, Object> result = new LinkedHashMap<>();

        result.put(
                "scope",
                "subtree".equalsIgnoreCase(scope)
                        ? "SUBTREE"
                        : "DIRECT"
        );

        result.put(
                "pendingCount",
                leaveRequests.size() + expenseClaims.size()
        );

        result.put("leaveRequests", leaveRequests);
        result.put("expenseClaims", expenseClaims);

        return result;
    }

    // ==========================================
    // TEAM CALENDAR
    // ==========================================

    public List<Map<String, Object>> getTeamCalendar(
            long userId,
            String scope,
            LocalDate fromDate,
            LocalDate toDate) {

        LocalDate from = fromDate != null
                ? fromDate
                : LocalDate.now();

        LocalDate to = toDate != null
                ? toDate
                : from.plusDays(30);

        if (to.isBefore(from)) {

            throw new InvalidRequestException(
                    "to date cannot be before from date"
            );
        }

        List<Long> scopedIds =
                getScopedEmployeeIds(userId, scope);

        return managerRepository.findTeamCalendar(
                scopedIds, from, to
        );
    }

    // ==========================================
    // TEAM EXPENSES
    // ==========================================

    public List<Map<String, Object>> getTeamExpenses(
            long userId,
            String scope,
            String status) {

        List<Long> scopedIds =
                getScopedEmployeeIds(userId, scope);

        return managerRepository.findTeamExpenseClaims(
                scopedIds, status
        );
    }

    // ==========================================
    // ORGANIZATIONAL HIERARCHY
    // ==========================================

    public Map<String, Object> getOrgHierarchy(long userId) {

        long managerEmployeeId =
                getManagerEmployeeId(userId);

        List<Map<String, Object>> directReports =
                managerRepository.findDirectReports(managerEmployeeId);

        List<Map<String, Object>> subtree =
                managerRepository.findSubtree(managerEmployeeId);

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("managerEmployeeId", managerEmployeeId);
        result.put("directCount", directReports.size());
        result.put("subtreeCount", subtree.size());
        result.put("directReports", directReports);

        result.put(
                "orgTree",
                buildOrgTree(managerEmployeeId, subtree)
        );

        return result;
    }

    // ==========================================
    // TEAM ACTIVITY
    // ==========================================

    public List<Map<String, Object>> getTeamActivity(
            long userId,
            String scope,
            int limit) {

        List<Long> scopedIds =
                getScopedEmployeeIds(userId, scope);

        return managerRepository.findTeamActivity(
                scopedIds, limit
        );
    }

    // ==========================================
    // MANAGER LEAVE APPROVAL
    // ==========================================

    @Transactional
    public Map<String, Object> decideLeaveRequest(
            long actorUserId,
            long leaveRequestId,
            ApprovalActionDTO dto) {

        String action = validateDecision(dto);
        String remarks = cleanRemarks(dto.getRemarks());

        Map<String, Object> request =
                managerRepository
                        .findLeaveRequestForDecision(leaveRequestId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Leave request not found: " + leaveRequestId
                        ));

        long targetEmployeeId =
                ((Number) request.get("employeeId")).longValue();

        if (!employeeRepository.hasAnyRole(
                actorUserId, "MANAGER")

                || employeeRepository.isUserOwnerOfEmployee(
                actorUserId, targetEmployeeId)

                || !employeeRepository.isManagerOfEmployee(
                actorUserId, targetEmployeeId)) {

            throw new UnAuthorisedException(
                    "Only the employee's direct manager can review this request"
            );
        }

        String newStatus = "APPROVED".equals(action)
                ? "MANAGER_APPROVED"
                : "REJECTED";

        if (managerRepository.updateLeaveRequestStatusIfPending(
                leaveRequestId, newStatus) == 0) {

            throw new InvalidRequestException(
                    "Leave request is already processed"
            );
        }

        // Refund reserved leave balance on rejection

        if ("REJECTED".equals(action)) {

            LocalDate startDate =
                    (LocalDate) request.get("startDate");

            long leaveTypeId =
                    ((Number) request.get("leaveTypeId")).longValue();

            BigDecimal totalDays =
                    (BigDecimal) request.get("totalDays");

            leaveBalanceRepository.restoreUsed(
                    targetEmployeeId,
                    leaveTypeId,
                    startDate.getYear(),
                    totalDays
            );
        }

        managerRepository.insertLeaveApproval(
                leaveRequestId,
                getManagerEmployeeId(actorUserId),
                newStatus,
                remarks
        );

        Map<String, Object> details = new LinkedHashMap<>();

        details.put("leaveRequestId", leaveRequestId);
        details.put("action", newStatus);
        details.put("approvalStage", "MANAGER");
        details.put("remarks", remarks);

        auditLogRepository.record(
                actorUserId,
                "LEAVE_" + newStatus,
                "EMPLOYEE",
                targetEmployeeId,
                toJson(details)
        );

        log.info(
                "Leave request {} {} by actorUserId={}",
                leaveRequestId,
                newStatus,
                actorUserId
        );

        return Map.of(
                "message",
                "MANAGER_APPROVED".equals(newStatus)
                        ? "Leave forwarded to HR for final approval"
                        : "Leave request rejected",
                "leaveRequestId", leaveRequestId,
                "status", newStatus
        );
    }

    // ==========================================
    // HR LEAVE APPROVAL
    // ==========================================

    @Transactional
    public Map<String, Object> decideHrLeaveRequest(
            long actorUserId,
            long leaveRequestId,
            ApprovalActionDTO dto) {

        // Verify HR or ADMIN role

        if (!employeeRepository.hasAnyRole(
                actorUserId, "HR", "ADMIN")) {

            throw new UnAuthorisedException(
                    "Only HR or Admin can process leave requests"
            );
        }

        long hrEmployeeId =
                employeeRepository
                        .findEmployeeIdByUserId(actorUserId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "HR employee record not found"
                        ));

        String action = validateDecision(dto);
        String remarks = cleanRemarks(dto.getRemarks());

        Map<String, Object> request =
                managerRepository
                        .findLeaveRequestForDecision(leaveRequestId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Leave request not found"
                        ));

        long targetEmployeeId =
                ((Number) request.get("employeeId")).longValue();

        String currentStatus =
                String.valueOf(request.get("status"));

        // Prevent self approval

        if (targetEmployeeId == hrEmployeeId) {

            throw new UnAuthorisedException(
                    "You cannot approve or reject your own leave request"
            );
        }

        // Prevent duplicate or stale approvals

        if (!currentStatus.equals(dto.getExpectedStatus())) {

            throw new InvalidRequestException(
                    "Request status has changed. Please refresh."
            );
        }

        // Validate current approval stage

        if (!Set.of("PENDING", "MANAGER_APPROVED")
                .contains(currentStatus)) {

            throw new InvalidRequestException(
                    "Leave request already processed"
            );
        }

        // Require rejection reason

        if ("REJECTED".equals(action) && remarks == null) {

            throw new InvalidRequestException(
                    "Rejection remarks are required"
            );
        }

        // Determine approval stage

        String approvalStage =
                "PENDING".equals(currentStatus)
                        ? "MANAGER"
                        : "HR";

        // Determine next status

        String newStatus;

        if ("REJECTED".equals(action)) {

            newStatus = "REJECTED";

        } else if ("PENDING".equals(currentStatus)) {

            newStatus = "MANAGER_APPROVED";

        } else {

            newStatus = "HR_APPROVED";
        }

        // Atomic update with authorization checks

        int updated = managerRepository.updateHrLeaveStatus(
                leaveRequestId,
                hrEmployeeId,
                currentStatus,
                newStatus
        );

        if (updated == 0) {

            throw new InvalidRequestException(
                    "Request already processed or not eligible for approval"
            );
        }

        // Restore reserved leave balance on rejection

        if ("REJECTED".equals(newStatus)) {

            LocalDate startDate =
                    (LocalDate) request.get("startDate");

            long leaveTypeId =
                    ((Number) request.get("leaveTypeId")).longValue();

            BigDecimal totalDays =
                    (BigDecimal) request.get("totalDays");

            int restored = leaveBalanceRepository.restoreUsed(
                    targetEmployeeId,
                    leaveTypeId,
                    startDate.getYear(),
                    totalDays
            );

            if (restored != 1) {

                throw new IllegalStateException(
                        "Failed to restore leave balance"
                );
            }
        }

        // Insert approval history

        managerRepository.insertLeaveApproval(
                leaveRequestId,
                hrEmployeeId,
                newStatus,
                remarks
        );

        // Record audit trail

        Map<String, Object> details = new LinkedHashMap<>();

        details.put("leaveRequestId", leaveRequestId);
        details.put("previousStatus", currentStatus);
        details.put("newStatus", newStatus);
        details.put("action", newStatus);
        details.put("approvalStage", approvalStage);
        details.put("remarks", remarks);

        auditLogRepository.record(
                actorUserId,
                "LEAVE_" + newStatus,
                "EMPLOYEE",
                targetEmployeeId,
                toJson(details)
        );

        log.info(
                "HR leave decision: requestId={} previousStatus={} newStatus={} actorUserId={}",
                leaveRequestId,
                currentStatus,
                newStatus,
                actorUserId
        );

        String message;

        if ("REJECTED".equals(newStatus)) {

            message = "Leave request rejected successfully";

        } else if ("MANAGER_APPROVED".equals(newStatus)) {

            message = "Manager-level approval completed";

        } else {

            message = "Leave finally approved by HR";
        }

        return Map.of(
                "id", leaveRequestId,
                "leaveRequestId", leaveRequestId,
                "status", newStatus,
                "message", message
        );
    }

    // ==========================================
    // EXPENSE CLAIM APPROVAL
    // ==========================================

    @Transactional
    public Map<String, Object> decideExpenseClaim(
            long actorUserId,
            long expenseId,
            ApprovalActionDTO dto) {

        String action = validateDecision(dto);
        String remarks = cleanRemarks(dto.getRemarks());

        Map<String, Object> claim =
                managerRepository
                        .findExpenseClaimForDecision(expenseId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Expense claim not found: " + expenseId
                        ));

        long targetEmployeeId =
                ((Number) claim.get("employeeId")).longValue();

        authorizeDecision(actorUserId, targetEmployeeId);

        if (managerRepository.updateExpenseClaimStatusIfPending(
                expenseId, action) == 0) {

            throw new InvalidRequestException(
                    "Expense claim is already processed"
            );
        }

        managerRepository.insertExpenseApproval(
                expenseId,
                getManagerEmployeeId(actorUserId),
                action,
                remarks
        );

        Map<String, Object> details = new LinkedHashMap<>();

        details.put("expenseId", expenseId);
        details.put("action", action);
        details.put("remarks", remarks);

        auditLogRepository.record(
                actorUserId,
                "EXPENSE_" + action,
                "EMPLOYEE",
                targetEmployeeId,
                toJson(details)
        );

        log.info(
                "Expense claim {} {} by actorUserId={}",
                expenseId,
                action,
                actorUserId
        );

        return Map.of(
                "message", "Expense claim " + action.toLowerCase(),
                "expenseId", expenseId,
                "status", action
        );
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

    private long getManagerEmployeeId(long userId) {

        return employeeRepository
                .findEmployeeIdByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Manager employee record not found"
                ));
    }

    private List<Long> getScopedEmployeeIds(
            long userId,
            String scope) {

        long managerEmployeeId =
                getManagerEmployeeId(userId);

        List<Map<String, Object>> reportees =
                "subtree".equalsIgnoreCase(scope)

                        ? managerRepository.findSubtree(
                        managerEmployeeId
                )

                        : managerRepository.findDirectReports(
                        managerEmployeeId
                );

        return extractIds(reportees);
    }

    private List<Long> extractIds(
            List<Map<String, Object>> rows) {

        return rows.stream()
                .map(row -> ((Number) row.get("id")).longValue())
                .toList();
    }

    // ==========================================
    // BUILD ORGANIZATIONAL TREE
    // ==========================================

    private List<Map<String, Object>> buildOrgTree(
            long rootManagerId,
            List<Map<String, Object>> flatSubtree) {

        Map<Long, Map<String, Object>> nodesById =
                new LinkedHashMap<>();

        for (Map<String, Object> row : flatSubtree) {

            Map<String, Object> node =
                    new LinkedHashMap<>(row);

            node.put(
                    "children",
                    new ArrayList<Map<String, Object>>()
            );

            long employeeId =
                    ((Number) row.get("id")).longValue();

            nodesById.put(employeeId, node);
        }

        List<Map<String, Object>> roots =
                new ArrayList<>();

        for (Map<String, Object> node : nodesById.values()) {

            Number managerValue =
                    (Number) node.get("managerId");

            Long parentId = managerValue == null
                    ? null
                    : managerValue.longValue();

            if (parentId != null
                    && parentId.equals(rootManagerId)) {

                roots.add(node);

            } else if (parentId != null
                    && nodesById.containsKey(parentId)) {

                @SuppressWarnings("unchecked")
                List<Map<String, Object>> children =
                        (List<Map<String, Object>>) nodesById
                                .get(parentId)
                                .get("children");

                children.add(node);
            }
        }

        return roots;
    }

    // ==========================================
    // AUTHORIZATION
    // ==========================================

    private void authorizeDecision(
            long actorUserId,
            long targetEmployeeId) {

        if (employeeRepository.isUserOwnerOfEmployee(
                actorUserId, targetEmployeeId)) {

            throw new UnAuthorisedException(
                    "You cannot approve or reject your own request"
            );
        }

        if (employeeRepository.hasAnyRole(
                actorUserId, "HR", "ADMIN")) {

            return;
        }

        long managerEmployeeId =
                getManagerEmployeeId(actorUserId);

        List<Long> subtreeIds =
                extractIds(
                        managerRepository.findSubtree(managerEmployeeId)
                );

        if (!subtreeIds.contains(targetEmployeeId)) {

            throw new UnAuthorisedException(
                    "Not allowed to approve or reject requests for this employee"
            );
        }
    }

    // ==========================================
    // VALIDATE DECISION
    // ==========================================

    private String validateDecision(ApprovalActionDTO dto) {

        if (dto == null
                || dto.getAction() == null
                || dto.getAction().isBlank()) {

            throw new InvalidRequestException(
                    "action is required (APPROVED or REJECTED)"
            );
        }

        String normalized =
                dto.getAction().trim().toUpperCase();

        normalized = switch (normalized) {

            case "APPROVE", "ACCEPT", "ACCEPTED" ->
                    "APPROVED";

            case "REJECT" ->
                    "REJECTED";

            default ->
                    normalized;
        };

        if (!ALLOWED_DECISIONS.contains(normalized)) {

            throw new InvalidRequestException(
                    "Invalid action: " + dto.getAction()
                            + ". Allowed: APPROVED, REJECTED"
            );
        }

        return normalized;
    }

    // ==========================================
    // CLEAN REMARKS
    // ==========================================

    private String cleanRemarks(String remarks) {

        return remarks == null || remarks.isBlank()
                ? null
                : remarks.trim();
    }

    // ==========================================
    // JSON SERIALIZATION
    // ==========================================

    private String toJson(Map<String, Object> payload) {

        try {

            return objectMapper.writeValueAsString(payload);

        } catch (JacksonException e) {

            throw new IllegalStateException(
                    "Failed to serialize audit log details",
                    e
            );
        }
    }
}