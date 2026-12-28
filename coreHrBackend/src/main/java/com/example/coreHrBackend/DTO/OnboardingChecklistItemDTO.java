package com.example.coreHrBackend.DTO;

import lombok.*;

import java.time.Instant;


@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class OnboardingChecklistItemDTO {

    private long id;
    private long employeeId;
    private long templateId;
    private String taskName;
    private String lifecycleType;
    private int sequenceNumber;
    private boolean mandatory;
    private Long assignedTo;
    private String status;
    private String remarks;
    private Instant completedAt;
}
