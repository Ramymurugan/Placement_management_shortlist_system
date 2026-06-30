package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@PreAuthorize("hasRole('ADMIN')")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public ResponseEntity<List<StudentDTO>> getAllStudents() {
        List<StudentDTO> students = studentService.searchStudents(null, null, null, null, null, null, null);
        return ResponseEntity.ok(students);
    }

    @PostMapping("/register")
    public ResponseEntity<StudentDTO> registerStudent(@RequestBody StudentDTO dto) {
        StudentDTO registered = studentService.registerStudent(dto);
        return ResponseEntity.ok(registered);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentDTO> getStudentById(@PathVariable Long id) {
        StudentDTO student = studentService.getStudentById(id);
        return ResponseEntity.ok(student);
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentDTO> updateProfile(@PathVariable Long id, @RequestBody StudentDTO dto) {
        StudentDTO updated = studentService.updateStudentProfile(id, dto);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/skills")
    public ResponseEntity<String> addSkill(@PathVariable Long id, @RequestParam String skillName, @RequestParam String proficiency) {
        studentService.addSkill(id, skillName, proficiency);
        return ResponseEntity.ok("Skill successfully added.");
    }

    @PostMapping("/{id}/projects")
    public ResponseEntity<String> addProject(@PathVariable Long id, 
                                           @RequestParam String title, 
                                           @RequestParam(required = false) String description, 
                                           @RequestParam(required = false) String technologies) {
        studentService.addProject(id, title, description, technologies);
        return ResponseEntity.ok("Project successfully added.");
    }

    @GetMapping("/{id}/projects")
    public ResponseEntity<List<com.drive.placement_management_system.entity.StudentProject>> getStudentProjects(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentProjects(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<StudentDTO>> searchStudents(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Double minCgpa,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long batchId,
            @RequestParam(required = false) List<String> skills,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) Integer maxBacklogs) {
        List<StudentDTO> list = studentService.searchStudents(query, minCgpa, departmentId, batchId, skills, active, maxBacklogs);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<StudentDTO>> getLeaderboard(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long batchId) {
        List<StudentDTO> list = studentService.getLeaderboard(departmentId, batchId);
        return ResponseEntity.ok(list);
    }
}
