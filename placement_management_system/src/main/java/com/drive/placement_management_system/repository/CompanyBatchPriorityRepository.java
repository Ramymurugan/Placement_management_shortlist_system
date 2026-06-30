package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.CompanyBatchPriority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompanyBatchPriorityRepository extends JpaRepository<CompanyBatchPriority, Long> {
    List<CompanyBatchPriority> findByCompanyId(Long companyId);
    void deleteByCompanyId(Long companyId);
}
