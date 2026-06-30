package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.PlacementStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PlacementStatusRepository extends JpaRepository<PlacementStatus, Long> {
    Optional<PlacementStatus> findByStudentId(Long studentId);
}
