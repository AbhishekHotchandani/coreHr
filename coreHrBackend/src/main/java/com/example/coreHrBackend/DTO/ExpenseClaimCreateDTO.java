package com.example.coreHrBackend.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class ExpenseClaimCreateDTO {

    private String category;
    private String description;
    private BigDecimal amount;
    private LocalDate expenseDate;
    private String receiptUrl;
}
