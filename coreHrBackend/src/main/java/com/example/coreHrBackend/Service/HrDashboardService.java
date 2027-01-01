package com.example.coreHrBackend.Service;

import com.example.coreHrBackend.DTO.EmployeeResponseDTO;
import com.example.coreHrBackend.Repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HrDashboardService {

    private final EmployeeDashboardService employeeDashboardService;
    private final EmployeeRepository employeeRepository;

    public Map<String, Object> getDashboard(
            String email,
            List<String> roles,
            Integer year) {

        Map<String, Object> dashboard = new LinkedHashMap<>(
                employeeDashboardService.getDashboard(
                        email, roles, year
                )
        );

        List<EmployeeResponseDTO> employees =
                employeeRepository.findAllFiltered(
                        null, null, 100, 0
                );

        dashboard.put("employees", employees);

        return dashboard;
    }
}