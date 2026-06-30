package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.entity.PerformanceScore;
import com.drive.placement_management_system.entity.Student;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.PerformanceScoreRepository;
import com.drive.placement_management_system.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/performance")
public class PerformanceController {

    private final PerformanceScoreRepository scoreRepository;
    private final StudentRepository studentRepository;

    public PerformanceController(PerformanceScoreRepository scoreRepository, StudentRepository studentRepository) {
        this.scoreRepository = scoreRepository;
        this.studentRepository = studentRepository;
    }

    @PostMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PerformanceScore> recordScore(@PathVariable Long studentId,
                                                         @RequestBody PerformanceScore score) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        java.util.Optional<PerformanceScore> existingScore = scoreRepository.findByStudentIdAndTestNameIgnoreCase(studentId, score.getTestName());
        PerformanceScore scoreToSave;
        if (existingScore.isPresent()) {
            scoreToSave = existingScore.get();
            scoreToSave.setScore(score.getScore());
            scoreToSave.setMaxScore(score.getMaxScore());
            scoreToSave.setWeightage(score.getWeightage());
        } else {
            scoreToSave = score;
            scoreToSave.setStudent(student);
        }
        PerformanceScore saved = scoreRepository.save(scoreToSave);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<PerformanceScore>> getStudentScores(@PathVariable Long studentId) {
        return ResponseEntity.ok(scoreRepository.findByStudentId(studentId));
    }

    @GetMapping
    public ResponseEntity<List<java.util.Map<String, Object>>> getCombinedPerformance() {
        List<Student> students = studentRepository.findAll();
        List<PerformanceScore> scores = scoreRepository.findAll();

        List<java.util.Map<String, Object>> response = new java.util.ArrayList<>();
        for (Student student : students) {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", student.getId());
            map.put("rollNumber", student.getRollNumber());
            map.put("name", student.getUser().getFullName());
            if (student.getTrainingBatch() != null) {
                map.put("batchId", student.getTrainingBatch().getId());
                map.put("batchName", student.getTrainingBatch().getName());
            } else {
                map.put("batchId", null);
                map.put("batchName", "N/A");
            }

            // Default mock or actual scores
            double coding = 80.0;
            double aptitude = 75.0;
            double communication = 85.0;
            double technical = 80.0;

            // Try to find actual test scores
            for (PerformanceScore score : scores) {
                if (score.getStudent().getId().equals(student.getId())) {
                    String test = score.getTestName().toLowerCase();
                    if (test.contains("coding")) {
                        coding = score.getScore();
                    } else if (test.contains("aptitude")) {
                        aptitude = score.getScore();
                    } else if (test.contains("comm")) {
                        communication = score.getScore();
                    } else if (test.contains("tech")) {
                        technical = score.getScore();
                    }
                }
            }

            map.put("coding", coding);
            map.put("aptitude", aptitude);
            map.put("communication", communication);
            map.put("technical", technical);
            map.put("total", (coding + aptitude + communication + technical) / 4.0);

            response.add(map);
        }
        return ResponseEntity.ok(response);
    }
}
