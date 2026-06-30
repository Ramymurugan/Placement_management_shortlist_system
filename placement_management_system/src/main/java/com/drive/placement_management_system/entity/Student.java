package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "students")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    private User user;

    @Column(nullable = false, unique = true)
    private String rollNumber;

    private Double cgpa;

    private String resumePath;

    @Builder.Default
    private boolean active = true;

    @Builder.Default
    private Integer backlogs = 0;

    @Builder.Default
    private String placementStatus = "UNPLACED";

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToOne
    @JoinColumn(name = "batch_id")
    private TrainingBatch trainingBatch;

    // Transient getters to maintain service-level compatibility
    public String getFirstName() {
        return user != null ? user.getFirstName() : null;
    }

    public String getLastName() {
        return user != null ? user.getLastName() : null;
    }

    public String getEmail() {
        return user != null ? user.getEmail() : null;
    }

    public String getPhoneNumber() {
        return user != null ? user.getPhoneNumber() : null;
    }
}
