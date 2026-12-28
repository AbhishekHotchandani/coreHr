package com.example.coreHrBackend.Controller;

import com.example.coreHrBackend.DTO.ApprovalActionDTO;
import com.example.coreHrBackend.Service.AuthService;
import com.example.coreHrBackend.Service.ManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager")
@RequiredArgsConstructor
public class ManagerController {

    private final ManagerService managerService;
    private final AuthService authService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(
            Authentication authentication,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "direct") String scope,
            @RequestParam(required = false) Integer year) {
        long userId = authService.getCurrentUserId(userDetails);
        List<String> roles = authentication.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .filter(a -> a.startsWith("ROLE_"))
                .map(a -> a.substring(5))
                .toList();
        return ResponseEntity.ok(
                managerService.getManagerDashboard(authentication.getName(), roles, userId, scope, year)
        );
    }

    @GetMapping("/approvals")
    public ResponseEntity<Map<String, Object>> getPendingApprovals(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "direct") String scope) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(managerService.getPendingApprovals(userId, scope));
    }

    @PatchMapping("/leave-requests/{id}/decision")
    public ResponseEntity<Map<String, Object>> decideLeaveRequest(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long leaveRequestId,
            @RequestBody ApprovalActionDTO dto) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(managerService.decideLeaveRequest(actorUserId, leaveRequestId, dto));
    }

    @PatchMapping("/expenses/{id}/decision")
    public ResponseEntity<Map<String, Object>> decideExpenseClaim(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long expenseId,
            @RequestBody ApprovalActionDTO dto) {
        long actorUserId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(managerService.decideExpenseClaim(actorUserId, expenseId, dto));
    }

    @GetMapping("/team-calendar")
    public ResponseEntity<List<Map<String, Object>>> getTeamCalendar(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "direct") String scope,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(managerService.getTeamCalendar(userId, scope, from, to));
    }

    @GetMapping("/team-expenses")
    public ResponseEntity<List<Map<String, Object>>> getTeamExpenses(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "direct") String scope,
            @RequestParam(required = false) String status) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(managerService.getTeamExpenses(userId, scope, status));
    }

    @GetMapping("/org-hierarchy")
    public ResponseEntity<Map<String, Object>> getOrgHierarchy(
            @AuthenticationPrincipal UserDetails userDetails) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(managerService.getOrgHierarchy(userId));
    }

    @GetMapping("/team-activity")
    public ResponseEntity<List<Map<String, Object>>> getTeamActivity(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "direct") String scope,
            @RequestParam(defaultValue = "30") int limit) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(managerService.getTeamActivity(userId, scope, limit));
    }
}
