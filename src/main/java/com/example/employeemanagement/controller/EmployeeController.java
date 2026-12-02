package com.example.employeemanagement.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.employeemanagement.dto.EmployeeDTO;
import com.example.employeemanagement.service.EmployeeService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/employees")
@CrossOrigin(origins = "*")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @PostMapping
    public ResponseEntity<EmployeeDTO> addEmployee(@Valid @RequestBody EmployeeDTO dto) {
        EmployeeDTO createdEmployee = employeeService.addEmployee(dto);
        return new ResponseEntity<>(createdEmployee, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<EmployeeDTO>> getAllEmployees() {
        List<EmployeeDTO> employees = employeeService.getAllEmployees();
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/{empNo}")
    public ResponseEntity<EmployeeDTO> getEmployeeById(@PathVariable("empNo") String empNo) {
        EmployeeDTO employee = employeeService.getEmployeeById(empNo);
        return ResponseEntity.ok(employee);
    }

    @PutMapping("/{empNo}")
    public ResponseEntity<EmployeeDTO> updateEmployee(
            @PathVariable("empNo") String empNo,
            @Valid @RequestBody EmployeeDTO dto) {
        EmployeeDTO updatedEmployee = employeeService.updateEmployee(empNo, dto);
        return ResponseEntity.ok(updatedEmployee);
    }

    @DeleteMapping("/{empNo}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable("empNo") String empNo) {
        employeeService.deleteEmployee(empNo);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/prefix")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesByPrefix(@RequestParam("letter") String letter) {
        List<EmployeeDTO> employees = employeeService.getEmployeesByPrefix(letter);
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/reports/experience")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesByExperience(@RequestParam("years") int years) {
        List<EmployeeDTO> employees = employeeService.getEmployeesByExperience(years);
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/reports/salary")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesBySalary(@RequestParam("minSalary") BigDecimal minSalary) {
        List<EmployeeDTO> employees = employeeService.getEmployeesBySalary(minSalary);
        return ResponseEntity.ok(employees);
    }
}
