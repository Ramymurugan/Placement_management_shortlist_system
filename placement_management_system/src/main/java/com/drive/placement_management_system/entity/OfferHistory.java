package com.drive.placement_management_system.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "offer_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OfferHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    private Double packageAmount;

    private String offerLetterPath;

    private LocalDate offerDate;

    private String status; // OFFERED, ACCEPTED, DECLINED
}
