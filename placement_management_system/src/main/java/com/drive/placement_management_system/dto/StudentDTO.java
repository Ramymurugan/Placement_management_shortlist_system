package com.drive.placement_management_system.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentDTO {
    private Long id;
    private String rollNumber;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phoneNumber;
    private Double cgpa;
    private String resumePath;
    private boolean active;
    private Integer backlogs;
    private String placementStatus;
    private Long departmentId;
    private String departmentName;
    private String departmentCode;
    private Long batchId;
    private String batchName;
    private List<String> skills;
}
