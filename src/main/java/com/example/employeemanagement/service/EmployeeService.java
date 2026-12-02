package com.example.employeemanagement.service;

import java.math.BigDecimal;
import java.util.List;
import com.example.employeemanagement.dto.EmployeeDTO;

public interface EmployeeService {

    EmployeeDTO addEmployee(EmployeeDTO dto);

    List<EmployeeDTO> getAllEmployees();

    EmployeeDTO getEmployeeById(String empNo);

    EmployeeDTO updateEmployee(String empNo, EmployeeDTO dto);

    void deleteEmployee(String empNo);

    List<EmployeeDTO> getEmployeesByPrefix(String letter);

    List<EmployeeDTO> getEmployeesByExperience(int years);

    List<EmployeeDTO> getEmployeesBySalary(BigDecimal minSalary);
}
