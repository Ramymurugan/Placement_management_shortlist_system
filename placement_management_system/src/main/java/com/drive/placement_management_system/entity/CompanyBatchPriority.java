package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "company_batch_priorities")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyBatchPriority {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne
    @JoinColumn(name = "batch_id", nullable = false)
    private TrainingBatch trainingBatch;

    private Integer priority; // Lower values = higher priority
}
