package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.CompanySkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompanySkillRepository extends JpaRepository<CompanySkill, Long> {
    List<CompanySkill> findByCompanyId(Long companyId);
    void deleteByCompanyId(Long companyId);
}
