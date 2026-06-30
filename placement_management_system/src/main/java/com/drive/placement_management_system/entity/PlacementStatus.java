package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "placement_status")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlacementStatus {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "student_id", nullable = false, unique = true)
    private Student student;

    @Builder.Default
    private boolean placed = false;

    @ManyToOne
    @JoinColumn(name = "company_id")
    private Company company;

    private Double packageAmount;
}
