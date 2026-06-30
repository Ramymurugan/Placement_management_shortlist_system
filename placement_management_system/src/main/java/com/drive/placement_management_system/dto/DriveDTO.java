package com.drive.placement_management_system.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DriveDTO {
    private Long id;
    private Long companyId;
    private String companyName;
    private String title;
    private String jobDescription;
    private LocalDate driveDate;
    private Double minimumCgpa;
    private Double packageAmount;
    private String location;
    private String status;
}
