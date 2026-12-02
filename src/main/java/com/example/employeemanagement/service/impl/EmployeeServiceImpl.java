package com.example.employeemanagement.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.employeemanagement.dto.EmployeeDTO;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.EmployeeRepository;
import com.example.employeemanagement.service.EmployeeService;

@Service
@Transactional
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeServiceImpl(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public EmployeeDTO addEmployee(EmployeeDTO dto) {
        String normalizedEmpNo = normalize(dto.getEmpNo());
        if (normalizedEmpNo == null || normalizedEmpNo.isEmpty()) {
            normalizedEmpNo = generateNextEmpNo();
        } else if (employeeRepository.existsByEmpNo(normalizedEmpNo)) {
            throw new IllegalArgumentException("Employee number '" + normalizedEmpNo + "' already exists");
        }

        Employee entity = toEntity(dto);
        entity.setEmpNo(normalizedEmpNo);

        Employee saved = employeeRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getAllEmployees() {
        return employeeRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeDTO getEmployeeById(String empNo) {
        String normalizedEmpNo = normalize(empNo);
        Employee employee = employeeRepository.findByEmpNo(normalizedEmpNo)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with empNo: " + normalizedEmpNo));
        return toDTO(employee);
    }

    @Override
    public EmployeeDTO updateEmployee(String empNo, EmployeeDTO dto) {
        String currentEmpNo = normalize(empNo);
        Employee existing = employeeRepository.findByEmpNo(currentEmpNo)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with empNo: " + currentEmpNo));

        String targetEmpNo = normalize(dto.getEmpNo());
        if (targetEmpNo == null || targetEmpNo.isEmpty()) {
            targetEmpNo = currentEmpNo;
        }
        if (!targetEmpNo.equals(currentEmpNo) && employeeRepository.existsByEmpNo(targetEmpNo)) {
            throw new IllegalArgumentException("Employee number '" + targetEmpNo + "' already exists");
        }

        existing.setEmpNo(targetEmpNo);
        existing.setName(normalize(dto.getName()));
        existing.setGender(normalize(dto.getGender()));
        existing.setJoiningDate(dto.getJoiningDate());
        existing.setSalary(dto.getSalary());

        Employee updated = employeeRepository.save(existing);
        return toDTO(updated);
    }

    @Override
    public void deleteEmployee(String empNo) {
        String normalizedEmpNo = normalize(empNo);
        Employee existing = employeeRepository.findByEmpNo(normalizedEmpNo)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with empNo: " + normalizedEmpNo));
        employeeRepository.delete(existing);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getEmployeesByPrefix(String letter) {
        String prefix = letter != null ? letter.trim().toLowerCase(Locale.ROOT) : "";
        return employeeRepository.findAll()
                .stream()
                .filter(emp -> emp.getName() != null
                        && emp.getName().trim().toLowerCase(Locale.ROOT).startsWith(prefix))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getEmployeesByExperience(int years) {
        LocalDate today = LocalDate.now();
        return employeeRepository.findAll()
                .stream()
                .filter(emp -> emp.getJoiningDate() != null
                        && Period.between(emp.getJoiningDate(), today).getYears() >= years)
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getEmployeesBySalary(BigDecimal minSalary) {
        BigDecimal threshold = minSalary != null ? minSalary : BigDecimal.ZERO;
        return employeeRepository.findAll()
                .stream()
                .filter(emp -> emp.getSalary() != null && emp.getSalary().compareTo(threshold) >= 0)
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private String generateNextEmpNo() {
        int maxNumber = 0;
        for (Employee emp : employeeRepository.findAll()) {
            String current = emp.getEmpNo();
            if (current != null) {
                String digitsOnly = current.replaceAll("\\D+", "");
                if (!digitsOnly.isEmpty()) {
                    try {
                        int num = Integer.parseInt(digitsOnly);
                        if (num > maxNumber) {
                            maxNumber = num;
                        }
                    } catch (NumberFormatException ignored) {
                    }
                }
            }
        }

        int nextNumber = maxNumber + 1;
        String candidate = "EMP-" + nextNumber;
        while (employeeRepository.existsByEmpNo(candidate)) {
            nextNumber++;
            candidate = "EMP-" + nextNumber;
        }
        return candidate;
    }

    private EmployeeDTO toDTO(Employee employee) {
        EmployeeDTO dto = new EmployeeDTO();
        dto.setId(employee.getId());
        dto.setEmpNo(employee.getEmpNo());
        dto.setName(employee.getName());
        dto.setGender(employee.getGender());
        dto.setJoiningDate(employee.getJoiningDate());
        dto.setSalary(employee.getSalary());
        return dto;
    }

    private Employee toEntity(EmployeeDTO dto) {
        Employee employee = new Employee();
        employee.setEmpNo(normalize(dto.getEmpNo()));
        employee.setName(normalize(dto.getName()));
        employee.setGender(normalize(dto.getGender()));
        employee.setJoiningDate(dto.getJoiningDate());
        employee.setSalary(dto.getSalary());
        return employee;
    }

    private String normalize(String value) {
        return value != null ? value.trim() : null;
    }
}
