package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "company_departments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyDepartment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;
}
