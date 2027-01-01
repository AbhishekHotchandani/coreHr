package com.example.coreHrBackend.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class ApprovalActionDTO {

    private String action;   // APPROVED or REJECTED
    private String remarks;
    private String expectedStatus;
}
