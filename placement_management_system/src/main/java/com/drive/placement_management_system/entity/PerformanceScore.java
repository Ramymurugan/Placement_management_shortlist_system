package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "performance_scores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PerformanceScore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false)
    private String testName;

    @Column(nullable = false)
    private Double score;

    @Column(nullable = false)
    private Double maxScore;

    @Column(nullable = false)
    private Double weightage; // weight in percentage (e.g. 20.0 for 20%)
}
