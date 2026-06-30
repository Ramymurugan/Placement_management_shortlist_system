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
public class CompanyDTO {
    private Long id;
    private String name;
    private String industry;
    private String website;
    private String contactEmail;
    
    private Double minCgpa;
    private Integer backlogsAllowed;
    private Double minAttendancePercentage;
    private Double packageAmount;
    private List<Long> eligibleDepartmentIds;
    private List<String> requiredSkills;
}
