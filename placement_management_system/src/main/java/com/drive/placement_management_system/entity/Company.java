package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "companies")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String industry;

    private String website;

    @Column(nullable = false)
    private String contactEmail;

    private Double minCgpa;

    @Builder.Default
    private Integer backlogsAllowed = 0;

    @Builder.Default
    private Double minAttendancePercentage = 0.0;

    @Builder.Default
    private Double packageAmount = 0.0;
}
