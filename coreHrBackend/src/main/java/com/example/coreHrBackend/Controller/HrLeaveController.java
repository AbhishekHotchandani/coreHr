package com.example.coreHrBackend.Controller;

import com.example.coreHrBackend.Service.AuthService;
import com.example.coreHrBackend.Service.ManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import com.example.coreHrBackend.DTO.ApprovalActionDTO;

@RestController
@RequestMapping("/api/hr/leave-requests")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('HR', 'ADMIN')")
public class HrLeaveController {

    private final AuthService authService;
    private final ManagerService managerService;

    @GetMapping("/pending")
    public ResponseEntity<List<Map<String, Object>>> getPendingLeaves(
            @AuthenticationPrincipal UserDetails userDetails) {

        long actorUserId =
                authService.getCurrentUserId(userDetails);

        return ResponseEntity.ok(
                managerService.getHrPendingLeaveRequests(actorUserId)
        );
    }
    @PatchMapping("/{id}/decision")
    public ResponseEntity<Map<String, Object>> decideLeaveRequest(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long leaveRequestId,
            @RequestBody ApprovalActionDTO dto) {

        long actorUserId =
                authService.getCurrentUserId(userDetails);

        return ResponseEntity.ok(
                managerService.decideHrLeaveRequest(
                        actorUserId,
                        leaveRequestId,
                        dto
                )
        );
    }
}