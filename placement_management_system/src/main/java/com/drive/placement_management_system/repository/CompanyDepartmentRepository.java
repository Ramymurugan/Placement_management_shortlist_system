package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.CompanyDepartment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompanyDepartmentRepository extends JpaRepository<CompanyDepartment, Long> {
    List<CompanyDepartment> findByCompanyId(Long companyId);
    void deleteByCompanyId(Long companyId);
}
