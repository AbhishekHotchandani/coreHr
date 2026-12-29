package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.DTO.ExpenseClaimCreateDTO;
import com.example.coreHrBackend.Exceptions.InvalidRequestException;
import com.example.coreHrBackend.Exceptions.ResourceNotFoundException;
import com.example.coreHrBackend.Exceptions.UnAuthorisedException;
import com.example.coreHrBackend.Repository.AuditLogRepository;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import com.example.coreHrBackend.Repository.ExpenseClaimRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExpenseClaimService {

    private static final Path RECEIPT_DIRECTORY =
            Path.of("uploads", "receipts")
                    .toAbsolutePath()
                    .normalize();

    private static final long MAX_RECEIPT_SIZE =
            5L * 1024 * 1024;

    private final ExpenseClaimRepository expenseClaimRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    public List<Map<String, Object>> getMyExpenses(long userId) {

        long employeeId = getEmployeeId(userId);

        return expenseClaimRepository.findByEmployeeId(employeeId);
    }

    @Transactional
    public Map<String, Object> submitExpense(
            long userId,
            ExpenseClaimCreateDTO dto,
            MultipartFile receipt
    ) {

        validate(dto);

        long employeeId = getEmployeeId(userId);

        String category = dto.getCategory().trim();

        String description = dto.getDescription() != null
                ? dto.getDescription().trim()
                : null;

        String receiptUrl = storeReceipt(receipt);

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
        auditDetails.put(
                "expenseDate",
                dto.getExpenseDate().toString()
        );

        auditLogRepository.record(
                userId,
                "EXPENSE_SUBMIT",
                "EMPLOYEE",
                employeeId,
                toJson(auditDetails)
        );

        log.info(
                "Expense claim submitted id={} employeeId={} amount={}",
                claimId,
                employeeId,
                dto.getAmount()
        );

        return expenseClaimRepository
                .findByIdAndEmployeeId(claimId, employeeId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Expense claim not found after creation"
                        )
                );
    }

    private String storeReceipt(MultipartFile receipt) {

        if (receipt == null || receipt.isEmpty()) {
            return null;
        }

        if (receipt.getSize() > MAX_RECEIPT_SIZE) {
            throw new InvalidRequestException(
                    "Receipt cannot exceed 5 MB"
            );
        }

        try {

            byte[] data = receipt.getBytes();

            if (data.length > MAX_RECEIPT_SIZE) {
                throw new InvalidRequestException(
                        "Receipt cannot exceed 5 MB"
                );
            }

            String extension = detectReceiptType(data);

            String fileName = UUID.randomUUID() + extension;

            Files.createDirectories(RECEIPT_DIRECTORY);

            Path filePath = RECEIPT_DIRECTORY.resolve(fileName);

            Files.createFile(filePath);

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {

                        @Override
                        public void afterCompletion(int status) {

                            if (status != STATUS_COMMITTED) {

                                try {
                                    Files.deleteIfExists(filePath);
                                } catch (IOException ex) {
                                    log.warn("Receipt cleanup failed", ex);
                                }
                            }
                        }
                    }
            );

            Files.write(
                    filePath,
                    data,
                    StandardOpenOption.WRITE,
                    StandardOpenOption.TRUNCATE_EXISTING
            );

            return "/api/employee/receipts/" + fileName;

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Unable to store receipt",
                    e
            );
        }
    }

    private String detectReceiptType(byte[] data) {

        if (data.length >= 5
                && data[0] == '%'
                && data[1] == 'P'
                && data[2] == 'D'
                && data[3] == 'F'
                && data[4] == '-') {

            return ".pdf";
        }

        if (data.length >= 8
                && (data[0] & 0xFF) == 0x89
                && data[1] == 'P'
                && data[2] == 'N'
                && data[3] == 'G'
                && data[4] == 13
                && data[5] == 10
                && data[6] == 26
                && data[7] == 10) {

            return ".png";
        }

        if (data.length >= 3
                && (data[0] & 0xFF) == 0xFF
                && (data[1] & 0xFF) == 0xD8
                && (data[2] & 0xFF) == 0xFF) {

            return ".jpg";
        }

        throw new InvalidRequestException(
                "Only PDF, PNG and JPEG receipts are allowed"
        );
    }

    public Resource getReceipt(long userId, String fileName) {

        if (fileName == null || !fileName.matches(
                "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(pdf|png|jpg)"
        )) {

            throw new InvalidRequestException(
                    "Invalid receipt filename"
            );
        }

        String receiptUrl =
                "/api/employee/receipts/" + fileName;

        long employeeId = expenseClaimRepository
                .findReceiptOwner(receiptUrl)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Receipt not found"
                        )
                );

        boolean allowed =
                employeeRepository.isUserOwnerOfEmployee(
                        userId,
                        employeeId
                )
                        || employeeRepository.hasAnyRole(
                        userId,
                        "HR",
                        "ADMIN"
                )
                        || (
                        employeeRepository.hasAnyRole(userId, "MANAGER")
                                && employeeRepository.isManagerOfEmployee(
                                userId,
                                employeeId
                        )
                );

        if (!allowed) {

            throw new UnAuthorisedException(
                    "You cannot access this receipt"
            );
        }

        Path filePath = RECEIPT_DIRECTORY
                .resolve(fileName)
                .normalize();

        if (!Files.isRegularFile(
                filePath,
                LinkOption.NOFOLLOW_LINKS
        )) {

            throw new ResourceNotFoundException(
                    "Receipt file not found"
            );
        }

        return new FileSystemResource(filePath);
    }

    public List<Map<String, Object>> getHrExpenses(long actorUserId) {

        requireHr(actorUserId);

        return expenseClaimRepository.findAllForHr();
    }

    @Transactional
    public Map<String, Object> recordReimbursement(
            long actorUserId,
            long expenseId,
            LocalDate paymentDate,
            String paymentReference
    ) {

        requireHr(actorUserId);

        if (paymentReference == null
                || paymentReference.isBlank()
                || paymentReference.trim().length() > 100) {

            throw new InvalidRequestException(
                    "A payment reference of 1-100 characters is required"
            );
        }

        if (paymentDate == null
                || paymentDate.isAfter(LocalDate.now())) {

            throw new InvalidRequestException(
                    "Payment date must not be in the future"
            );
        }

        Map<String, Object> claim = expenseClaimRepository
                .findById(expenseId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Expense claim not found"
                        )
                );

        long employeeId = (Long) claim.get("employeeId");

        if (employeeRepository.isUserOwnerOfEmployee(
                actorUserId,
                employeeId
        )) {

            throw new UnAuthorisedException(
                    "You cannot reimburse your own claim"
            );
        }

        LocalDate expenseDate = LocalDate.parse(
                (String) claim.get("expenseDate")
        );

        if (paymentDate.isBefore(expenseDate)) {

            throw new InvalidRequestException(
                    "Payment date cannot precede the expense date"
            );
        }

        BigDecimal amount = (BigDecimal) claim.get("amount");

        String reference = paymentReference.trim();

        int updated = expenseClaimRepository
                .markReimbursedIfApproved(expenseId);

        if (updated != 1) {

            throw new InvalidRequestException(
                    "Only unpaid, approved expense claims can be reimbursed"
            );
        }

        expenseClaimRepository.insertPayment(
                expenseId,
                amount,
                paymentDate,
                reference,
                actorUserId
        );

        Map<String, Object> details = new LinkedHashMap<>();

        details.put("expenseClaimId", expenseId);
        details.put("paidAmount", amount);
        details.put("paymentDate", paymentDate.toString());
        details.put("paymentReference", reference);

        auditLogRepository.record(
                actorUserId,
                "EXPENSE_REIMBURSED",
                "EMPLOYEE",
                employeeId,
                toJson(details)
        );

        return expenseClaimRepository
                .findById(expenseId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Expense claim not found after update"
                        )
                );
    }

    private void requireHr(long actorUserId) {

        if (!employeeRepository.hasAnyRole(
                actorUserId,
                "HR",
                "ADMIN"
        )) {

            throw new UnAuthorisedException(
                    "Only HR or Admin can manage reimbursements"
            );
        }
    }

    private long getEmployeeId(long userId) {

        return employeeRepository
                .findEmployeeIdByUserId(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Employee profile not found"
                        )
                );
    }

    private void validate(ExpenseClaimCreateDTO dto) {

        if (dto == null) {

            throw new InvalidRequestException(
                    "Expense claim payload is required"
            );
        }

        if (dto.getCategory() == null
                || dto.getCategory().isBlank()) {

            throw new InvalidRequestException(
                    "Category is required"
            );
        }

        if (dto.getAmount() == null
                || dto.getAmount().compareTo(BigDecimal.ZERO) <= 0) {

            throw new InvalidRequestException(
                    "Amount must be greater than 0"
            );
        }

        if (dto.getAmount().compareTo(new BigDecimal("0.01")) < 0
                || dto.getAmount().stripTrailingZeros().scale() > 2
                || dto.getAmount().compareTo(
                new BigDecimal("9999999999.99")
        ) > 0) {

            throw new InvalidRequestException(
                    "Amount must be between 0.01 and 9999999999.99, with at most 2 decimals"
            );
        }

        if (dto.getCategory().trim().length() > 50) {

            throw new InvalidRequestException(
                    "Category is too long"
            );
        }

        if (dto.getReceiptUrl() != null
                && !dto.getReceiptUrl().isBlank()) {

            throw new InvalidRequestException(
                    "Receipt URLs must be generated by the server"
            );
        }

        if (dto.getExpenseDate() == null) {

            throw new InvalidRequestException(
                    "Expense date is required"
            );
        }

        if (dto.getExpenseDate().isAfter(LocalDate.now())) {

            throw new InvalidRequestException(
                    "Expense date cannot be in the future"
            );
        }
    }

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