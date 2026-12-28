package com.example.coreHrBackend.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class EmployeeFullDetailDTO {

    private EmployeeResponseDTO employee;
    private List<String> roles;
    private List<OnboardingChecklistItemDTO> onboardingChecklist;
    private List<OnboardingChecklistItemDTO> offboardingChecklist;
    private List<Map<String, Object>> leaveBalances;
    private List<EmployeeResponseDTO> directReports;
    private List<Map<String, Object>> auditLogs;
}
