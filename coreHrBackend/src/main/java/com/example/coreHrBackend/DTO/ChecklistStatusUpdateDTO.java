package com.example.coreHrBackend.DTO;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class ChecklistStatusUpdateDTO {

    private String status;
    private String remarks;
}
