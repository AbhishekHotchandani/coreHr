package com.example.coreHrBackend.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SignupRequestDTO {
    private String name;
    private String email;
    private LocalDate dob;
    private String contact;
    private String address;
    private String deptName;
    private String designation;
    private LocalDate joiningDate;
    private String password;
}