package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "company_skills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanySkill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false)
    private String skillName;

    private String importance; // e.g. REQUIRED, PREFERRED
}
