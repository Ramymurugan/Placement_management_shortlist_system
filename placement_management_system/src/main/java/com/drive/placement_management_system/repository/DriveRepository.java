package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.PlacementDrive;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriveRepository extends JpaRepository<PlacementDrive, Long> {
    List<PlacementDrive> findByCompanyId(Long companyId);
    List<PlacementDrive> findByStatus(String status);
    Optional<PlacementDrive> findByCompanyIdAndTitleIgnoreCase(Long companyId, String title);
}
