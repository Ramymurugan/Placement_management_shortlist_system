package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.entity.*;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.*;
import com.drive.placement_management_system.util.PlacementScoreCalculator;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/placements")
public class PlacementController {

    private final PlacementStatusRepository placementStatusRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final AttendanceRepository attendanceRepository;
    private final PerformanceScoreRepository scoreRepository;
    private final StudentSkillRepository skillRepository;
    private final PlacementScoreCalculator scoreCalculator;

    public PlacementController(PlacementStatusRepository placementStatusRepository,
                               StudentRepository studentRepository,
                               CompanyRepository companyRepository,
                               AttendanceRepository attendanceRepository,
                               PerformanceScoreRepository scoreRepository,
                               StudentSkillRepository skillRepository,
                               PlacementScoreCalculator scoreCalculator) {
        this.placementStatusRepository = placementStatusRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.attendanceRepository = attendanceRepository;
        this.scoreRepository = scoreRepository;
        this.skillRepository = skillRepository;
        this.scoreCalculator = scoreCalculator;
    }

    @PostMapping("/student/{studentId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PlacementStatus> updatePlacementStatus(@PathVariable Long studentId,
                                                                 @RequestParam boolean placed,
                                                                 @RequestParam(required = false) Long companyId,
                                                                 @RequestParam(required = false) Double packageAmount) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Company company = null;
        if (companyId != null) {
            company = companyRepository.findById(companyId)
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        }

        PlacementStatus status = placementStatusRepository.findByStudentId(studentId)
                .orElse(PlacementStatus.builder().student(student).build());

        status.setPlaced(placed);
        status.setCompany(company);
        status.setPackageAmount(packageAmount);

        PlacementStatus saved = placementStatusRepository.save(status);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/student/{studentId}/readiness-score")
    public ResponseEntity<Double> getReadinessScore(@PathVariable Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        List<Attendance> attendances = attendanceRepository.findByStudentId(studentId);
        List<PerformanceScore> scores = scoreRepository.findByStudentId(studentId);
        List<StudentSkill> skills = skillRepository.findByStudentId(studentId);

        double score = scoreCalculator.calculateScore(
                student.getCgpa() != null ? student.getCgpa() : 0.0,
                attendances,
                scores,
                skills
        );

        return ResponseEntity.ok(score);
    }
}
