package com.example.coreHrBackend.Model;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class User {
    private Long id;
    private String email;
    @ToString.Exclude
    private String passwordHash;
    private List<String> roles;
}