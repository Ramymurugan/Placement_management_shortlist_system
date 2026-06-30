package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.PerformanceScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PerformanceScoreRepository extends JpaRepository<PerformanceScore, Long> {
    List<PerformanceScore> findByStudentId(Long studentId);
    Optional<PerformanceScore> findByStudentIdAndTestNameIgnoreCase(Long studentId, String testName);
}
