package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.entity.TrainingBatch;
import com.drive.placement_management_system.repository.TrainingBatchRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/batches")
public class BatchController {

    private final TrainingBatchRepository trainingBatchRepository;

    public BatchController(TrainingBatchRepository trainingBatchRepository) {
        this.trainingBatchRepository = trainingBatchRepository;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TrainingBatch> createBatch(@RequestBody TrainingBatch batch) {
        TrainingBatch saved = trainingBatchRepository.save(batch);
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<List<TrainingBatch>> getAllBatches() {
        return ResponseEntity.ok(trainingBatchRepository.findAll());
    }
}
