package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "training_batches")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrainingBatch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private Integer passingYear;
}
