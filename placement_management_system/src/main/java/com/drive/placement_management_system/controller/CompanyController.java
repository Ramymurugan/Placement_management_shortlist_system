package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.dto.CompanyDTO;
import com.drive.placement_management_system.service.AIJobDescriptionService;
import com.drive.placement_management_system.service.CompanyService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;
    private final AIJobDescriptionService aiJobDescriptionService;

    public CompanyController(CompanyService companyService, AIJobDescriptionService aiJobDescriptionService) {
        this.companyService = companyService;
        this.aiJobDescriptionService = aiJobDescriptionService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CompanyDTO> createCompany(@RequestBody CompanyDTO dto) {
        CompanyDTO saved = companyService.createCompany(dto);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompanyDTO> getCompanyById(@PathVariable Long id) {
        CompanyDTO company = companyService.getCompanyById(id);
        return ResponseEntity.ok(company);
    }

    @GetMapping
    public ResponseEntity<List<CompanyDTO>> getAllCompanies() {
        return ResponseEntity.ok(companyService.getAllCompanies());
    }

    @PostMapping("/sync-eligibility")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> syncEligibility() {
        companyService.syncCompanyEligibility();
        return ResponseEntity.ok("Company eligibility table synchronized successfully.");
    }

    @PutMapping("/{id}/eligibility")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CompanyDTO> updateEligibility(@PathVariable Long id, @RequestBody CompanyDTO dto) {
        CompanyDTO updated = companyService.updateCompanyEligibility(id, dto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/eligibility-table")
    public ResponseEntity<List<java.util.Map<String, Object>>> getEligibilityTable() {
        return ResponseEntity.ok(companyService.getAllCompanyEligibilityRows());
    }

    @PostMapping("/extract-criteria")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> extractCriteria(@RequestBody String jdText) {
        String criteriaJson = aiJobDescriptionService.extractCriteriaFromJD(jdText);
        return ResponseEntity.ok(criteriaJson);
    }
}
