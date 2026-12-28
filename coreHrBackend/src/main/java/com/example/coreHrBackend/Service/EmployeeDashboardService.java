package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.DTO.OnboardingChecklistItemDTO;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Repository.ExpenseClaimRepository;
import com.example.coreHrBackend.Repository.LeaveBalanceRepository;
import com.example.coreHrBackend.Repository.LeaveRequestRepository;
import com.example.coreHrBackend.Repository.PayslipRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmployeeDashboardService {

    private final AuthService authService;
    private final EmployeeRepository employeeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final ExpenseClaimRepository expenseClaimRepository;
    private final PayslipRepository payslipRepository;

    public Map<String, Object> getDashboard(String email, List<String> roles, Integer year) {
        Map<String, Object> profile = authService.getCurrentUserProfile(email, roles);
        int targetYear = year != null ? year : LocalDate.now().getYear();

        String deptName = (String) profile.get("deptName");
        Map<String, Object> department = null;
        if (deptName != null && !deptName.isBlank()) {
            department = new LinkedHashMap<>();
            department.put("id", profile.get("departmentId"));
            department.put("department_name", deptName);
        }

        Long managerId = (Long) profile.get("managerId");
        Map<String, Object> manager = null;
        if (managerId != null) {
            manager = new LinkedHashMap<>();
            manager.put("id", managerId);
            manager.put("employee_code", profile.get("managerCode"));
            manager.put("full_name", profile.get("managerName"));
            manager.put("designation", profile.get("managerDesignation"));
            manager.put("email", profile.get("managerEmail"));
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
        employee.put("manager", manager);
        employee.put("location", null);
        employee.put("emergency_contact_name", null);
        employee.put("emergency_contact_phone", null);
        employee.put("roles", roles);

        Long employeeId = (Long) profile.get("employeeId");
        List<Map<String, Object>> leaveBalances = List.of();
        List<Map<String, Object>> leaveRequests = List.of();
        List<Map<String, Object>> expenseClaims = List.of();
        List<Map<String, Object>> payslips = List.of();
        List<OnboardingChecklistItemDTO> onboardingChecklist = List.of();
        List<OnboardingChecklistItemDTO> offboardingChecklist = List.of();
        List<Map<String, Object>> teamOverlapNotices = List.of();
        BigDecimal availableLeave = BigDecimal.ZERO;

        if (employeeId != null) {
            if (targetYear == LocalDate.now().getYear()) {
                leaveBalanceRepository.initializeDefaultBalances(employeeId, targetYear);
            }
            leaveBalances = leaveBalanceRepository.findByEmployeeAndYear(employeeId, targetYear);
            availableLeave = leaveBalances.stream()
                    .map(row -> (BigDecimal) row.get("remaining"))
                    .filter(val -> val != null)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            leaveRequests = leaveRequestRepository.findByEmployeeId(employeeId);
            expenseClaims = expenseClaimRepository.findByEmployeeId(employeeId);
            payslips = payslipRepository.findByEmployeeId(employeeId);
            teamOverlapNotices = leaveRequestRepository.findTeamOverlaps(employeeId, LocalDate.now());

            List<OnboardingChecklistItemDTO> allChecklist = employeeRepository.findChecklistByEmployeeId(employeeId);
            onboardingChecklist = allChecklist.stream()
                    .filter(item -> "ONBOARDING".equalsIgnoreCase(item.getLifecycleType()))
                    .toList();
            offboardingChecklist = allChecklist.stream()
                    .filter(item -> "OFFBOARDING".equalsIgnoreCase(item.getLifecycleType()))
                    .toList();
        }

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("employee", employee);
        dashboard.put("availableLeave", availableLeave);
        dashboard.put("claimsCount", expenseClaims.size());
        dashboard.put("leaveBalances", leaveBalances);
        dashboard.put("leaveRequests", leaveRequests);
        dashboard.put("expenseClaims", expenseClaims);
        dashboard.put("payslips", payslips);
        dashboard.put("checklist", onboardingChecklist);
        dashboard.put("offboardingChecklist", offboardingChecklist);
        dashboard.put("teamOverlapNotices", teamOverlapNotices);
        dashboard.put("resignations", List.of());

        log.info("Loaded employee dashboard for employeeId={} year={}", employeeId, targetYear);
        return dashboard;
    }
}
