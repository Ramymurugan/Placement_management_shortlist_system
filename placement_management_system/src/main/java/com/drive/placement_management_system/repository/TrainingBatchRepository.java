package com.drive.placement_management_system.repository;

import com.drive.placement_management_system.entity.TrainingBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface TrainingBatchRepository extends JpaRepository<TrainingBatch, Long> {
    Optional<TrainingBatch> findByName(String name);
}
