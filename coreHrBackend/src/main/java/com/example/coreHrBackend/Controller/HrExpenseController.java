package com.example.coreHrBackend.Controller;

import com.example.coreHrBackend.Exceptions.InvalidRequestException;
import com.example.coreHrBackend.Service.AuthService;
import com.example.coreHrBackend.Service.ExpenseClaimService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hr/expenses")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('HR','ADMIN')")
public class HrExpenseController {

    private final AuthService authService;
    private final ExpenseClaimService expenseClaimService;

    public record PaymentRequest(
            LocalDate paymentDate,
            String paymentReference
    ) {}

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getExpenses(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        long userId = authService.getCurrentUserId(userDetails);

        return ResponseEntity.ok(
                expenseClaimService.getHrExpenses(userId)
        );
    }

    @PatchMapping("/{id}/reimburse")
    public ResponseEntity<Map<String, Object>> reimburse(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("id") long expenseId,
            @RequestBody PaymentRequest request
    ) {

        if (request == null) {

            throw new InvalidRequestException(
                    "Payment details are required"
            );
        }

        long userId = authService.getCurrentUserId(userDetails);

        return ResponseEntity.ok(
                expenseClaimService.recordReimbursement(
                        userId,
                        expenseId,
                        request.paymentDate(),
                        request.paymentReference()
                )
        );
    }
}