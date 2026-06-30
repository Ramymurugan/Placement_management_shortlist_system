package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.entity.Attendance;
import com.drive.placement_management_system.entity.Student;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.AttendanceRepository;
import com.drive.placement_management_system.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;

    public AttendanceController(AttendanceRepository attendanceRepository, StudentRepository studentRepository) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
    }

    @PostMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Attendance> markAttendance(@PathVariable Long studentId,
                                                     @RequestParam String status,
                                                     @RequestParam(required = false) String date) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        LocalDate localDate = date != null ? LocalDate.parse(date) : LocalDate.now();

        Attendance attendance = Attendance.builder()
                .student(student)
                .date(localDate)
                .status(status)
                .build();

        Attendance saved = attendanceRepository.save(attendance);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Attendance>> getStudentAttendance(@PathVariable Long studentId) {
        return ResponseEntity.ok(attendanceRepository.findByStudentId(studentId));
    }

    @GetMapping
    public ResponseEntity<List<Attendance>> getAllAttendance(
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String batch) {
        List<Attendance> all = attendanceRepository.findAll();
        if (date != null || batch != null) {
            return ResponseEntity.ok(all.stream()
                .filter(a -> date == null || a.getDate().toString().equals(date))
                .filter(a -> batch == null || (a.getStudent() != null && a.getStudent().getTrainingBatch() != null && a.getStudent().getTrainingBatch().getName().equalsIgnoreCase(batch)))
                .collect(java.util.stream.Collectors.toList()));
        }
        return ResponseEntity.ok(all);
    }

    @PostMapping("/save")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> saveAttendance(@RequestBody List<java.util.Map<String, Object>> records) {
        for (java.util.Map<String, Object> rec : records) {
            String rollNumber = (String) rec.get("rollNumber");
            String status = (String) rec.get("status");
            String dateStr = (String) rec.get("date");
            LocalDate date = dateStr != null ? LocalDate.parse(dateStr) : LocalDate.now();

            Student student = studentRepository.findByRollNumber(rollNumber).orElse(null);
            if (student != null) {
                java.util.Optional<Attendance> existing = attendanceRepository.findAll().stream()
                        .filter(a -> a.getStudent().getId().equals(student.getId()) && a.getDate().equals(date))
                        .findFirst();
                Attendance attendance = existing.orElseGet(Attendance::new);
                attendance.setStudent(student);
                attendance.setDate(date);
                attendance.setStatus(status);
                attendanceRepository.save(attendance);
            }
        }
        return ResponseEntity.ok("Attendance saved successfully");
    }
}
