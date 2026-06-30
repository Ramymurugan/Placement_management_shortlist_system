package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.OfferHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OfferHistoryRepository extends JpaRepository<OfferHistory, Long> {
    List<OfferHistory> findByStudentId(Long studentId);
    List<OfferHistory> findByCompanyId(Long companyId);
}
