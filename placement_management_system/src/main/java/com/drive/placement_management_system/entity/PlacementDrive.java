package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "placement_drives")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlacementDrive {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String jobDescription;

    private LocalDate driveDate;

    private Double minimumCgpa;

    private Double packageAmount; // package in LPA (e.g. 12.5)

    private String location;

    private String status; // UPCOMING, ONGOING, COMPLETED
}
