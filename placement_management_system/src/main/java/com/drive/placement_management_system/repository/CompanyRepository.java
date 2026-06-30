package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    Optional<Company> findByName(String name);

    @Modifying
    @Transactional
    @Query(value = "INSERT INTO company_eligibility (company_id, min_cgpa, backlogs_allowed, min_attendance_percentage) " +
            "SELECT id, min_cgpa, backlogs_allowed, min_attendance_percentage FROM companies " +
            "ON DUPLICATE KEY UPDATE min_cgpa = VALUES(min_cgpa), backlogs_allowed = VALUES(backlogs_allowed), min_attendance_percentage = VALUES(min_attendance_percentage)", 
            nativeQuery = true)
    void syncEligibilityTable();

    @Query(value = "SELECT * FROM company_eligibility", nativeQuery = true)
    java.util.List<java.util.Map<String, Object>> getAllCompanyEligibilityRows();
}

