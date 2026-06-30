package com.drive.placement_management_system.service;

import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.entity.*;
import com.drive.placement_management_system.exception.BadRequestException;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.*;
import com.drive.placement_management_system.util.PlacementScoreCalculator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final DepartmentRepository departmentRepository;
    private final TrainingBatchRepository trainingBatchRepository;
    private final AttendanceRepository attendanceRepository;
    private final PerformanceScoreRepository scoreRepository;
    private final PlacementScoreCalculator scoreCalculator;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final StudentProjectRepository studentProjectRepository;

    public StudentService(StudentRepository studentRepository,
                          StudentSkillRepository studentSkillRepository,
                          DepartmentRepository departmentRepository,
                          TrainingBatchRepository trainingBatchRepository,
                          AttendanceRepository attendanceRepository,
                          PerformanceScoreRepository scoreRepository,
                          PlacementScoreCalculator scoreCalculator,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          StudentProjectRepository studentProjectRepository) {
        this.studentRepository = studentRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.departmentRepository = departmentRepository;
        this.trainingBatchRepository = trainingBatchRepository;
        this.attendanceRepository = attendanceRepository;
        this.scoreRepository = scoreRepository;
        this.scoreCalculator = scoreCalculator;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.studentProjectRepository = studentProjectRepository;
    }

    public StudentDTO registerStudent(StudentDTO dto) {
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new BadRequestException("Email is already registered");
        }
        if (studentRepository.findByRollNumber(dto.getRollNumber()).isPresent()) {
            throw new BadRequestException("Roll Number is already registered");
        }
        if (userRepository.findByUsername(dto.getRollNumber()).isPresent()) {
            throw new BadRequestException("Username is already taken");
        }

        Department department = departmentRepository.findById(dto.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        TrainingBatch batch = trainingBatchRepository.findById(dto.getBatchId())
                .orElseThrow(() -> new ResourceNotFoundException("Training batch not found"));

        String first = dto.getFirstName();
        String last = dto.getLastName();
        String full = dto.getFullName();
        if (full != null && !full.trim().isEmpty()) {
            String[] parts = full.trim().split("\\s+", 2);
            if (parts.length > 0) {
                first = parts[0];
            }
            if (parts.length > 1) {
                last = parts[1];
            }
        } else {
            full = ((first != null ? first : "") + " " + (last != null ? last : "")).trim();
        }

        User user = User.builder()
                .username(dto.getRollNumber())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getRollNumber()))
                .firstName(first)
                .lastName(last)
                .fullName(full)
                .phoneNumber(dto.getPhoneNumber())
                .build();

        Student student = Student.builder()
                .user(user)
                .rollNumber(dto.getRollNumber())
                .cgpa(dto.getCgpa())
                .department(department)
                .trainingBatch(batch)
                .active(true)
                .backlogs(dto.getBacklogs() != null ? dto.getBacklogs() : 0)
                .placementStatus(dto.getPlacementStatus() != null ? dto.getPlacementStatus() : "UNPLACED")
                .build();

        Student saved = studentRepository.save(student);
        return convertToDTO(saved);
    }

    public StudentDTO updateStudentProfile(Long id, StudentDTO dto) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        User user = student.getUser();
        if (user != null) {
            String first = dto.getFirstName();
            String last = dto.getLastName();
            String full = dto.getFullName();
            if (full != null && !full.trim().isEmpty()) {
                String[] parts = full.trim().split("\\s+", 2);
                if (parts.length > 0) {
                    first = parts[0];
                }
                if (parts.length > 1) {
                    last = parts[1];
                }
                user.setFirstName(first);
                user.setLastName(last);
                user.setFullName(full.trim());
            } else {
                if (first != null) user.setFirstName(first);
                if (last != null) user.setLastName(last);
                String computedFull = ((user.getFirstName() != null ? user.getFirstName() : "") + " " + (user.getLastName() != null ? user.getLastName() : "")).trim();
                if (!computedFull.isEmpty()) {
                    user.setFullName(computedFull);
                }
            }
            if (dto.getPhoneNumber() != null) {
                user.setPhoneNumber(dto.getPhoneNumber());
            }
            if (dto.getEmail() != null && !dto.getEmail().equalsIgnoreCase(user.getEmail())) {
                if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
                    throw new BadRequestException("Email is already registered");
                }
                user.setEmail(dto.getEmail());
            }
            userRepository.save(user);
        }

        student.setCgpa(dto.getCgpa());

        if (dto.getDepartmentId() != null) {
            Department department = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            student.setDepartment(department);
        }

        if (dto.getBatchId() != null) {
            TrainingBatch batch = trainingBatchRepository.findById(dto.getBatchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Training batch not found"));
            student.setTrainingBatch(batch);
        }

        if (dto.getResumePath() != null) {
            student.setResumePath(dto.getResumePath());
        }

        if (dto.getBacklogs() != null) {
            student.setBacklogs(dto.getBacklogs());
        }

        if (dto.getPlacementStatus() != null) {
            student.setPlacementStatus(dto.getPlacementStatus());
        }

        Student updated = studentRepository.save(student);
        return convertToDTO(updated);
    }

    public StudentDTO getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        return convertToDTO(student);
    }

    public StudentDTO getStudentByEmail(String email) {
        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        return convertToDTO(student);
    }

    public void addSkill(Long studentId, String skillName, String proficiency) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Optional<StudentSkill> existingSkill = studentSkillRepository.findByStudentIdAndSkillNameIgnoreCase(studentId, skillName);
        if (existingSkill.isPresent()) {
            StudentSkill skill = existingSkill.get();
            skill.setProficiencyLevel(proficiency);
            studentSkillRepository.save(skill);
        } else {
            StudentSkill skill = StudentSkill.builder()
                    .student(student)
                    .skillName(skillName)
                    .proficiencyLevel(proficiency)
                    .build();
            studentSkillRepository.save(skill);
        }
    }

    public void addProject(Long studentId, String title, String description, String technologies) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Optional<StudentProject> existingProject = studentProjectRepository.findByStudentIdAndTitleIgnoreCase(studentId, title);
        if (existingProject.isPresent()) {
            StudentProject project = existingProject.get();
            project.setDescription(description);
            project.setTechnologies(technologies);
            studentProjectRepository.save(project);
        } else {
            StudentProject project = StudentProject.builder()
                    .student(student)
                    .title(title)
                    .description(description)
                    .technologies(technologies)
                    .build();
            studentProjectRepository.save(project);
        }
    }

    public List<StudentProject> getStudentProjects(Long studentId) {
        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student not found");
        }
        return studentProjectRepository.findByStudentId(studentId);
    }

    public double calculateReadinessScore(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        List<Attendance> attendances = attendanceRepository.findByStudentId(studentId);
        List<PerformanceScore> scores = scoreRepository.findByStudentId(studentId);
        List<StudentSkill> skills = studentSkillRepository.findByStudentId(studentId);

        return scoreCalculator.calculateScore(
                student.getCgpa() != null ? student.getCgpa() : 0.0,
                attendances,
                scores,
                skills
        );
    }

    public List<StudentDTO> getLeaderboard(Long departmentId, Long batchId) {
        List<Student> students = studentRepository.findAll();
        if (departmentId != null) {
            students = students.stream()
                    .filter(s -> s.getDepartment() != null && s.getDepartment().getId().equals(departmentId))
                    .collect(Collectors.toList());
        }
        if (batchId != null) {
            students = students.stream()
                    .filter(s -> s.getTrainingBatch() != null && s.getTrainingBatch().getId().equals(batchId))
                    .collect(Collectors.toList());
        }

        return students.stream()
                .map(this::convertToDTO)
                .sorted((s1, s2) -> Double.compare(calculateReadinessScore(s2.getId()), calculateReadinessScore(s1.getId())))
                .collect(Collectors.toList());
    }

    public List<StudentDTO> searchStudents(String query, Double minCgpa, Long departmentId, Long batchId, List<String> skills, Boolean active, Integer maxBacklogs) {
        List<Student> students = studentRepository.findAll();
        return students.stream()
                .filter(s -> {
                    if (query != null && !query.trim().isEmpty()) {
                        String q = query.toLowerCase();
                        String firstName = s.getFirstName() != null ? s.getFirstName() : "";
                        String lastName = s.getLastName() != null ? s.getLastName() : "";
                        boolean matchesName = (firstName + " " + lastName).toLowerCase().contains(q);
                        boolean matchesRoll = s.getRollNumber().toLowerCase().contains(q);
                        if (!matchesName && !matchesRoll) return false;
                    }
                    if (minCgpa != null && (s.getCgpa() == null || s.getCgpa() < minCgpa)) return false;
                    if (departmentId != null && (s.getDepartment() == null || !s.getDepartment().getId().equals(departmentId))) return false;
                    if (batchId != null && (s.getTrainingBatch() == null || !s.getTrainingBatch().getId().equals(batchId))) return false;
                    if (active != null && s.isActive() != active) return false;
                    if (maxBacklogs != null && (s.getBacklogs() == null || s.getBacklogs() > maxBacklogs)) return false;

                    if (skills != null && !skills.isEmpty()) {
                        List<String> studentSkills = studentSkillRepository.findByStudentId(s.getId()).stream()
                                .map(ss -> ss.getSkillName().toLowerCase())
                                .collect(Collectors.toList());
                        for (String skill : skills) {
                            if (!studentSkills.contains(skill.toLowerCase())) return false;
                        }
                    }
                    return true;
                })
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public StudentDTO convertToDTO(Student student) {
        List<String> skills = studentSkillRepository.findByStudentId(student.getId()).stream()
                .map(StudentSkill::getSkillName)
                .collect(Collectors.toList());

        User user = student.getUser();
        return StudentDTO.builder()
                .id(student.getId())
                .rollNumber(student.getRollNumber())
                .firstName(user != null ? user.getFirstName() : null)
                .lastName(user != null ? user.getLastName() : null)
                .fullName(user != null ? user.getFullName() : null)
                .email(user != null ? user.getEmail() : null)
                .phoneNumber(user != null ? user.getPhoneNumber() : null)
                .cgpa(student.getCgpa())
                .resumePath(student.getResumePath())
                .active(student.isActive())
                .backlogs(student.getBacklogs())
                .placementStatus(student.getPlacementStatus())
                .departmentId(student.getDepartment() != null ? student.getDepartment().getId() : null)
                .departmentName(student.getDepartment() != null ? student.getDepartment().getName() : null)
                .departmentCode(student.getDepartment() != null ? student.getDepartment().getCode() : null)
                .batchId(student.getTrainingBatch() != null ? student.getTrainingBatch().getId() : null)
                .batchName(student.getTrainingBatch() != null ? student.getTrainingBatch().getName() : null)
                .skills(skills)
                .build();
    }
}
