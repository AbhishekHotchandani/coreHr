package com.example.coreHrBackend.Controller;

import com.example.coreHrBackend.DTO.ChecklistStatusUpdateDTO;
import com.example.coreHrBackend.DTO.EmployeeCreateRequestDTO;
import com.example.coreHrBackend.DTO.EmployeeFullDetailDTO;
import com.example.coreHrBackend.DTO.EmployeeProfileUpdateDTO;
import com.example.coreHrBackend.DTO.EmployeeResponseDTO;
import com.example.coreHrBackend.DTO.OffboardRequestDTO;
import com.example.coreHrBackend.DTO.OnboardingChecklistItemDTO;
import com.example.coreHrBackend.Service.AuthService;
import com.example.coreHrBackend.Service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;
    private final AuthService authService;

    @GetMapping("/onboarding")
    @PreAuthorize("hasAnyRole('HR','ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getOnboardingQueue(
            @AuthenticationPrincipal UserDetails userDetails) {

        long actorUserId = authService.getCurrentUserId(userDetails);

        return ResponseEntity.ok(
                employeeService.getOnboardingQueue(actorUserId)
        );
    }
    @GetMapping("/offboarding")
    @PreAuthorize("hasAnyRole('HR','ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getOffboardingQueue(
            @AuthenticationPrincipal UserDetails userDetails) {

        long actorUserId = authService.getCurrentUserId(userDetails);

        return ResponseEntity.ok(
                employeeService.getOffboardingQueue(actorUserId)
        );
    }
    @GetMapping("/me")
    public ResponseEntity<EmployeeResponseDTO> getMyProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        long currentUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.getMyProfile(currentUserId));
    }

    @GetMapping("/me/details")
    public ResponseEntity<EmployeeFullDetailDTO> getMyFullDetails(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) Integer year) {
        long currentUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.getMyFullDetails(currentUserId, year));
    }

    @PatchMapping("/me")
    public ResponseEntity<EmployeeResponseDTO> updateMyProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody EmployeeProfileUpdateDTO dto) {
        long currentUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.updateMyProfile(currentUserId, dto));
    }

    @GetMapping("/direct-reports")
    @PreAuthorize("hasAnyRole('MANAGER','HR','ADMIN')")
    public ResponseEntity<List<EmployeeResponseDTO>> getDirectReports(
            @AuthenticationPrincipal UserDetails userDetails) {
        long currentUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.getDirectReports(currentUserId));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('HR','ADMIN')")
    public ResponseEntity<List<EmployeeResponseDTO>> getAllEmployees(
            @RequestParam(defaultValue = "1") int pageNumber,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(employeeService.getAllEmployees(pageNumber, pageSize, departmentId, status));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('HR','ADMIN')")
    public ResponseEntity<EmployeeResponseDTO> createEmployee(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody EmployeeCreateRequestDTO dto) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        EmployeeResponseDTO created = employeeService.createEmployeeWithOnboarding(actorUserId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmployeeResponseDTO> getEmployeeById(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long employeeId) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.getEmployeeById(actorUserId, employeeId));
    }

    @GetMapping("/{id}/details")
    public ResponseEntity<EmployeeFullDetailDTO> getEmployeeFullDetails(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long employeeId,
            @RequestParam(required = false) Integer year) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.getEmployeeFullDetails(actorUserId, employeeId, year));
    }

    @GetMapping("/{id}/leave-balances")
    public ResponseEntity<List<Map<String, Object>>> getLeaveBalances(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long employeeId,
            @RequestParam(required = false) Integer year) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.getLeaveBalances(actorUserId, employeeId, year));
    }

    @GetMapping("/{id}/audit-logs")
    @PreAuthorize("hasAnyRole('HR','ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getEmployeeAuditLogs(
            @PathVariable("id") long employeeId,
            @RequestParam(defaultValue = "50") int limit) {
        return ResponseEntity.ok(employeeService.getEmployeeAuditLogs(employeeId, limit));
    }

    @GetMapping("/{id}/checklist")
    public ResponseEntity<List<OnboardingChecklistItemDTO>> getChecklist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long employeeId) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.getChecklist(actorUserId, employeeId));
    }

    @PatchMapping("/{id}/checklist/{itemId}")
    public ResponseEntity<OnboardingChecklistItemDTO> updateChecklistItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long employeeId,
            @PathVariable("itemId") long itemId,
            @RequestBody ChecklistStatusUpdateDTO dto) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(employeeService.updateChecklistItem(actorUserId, employeeId, itemId, dto));
    }

    @PatchMapping("/{id}/offboard")
    @PreAuthorize("hasAnyRole('HR','ADMIN')")
    public ResponseEntity<EmployeeResponseDTO> offboardEmployee(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long employeeId,
            @RequestBody(required = false) OffboardRequestDTO dto) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        String reason = dto != null ? dto.getReason() : null;
        return ResponseEntity.ok(employeeService.offboardEmployee(actorUserId, employeeId, reason));
    }
}