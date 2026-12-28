package com.example.coreHrBackend.DTO;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class EmployeeResponseDTO {

    private long id;
    private Long userId;
    private String email;
    private String employeeCode;
    private String fullName;
    private String phone;
    private LocalDate dateOfBirth;
    private Long departmentId;
    private String departmentName;
    private Long managerId;
    private String managerName;
    private String designation;
    private LocalDate joiningDate;
    private String employmentStatus;
}