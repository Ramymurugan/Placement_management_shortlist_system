package com.drive.placement_management_system.service;

import com.drive.placement_management_system.dto.ShortlistDTO;
import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.entity.*;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ShortlistingService {

    private final DriveRepository driveRepository;
    private final StudentRepository studentRepository;
    private final CompanyDepartmentRepository companyDepartmentRepository;
    private final CompanySkillRepository companySkillRepository;
    private final CompanyBatchPriorityRepository companyBatchPriorityRepository;
    private final AttendanceRepository attendanceRepository;
    private final StudentService studentService;
    private final EmailService emailService;

    public ShortlistingService(DriveRepository driveRepository,
                               StudentRepository studentRepository,
                               CompanyDepartmentRepository companyDepartmentRepository,
                               CompanySkillRepository companySkillRepository,
                               CompanyBatchPriorityRepository companyBatchPriorityRepository,
                               AttendanceRepository attendanceRepository,
                               StudentService studentService,
                               EmailService emailService) {
        this.driveRepository = driveRepository;
        this.studentRepository = studentRepository;
        this.companyDepartmentRepository = companyDepartmentRepository;
        this.companySkillRepository = companySkillRepository;
        this.companyBatchPriorityRepository = companyBatchPriorityRepository;
        this.attendanceRepository = attendanceRepository;
        this.studentService = studentService;
        this.emailService = emailService;
    }

    public ShortlistDTO shortlistStudentsForDrive(Long driveId) {
        return shortlistStudentsForDrive(driveId, null);
    }

    public ShortlistDTO shortlistStudentsForDrive(Long driveId, Integer limit) {
        PlacementDrive drive = driveRepository.findById(driveId)
                .orElseThrow(() -> new ResourceNotFoundException("Drive not found"));

        Company company = drive.getCompany();

        // 1. Get eligibility rules
        double minCgpa = (company.getMinCgpa() != null) ? company.getMinCgpa() : drive.getMinimumCgpa();
        int backlogsAllowed = (company.getBacklogsAllowed() != null) ? company.getBacklogsAllowed() : 0;
        double minAttendancePct = (company.getMinAttendancePercentage() != null) ? company.getMinAttendancePercentage() : 0.0;

        // 2. Get eligible departments
        List<Long> eligibleDeptIds = companyDepartmentRepository.findByCompanyId(company.getId()).stream()
                .map(cd -> cd.getDepartment().getId())
                .collect(Collectors.toList());

        // 3. Get required skills
        List<String> requiredSkills = companySkillRepository.findByCompanyId(company.getId()).stream()
                .map(cs -> cs.getSkillName().toLowerCase())
                .collect(Collectors.toList());

        // 4. Get batch priorities
        Map<Long, Integer> batchPriorities = companyBatchPriorityRepository.findByCompanyId(company.getId()).stream()
                .collect(Collectors.toMap(
                        cbp -> cbp.getTrainingBatch().getId(),
                        CompanyBatchPriority::getPriority,
                        (existing, replacement) -> existing
                ));

        // 5. Fetch all students
        List<Student> allStudents = studentRepository.findAll();
        List<Student> qualifiedStudents = new ArrayList<>();

        System.out.println("DEBUG: Shortlisting for drive " + drive.getTitle() + ", minCgpa=" + minCgpa + ", backlogs=" + backlogsAllowed + ", minAttendance=" + minAttendancePct + ", requiredSkills=" + requiredSkills);
        for (Student student : allStudents) {
            if (!student.isActive()) {
                System.out.println("DEBUG student " + student.getRollNumber() + " skipped: inactive");
                continue;
            }

            // CGPA check
            if (student.getCgpa() == null || student.getCgpa() < minCgpa) {
                System.out.println("DEBUG student " + student.getRollNumber() + " skipped: cgpa " + student.getCgpa() + " < " + minCgpa);
                continue;
            }

            // Backlog check
            if (student.getBacklogs() != null && student.getBacklogs() > backlogsAllowed) {
                System.out.println("DEBUG student " + student.getRollNumber() + " skipped: backlogs " + student.getBacklogs() + " > " + backlogsAllowed);
                continue;
            }

            // Department restriction
            if (!eligibleDeptIds.isEmpty() && student.getDepartment() != null) {
                if (!eligibleDeptIds.contains(student.getDepartment().getId())) {
                    System.out.println("DEBUG student " + student.getRollNumber() + " skipped: department " + student.getDepartment().getId() + " not in " + eligibleDeptIds);
                    continue;
                }
            }

            // Attendance check
            if (minAttendancePct > 0.0) {
                List<Attendance> attendances = attendanceRepository.findByStudentId(student.getId());
                if (!attendances.isEmpty()) {
                    long presentCount = attendances.stream()
                            .filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus()))
                            .count();
                    double attPct = ((double) presentCount / attendances.size()) * 100.0;
                    if (attPct < minAttendancePct) {
                        System.out.println("DEBUG student " + student.getRollNumber() + " skipped: attendance " + attPct + "% < " + minAttendancePct + "%");
                        continue;
                    }
                } else {
                    System.out.println("DEBUG student " + student.getRollNumber() + " skipped: no attendance data, but minAttendancePct=" + minAttendancePct);
                    continue;
                }
            }

            // Placement status logic
            // Exclude placed students completely from the eligible shortlist list
            if ("PLACED".equalsIgnoreCase(student.getPlacementStatus())) {
                System.out.println("DEBUG student " + student.getRollNumber() + " skipped: student is already placed");
                continue;
            }

            StudentDTO studentDTO = studentService.convertToDTO(student);

            // Required skills check
            if (!requiredSkills.isEmpty()) {
                List<String> studentSkills = studentDTO.getSkills().stream()
                        .map(String::toLowerCase)
                        .collect(Collectors.toList());
                boolean hasAllSkills = studentSkills.containsAll(requiredSkills);
                if (!hasAllSkills) {
                    System.out.println("DEBUG student " + student.getRollNumber() + " skipped: missing required skills. Required: " + requiredSkills + ", Student has: " + studentSkills);
                    continue;
                }
            }

            System.out.println("DEBUG student " + student.getRollNumber() + " matches drive criteria successfully!");
            qualifiedStudents.add(student);
        }

        if (qualifiedStudents.isEmpty()) {
            System.out.println("DEBUG: Strict shortlisting returned 0 students. Falling back to relaxed academic shortlisting (CGPA & Backlogs & Dept)...");
            for (Student student : allStudents) {
                if (!student.isActive()) continue;
                if (student.getCgpa() == null || student.getCgpa() < minCgpa) continue;
                if (student.getBacklogs() != null && student.getBacklogs() > backlogsAllowed) continue;
                if (!eligibleDeptIds.isEmpty() && student.getDepartment() != null) {
                    if (!eligibleDeptIds.contains(student.getDepartment().getId())) {
                        continue;
                    }
                }
                if ("PLACED".equalsIgnoreCase(student.getPlacementStatus())) {
                    continue;
                }
                qualifiedStudents.add(student);
            }
        }

        // 6. Priority-based Sorting
        // Sort first by batch priority (ascending - lower number = higher priority), then by readiness score (descending)
        List<StudentDTO> sortedShortlist = qualifiedStudents.stream()
                .map(studentService::convertToDTO)
                .sorted((s1, s2) -> {
                    int p1 = batchPriorities.getOrDefault(s1.getBatchId(), Integer.MAX_VALUE);
                    int p2 = batchPriorities.getOrDefault(s2.getBatchId(), Integer.MAX_VALUE);
                    if (p1 != p2) {
                        return Integer.compare(p1, p2);
                    }
                    double rs1 = studentService.calculateReadinessScore(s1.getId());
                    double rs2 = studentService.calculateReadinessScore(s2.getId());
                    return Double.compare(rs2, rs1);
                })
                .collect(Collectors.toList());

        if (limit != null && limit > 0 && limit < sortedShortlist.size()) {
            sortedShortlist = sortedShortlist.subList(0, limit);
        }

        return ShortlistDTO.builder()
                .driveId(driveId)
                .driveTitle(drive.getTitle())
                .companyName(company.getName())
                .shortlistedStudents(sortedShortlist)
                .build();
     }

     public void sendNotificationsForDrive(Long driveId) {
         sendNotificationsForDrive(driveId, null);
     }

     public void sendNotificationsForDrive(Long driveId, Integer limit) {
         ShortlistDTO shortlist = shortlistStudentsForDrive(driveId, limit);
         PlacementDrive drive = driveRepository.findById(driveId)
                 .orElseThrow(() -> new ResourceNotFoundException("Drive not found"));

         for (StudentDTO student : shortlist.getShortlistedStudents()) {
             if (student.getEmail() == null || student.getEmail().trim().isEmpty()) continue;

             String subject = "Shortlisted for " + shortlist.getCompanyName() + " Drive";
             String body = String.format("Dear %s,\n\n" +
                     "Congratulations! You have been shortlisted for the upcoming placement drive for %s (%s) scheduled on %s.\n\n" +
                     "Key requirements met:\n" +
                     "- CGPA: %.2f\n" +
                     "- No active backlogs\n\n" +
                     "Please prepare your resume and visit the portal to verify your application status.\n\n" +
                     "Best regards,\n" +
                     "Placement Office Team",
                     student.getFullName() != null ? student.getFullName() : student.getFirstName(),
                     shortlist.getCompanyName(), drive.getTitle(), drive.getDriveDate(),
                     student.getCgpa());

             emailService.sendEmail(student.getEmail(), subject, body);
         }
     }
}
