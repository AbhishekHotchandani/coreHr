package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.DTO.ExpenseClaimCreateDTO;
import com.example.coreHrBackend.Exceptions.InvalidRequestException;
import com.example.coreHrBackend.Exceptions.ResourceNotFoundException;
import com.example.coreHrBackend.Repository.AuditLogRepository;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Repository.ExpenseClaimRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExpenseClaimService {

    private final ExpenseClaimRepository expenseClaimRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    public List<Map<String, Object>> getMyExpenses(long userId) {
        long employeeId = getEmployeeId(userId);
        return expenseClaimRepository.findByEmployeeId(employeeId);
    }

    @Transactional
    public Map<String, Object> submitExpense(long userId, ExpenseClaimCreateDTO dto) {
        validate(dto);
        long employeeId = getEmployeeId(userId);

        String category = dto.getCategory().trim();
        String description = dto.getDescription() != null ? dto.getDescription().trim() : null;
        String receiptUrl = (dto.getReceiptUrl() != null && !dto.getReceiptUrl().isBlank())
                ? dto.getReceiptUrl().trim()
                : null;

        long claimId = expenseClaimRepository.insert(
                employeeId,
                category,
                description,
                dto.getAmount(),
                dto.getExpenseDate(),
                receiptUrl
        );

        Map<String, Object> auditDetails = new LinkedHashMap<>();
        auditDetails.put("expenseClaimId", claimId);
        auditDetails.put("category", category);
        auditDetails.put("amount", dto.getAmount());
        auditDetails.put("expenseDate", dto.getExpenseDate().toString());

        auditLogRepository.record(userId, "EXPENSE_SUBMIT", "EMPLOYEE", employeeId, toJson(auditDetails));
        log.info("Expense claim submitted id={} employeeId={} amount={}", claimId, employeeId, dto.getAmount());

        return expenseClaimRepository.findByIdAndEmployeeId(claimId, employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense claim not found after creation"));
    }

    private long getEmployeeId(long userId) {
        return employeeRepository.findEmployeeIdByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found"));
    }

    private void validate(ExpenseClaimCreateDTO dto) {
        if (dto == null) {
            throw new InvalidRequestException("Expense claim payload is required");
        }
        if (dto.getCategory() == null || dto.getCategory().isBlank()) {
            throw new InvalidRequestException("category is required");
        }
        if (dto.getAmount() == null || dto.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidRequestException("amount must be greater than 0");
        }
        if (dto.getAmount().compareTo(new BigDecimal("0.01")) < 0
                || dto.getAmount().stripTrailingZeros().scale() > 2
                || dto.getAmount().compareTo(new BigDecimal("9999999999.99")) > 0) {
            throw new InvalidRequestException("amount must be between 0.01 and 9999999999.99, with at most 2 decimals");
        }
        if (dto.getCategory().trim().length() > 50
                || (dto.getReceiptUrl() != null && dto.getReceiptUrl().trim().length() > 500)) {
            throw new InvalidRequestException("category or receiptUrl is too long");
        }
        if (dto.getExpenseDate() == null) {
            throw new InvalidRequestException("expenseDate is required");
        }
        if (dto.getExpenseDate().isAfter(LocalDate.now())) {
            throw new InvalidRequestException("expenseDate cannot be in the future");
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
