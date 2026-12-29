package com.example.coreHrBackend.Controller;

import com.example.coreHrBackend.DTO.ContactUpdateDTO;
import com.example.coreHrBackend.DTO.ExpenseClaimCreateDTO;
import com.example.coreHrBackend.DTO.LeaveRequestCreateDTO;
import com.example.coreHrBackend.DTO.OnboardingChecklistItemDTO;
import com.example.coreHrBackend.Exceptions.ResourceNotFoundException;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Service.AuthService;
import com.example.coreHrBackend.Service.EmployeeDashboardService;
import com.example.coreHrBackend.Service.LeaveRequestService;
import com.example.coreHrBackend.Service.PayslipService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ContentDisposition;
import org.springframework.core.io.Resource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employee")
@RequiredArgsConstructor
public class EmployeeDashboardController {

    private final EmployeeDashboardService dashboardService;
    private final AuthService authService;
    private final LeaveRequestService leaveRequestService;
    private final ExpenseClaimService expenseClaimService;
    private final PayslipService payslipService;
    private final EmployeeRepository employeeRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(
            Authentication authentication,
            @RequestParam(required = false) Integer year) {
        List<String> roles = authentication.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .filter(a -> a.startsWith("ROLE_"))
                .map(a -> a.substring(5))
                .toList();
        return ResponseEntity.ok(dashboardService.getDashboard(authentication.getName(), roles, year));
    }

    @PatchMapping("/contact")
    public ResponseEntity<Map<String, Object>> updateContact(
            Authentication authentication,
            @RequestBody ContactUpdateDTO dto) {
        String phone = dto != null ? dto.getPhone() : null;
        return ResponseEntity.ok(authService.updateEmployeeContact(authentication.getName(), phone));
    }

    @GetMapping("/leave-balances")
    public ResponseEntity<List<Map<String, Object>>> getLeaveBalances(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) Integer year) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(leaveRequestService.getMyLeaveBalances(userId, year));
    }

    @GetMapping("/leave-requests")
    public ResponseEntity<List<Map<String, Object>>> getLeaveRequests(
            @AuthenticationPrincipal UserDetails userDetails) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(leaveRequestService.getMyLeaveRequests(userId));
    }

    @PostMapping("/leave-requests")
    public ResponseEntity<Map<String, Object>> applyLeave(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody LeaveRequestCreateDTO dto) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leaveRequestService.applyLeave(userId, dto));
    }

    @GetMapping("/expenses")
    public ResponseEntity<List<Map<String, Object>>> getExpenses(
            @AuthenticationPrincipal UserDetails userDetails) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(expenseClaimService.getMyExpenses(userId));
    }

    @PostMapping(value = "/expenses", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> submitExpense(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam("category") String category,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("amount") BigDecimal amount,
            @RequestParam("expense_date")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate expenseDate,
            @RequestParam(value = "receipt", required = false) MultipartFile receipt) {

        long userId = authService.getCurrentUserId(userDetails);
        ExpenseClaimCreateDTO dto = new ExpenseClaimCreateDTO(
                category, description, amount, expenseDate, null);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(expenseClaimService.submitExpense(userId, dto, receipt));
    }

    // Preserve JSON submission for clients that submit without a receipt.
    @PostMapping(value = "/expenses", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> submitExpenseWithoutReceipt(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody ExpenseClaimCreateDTO dto) {

        long userId = authService.getCurrentUserId(userDetails);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(expenseClaimService.submitExpense(userId, dto, null));
    }

    @GetMapping("/receipts/{fileName}")
    public ResponseEntity<Resource> getReceipt(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("fileName") String fileName) {

        long userId = authService.getCurrentUserId(userDetails);
        Resource receipt = expenseClaimService.getReceipt(userId, fileName);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(fileName).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(receipt);
    }

    @GetMapping("/payslips")
    public ResponseEntity<List<Map<String, Object>>> getPayslips(
            @AuthenticationPrincipal UserDetails userDetails) {
        long userId = authService.getCurrentUserId(userDetails);
        return ResponseEntity.ok(payslipService.getMyPayslips(userId));
    }

    @GetMapping("/checklist")
    public ResponseEntity<List<OnboardingChecklistItemDTO>> getMyChecklist(
            @AuthenticationPrincipal UserDetails userDetails) {
        long userId = authService.getCurrentUserId(userDetails);
        long employeeId = employeeRepository.findEmployeeIdByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found"));
        return ResponseEntity.ok(employeeRepository.findChecklistByEmployeeId(employeeId));
    }
}
