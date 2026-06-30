package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.dto.DriveDTO;
import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.service.AIJobDescriptionService;
import com.drive.placement_management_system.service.DriveService;
import com.drive.placement_management_system.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/drives")
public class DriveController {

    private final DriveService driveService;
    private final StudentService studentService;
    private final AIJobDescriptionService aiJobDescriptionService;

    public DriveController(DriveService driveService, StudentService studentService, AIJobDescriptionService aiJobDescriptionService) {
        this.driveService = driveService;
        this.studentService = studentService;
        this.aiJobDescriptionService = aiJobDescriptionService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DriveDTO> scheduleDrive(@RequestBody DriveDTO dto) {
        DriveDTO saved = driveService.scheduleDrive(dto);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DriveDTO> getDriveById(@PathVariable Long id) {
        DriveDTO drive = driveService.getDriveById(id);
        return ResponseEntity.ok(drive);
    }

    @GetMapping
    public ResponseEntity<List<DriveDTO>> getAllDrives() {
        return ResponseEntity.ok(driveService.getAllDrives());
    }

    @PostMapping("/{id}/apply")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> applyForDrive(@PathVariable Long id, @RequestParam Long studentId) {
        driveService.applyForDrive(studentId, id);
        return ResponseEntity.ok("Applied successfully.");
    }

    @GetMapping("/generate-jd")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> generateJDAI(@RequestParam String companyName,
                                                @RequestParam String role,
                                                @RequestParam String requirements) {
        String jd = aiJobDescriptionService.generateJobDescription(companyName, role, requirements);
        return ResponseEntity.ok(jd);
    }

    @GetMapping("/calendar")
    public ResponseEntity<List<DriveDTO>> getCalendar() {
        List<DriveDTO> drives = driveService.getAllDrives().stream()
                .filter(d -> !"COMPLETED".equalsIgnoreCase(d.getStatus()))
                .sorted((d1, d2) -> d1.getDriveDate().compareTo(d2.getDriveDate()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(drives);
    }

    @PostMapping("/result-approval")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> approvePendingResultOverride(@RequestParam Long studentId,
                                                               @RequestParam String newStatus) {
        StudentDTO student = studentService.getStudentById(studentId);
        student.setPlacementStatus(newStatus);
        studentService.updateStudentProfile(studentId, student);
        return ResponseEntity.ok("Student override approved. Status updated to: " + newStatus);
    }

    @GetMapping("/{id}/applications")
    public ResponseEntity<java.util.List<java.util.Map<String, Object>>> getApplicationsForDrive(@PathVariable Long id) {
        java.util.List<com.drive.placement_management_system.entity.Application> apps = driveService.getApplicationsForDrive(id);
        java.util.List<java.util.Map<String, Object>> response = new java.util.ArrayList<>();
        for (com.drive.placement_management_system.entity.Application app : apps) {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", app.getId());
            map.put("studentId", app.getStudent().getId());
            map.put("rollNumber", app.getStudent().getRollNumber());
            map.put("name", app.getStudent().getUser().getFullName());
            map.put("status", app.getStatus());
            map.put("applyDate", app.getApplyDate().toString());
            response.add(map);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/applications/{appId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> updateApplicationStatus(@PathVariable Long appId, @RequestParam String status) {
        driveService.updateApplicationStatus(appId, status);
        return ResponseEntity.ok("Application status updated to: " + status);
    }
}
