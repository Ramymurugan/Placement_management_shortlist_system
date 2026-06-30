package com.drive.placement_management_system.service;

import com.drive.placement_management_system.dto.CompanyDTO;
import com.drive.placement_management_system.entity.*;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyDepartmentRepository companyDepartmentRepository;
    private final CompanySkillRepository companySkillRepository;
    private final DepartmentRepository departmentRepository;

    public CompanyService(CompanyRepository companyRepository,
                          CompanyDepartmentRepository companyDepartmentRepository,
                          CompanySkillRepository companySkillRepository,
                          DepartmentRepository departmentRepository) {
        this.companyRepository = companyRepository;
        this.companyDepartmentRepository = companyDepartmentRepository;
        this.companySkillRepository = companySkillRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional
    public CompanyDTO createCompany(CompanyDTO dto) {
        Company company = Company.builder()
                .name(dto.getName())
                .industry(dto.getIndustry())
                .website(dto.getWebsite())
                .contactEmail(dto.getContactEmail())
                .minCgpa(dto.getMinCgpa() != null ? dto.getMinCgpa() : 0.0)
                .backlogsAllowed(dto.getBacklogsAllowed() != null ? dto.getBacklogsAllowed() : 0)
                .minAttendancePercentage(dto.getMinAttendancePercentage() != null ? dto.getMinAttendancePercentage() : 0.0)
                .packageAmount(dto.getPackageAmount() != null ? dto.getPackageAmount() : 0.0)
                .build();

        Company savedCompany = companyRepository.save(company);

        if (dto.getEligibleDepartmentIds() != null) {
            for (Long deptId : dto.getEligibleDepartmentIds()) {
                Department department = departmentRepository.findById(deptId)
                        .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + deptId));
                CompanyDepartment cd = CompanyDepartment.builder()
                        .company(savedCompany)
                        .department(department)
                        .build();
                companyDepartmentRepository.save(cd);
            }
        }

        if (dto.getRequiredSkills() != null) {
            for (String skillName : dto.getRequiredSkills()) {
                CompanySkill cs = CompanySkill.builder()
                        .company(savedCompany)
                        .skillName(skillName)
                        .importance("REQUIRED")
                        .build();
                companySkillRepository.save(cs);
            }
        }

        companyRepository.syncEligibilityTable();

        return convertToDTO(savedCompany);
    }

    @Transactional
    public void syncCompanyEligibility() {
        companyRepository.syncEligibilityTable();
    }

    public List<java.util.Map<String, Object>> getAllCompanyEligibilityRows() {
        return companyRepository.getAllCompanyEligibilityRows();
    }

    public CompanyDTO getCompanyById(Long id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        return convertToDTO(company);
    }

    @Transactional
    public CompanyDTO updateCompanyEligibility(Long id, CompanyDTO dto) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        if (dto.getMinCgpa() != null) {
            company.setMinCgpa(dto.getMinCgpa());
        }
        if (dto.getBacklogsAllowed() != null) {
            company.setBacklogsAllowed(dto.getBacklogsAllowed());
        }
        if (dto.getMinAttendancePercentage() != null) {
            company.setMinAttendancePercentage(dto.getMinAttendancePercentage());
        }

        Company saved = companyRepository.save(company);
        companyRepository.syncEligibilityTable();
        return convertToDTO(saved);
    }

    public List<CompanyDTO> getAllCompanies() {
        return companyRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public CompanyDTO convertToDTO(Company company) {
        List<Long> deptIds = companyDepartmentRepository.findByCompanyId(company.getId()).stream()
                .map(cd -> cd.getDepartment().getId())
                .collect(Collectors.toList());

        List<String> skills = companySkillRepository.findByCompanyId(company.getId()).stream()
                .map(CompanySkill::getSkillName)
                .collect(Collectors.toList());

        return CompanyDTO.builder()
                .id(company.getId())
                .name(company.getName())
                .industry(company.getIndustry())
                .website(company.getWebsite())
                .contactEmail(company.getContactEmail())
                .minCgpa(company.getMinCgpa())
                .backlogsAllowed(company.getBacklogsAllowed())
                .minAttendancePercentage(company.getMinAttendancePercentage())
                .packageAmount(company.getPackageAmount())
                .eligibleDepartmentIds(deptIds)
                .requiredSkills(skills)
                .build();
    }
}
