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
public class ShortlistDTO {
    private Long driveId;
    private String driveTitle;
    private String companyName;
    private List<StudentDTO> shortlistedStudents;
}
