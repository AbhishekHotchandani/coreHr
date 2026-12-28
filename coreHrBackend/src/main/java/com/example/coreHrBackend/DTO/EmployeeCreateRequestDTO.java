package com.example.coreHrBackend.DTO;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class EmployeeCreateRequestDTO {

    private long userId;
    private String employeeCode;
    private String fullName;
    private String phone;
    private LocalDate dateOfBirth;
    private Long departmentId;
    private Long managerId;
    private String designation;
    private LocalDate joiningDate;
}
