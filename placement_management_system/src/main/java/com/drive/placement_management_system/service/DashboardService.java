package com.drive.placement_management_system.service;

import com.drive.placement_management_system.entity.*;
import com.drive.placement_management_system.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final StudentRepository studentRepository;
    private final PlacementStatusRepository placementStatusRepository;
    private final DriveRepository driveRepository;
    private final ApplicationRepository applicationRepository;
    private final PerformanceScoreRepository performanceScoreRepository;
    private final TrainingBatchRepository trainingBatchRepository;
    private final DepartmentRepository departmentRepository;

    public DashboardService(StudentRepository studentRepository,
                            PlacementStatusRepository placementStatusRepository,
                            DriveRepository driveRepository,
                            ApplicationRepository applicationRepository,
                            PerformanceScoreRepository performanceScoreRepository,
                            TrainingBatchRepository trainingBatchRepository,
                            DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.placementStatusRepository = placementStatusRepository;
        this.driveRepository = driveRepository;
        this.applicationRepository = applicationRepository;
        this.performanceScoreRepository = performanceScoreRepository;
        this.trainingBatchRepository = trainingBatchRepository;
        this.departmentRepository = departmentRepository;
    }

    public Map<String, Object> getDashboardStats() {
        long totalStudents = studentRepository.count();
        
        List<Student> students = studentRepository.findAll();
        long placedStudents = students.stream()
                .filter(s -> "PLACED".equalsIgnoreCase(s.getPlacementStatus()))
                .count();
                
        long pendingResults = students.stream()
                .filter(s -> "WAITING_FOR_RESULT".equalsIgnoreCase(s.getPlacementStatus()) || "PENDING".equalsIgnoreCase(s.getPlacementStatus()))
                .count();

        double placementPercentage = totalStudents > 0 ? ((double) placedStudents / totalStudents) * 100.0 : 0.0;

        long upcomingDrives = driveRepository.findAll().stream()
                .filter(d -> "UPCOMING".equalsIgnoreCase(d.getStatus()) || "OPEN".equalsIgnoreCase(d.getStatus()))
                .count();

        // 1. Placement Overview Chart: Months Jan - Jul 2026
        List<String> months = List.of("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul");
        List<Long> placedTrend = new ArrayList<>();
        List<Long> pendingTrend = new ArrayList<>();
        List<Long> rejectedTrend = new ArrayList<>();

        List<Application> allApplications = applicationRepository.findAll();

        for (int i = 0; i < months.size(); i++) {
            final int monthVal = i + 1; // 1 = Jan, 2 = Feb, etc.
            
            long placed = allApplications.stream()
                    .filter(app -> app.getApplyDate() != null && app.getApplyDate().getMonthValue() == monthVal && app.getApplyDate().getYear() == 2026)
                    .filter(app -> "ACCEPTED".equalsIgnoreCase(app.getStatus()))
                    .count();

            long pending = allApplications.stream()
                    .filter(app -> app.getApplyDate() != null && app.getApplyDate().getMonthValue() == monthVal && app.getApplyDate().getYear() == 2026)
                    .filter(app -> "APPLIED".equalsIgnoreCase(app.getStatus()) || "SHORTLISTED".equalsIgnoreCase(app.getStatus()))
                    .count();

            long rejected = allApplications.stream()
                    .filter(app -> app.getApplyDate() != null && app.getApplyDate().getMonthValue() == monthVal && app.getApplyDate().getYear() == 2026)
                    .filter(app -> "REJECTED".equalsIgnoreCase(app.getStatus()))
                    .count();

            placedTrend.add(placed);
            pendingTrend.add(pending);
            rejectedTrend.add(rejected);
        }

        Map<String, Object> placementOverview = new HashMap<>();
        placementOverview.put("months", months);
        placementOverview.put("placed", placedTrend);
        placementOverview.put("pending", pendingTrend);
        placementOverview.put("rejected", rejectedTrend);

        // 2. Department Wise Placement
        List<Department> departments = departmentRepository.findAll();
        List<Map<String, Object>> departmentWise = new ArrayList<>();
        
        // Colors mapping for departments
        Map<String, String> deptColors = Map.of(
            "CSE", "#14b8a6",
            "IT", "#06b6d4",
            "AIDS", "#f59e0b",
            "ECE", "#10b981",
            "EEE", "#8b5cf6"
        );
        String defaultColor = "#6b7280";

        for (Department dept : departments) {
            long deptTotalPlaced = students.stream()
                    .filter(s -> s.getDepartment() != null && s.getDepartment().getId().equals(dept.getId()))
                    .filter(s -> "PLACED".equalsIgnoreCase(s.getPlacementStatus()))
                    .count();

            double percent = placedStudents > 0 ? ((double) deptTotalPlaced / placedStudents) * 100.0 : 0.0;

            Map<String, Object> deptMap = new HashMap<>();
            deptMap.put("name", dept.getCode() != null ? dept.getCode() : dept.getName());
            deptMap.put("count", deptTotalPlaced);
            deptMap.put("percent", Math.round(percent * 10.0) / 10.0);
            deptMap.put("color", deptColors.getOrDefault(dept.getCode(), defaultColor));
            
            departmentWise.add(deptMap);
        }

        // 3. Top Performing Batches (Avg Score)
        List<TrainingBatch> batches = trainingBatchRepository.findAll();
        List<PerformanceScore> allScores = performanceScoreRepository.findAll();
        List<Map<String, Object>> batchPerformance = new ArrayList<>();
        
        // Colors mapping for batches
        List<String> batchColors = List.of("#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4");

        int colorIdx = 0;
        for (TrainingBatch batch : batches) {
            List<Student> batchStudents = students.stream()
                    .filter(s -> s.getTrainingBatch() != null && s.getTrainingBatch().getId().equals(batch.getId()))
                    .collect(Collectors.toList());

            double avgScore = 0.0;
            long scoreCount = 0;
            
            for (Student s : batchStudents) {
                List<PerformanceScore> studentScores = allScores.stream()
                        .filter(ps -> ps.getStudent().getId().equals(s.getId()))
                        .collect(Collectors.toList());
                if (!studentScores.isEmpty()) {
                    avgScore += studentScores.stream().mapToDouble(PerformanceScore::getScore).average().orElse(0.0);
                    scoreCount++;
                }
            }
            
            double finalScore = scoreCount > 0 ? avgScore / scoreCount : 0.0;
            // Fallback if no scores recorded, scale CGPA to score scale (CGPA * 10)
            if (finalScore == 0.0 && !batchStudents.isEmpty()) {
                finalScore = batchStudents.stream()
                        .mapToDouble(s -> s.getCgpa() != null ? s.getCgpa() * 10.0 : 0.0)
                        .average().orElse(0.0);
            }
            // If still 0, provide a sensible baseline default (e.g. 70.0)
            if (finalScore == 0.0) {
                finalScore = 70.0;
            }

            Map<String, Object> batchMap = new HashMap<>();
            batchMap.put("name", batch.getName());
            batchMap.put("score", Math.round(finalScore * 10.0) / 10.0);
            batchMap.put("color", batchColors.get(colorIdx % batchColors.size()));
            colorIdx++;
            
            batchPerformance.add(batchMap);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", totalStudents);
        stats.put("placedStudents", placedStudents);
        stats.put("pendingResults", pendingResults);
        stats.put("placementPercentage", placementPercentage);
        stats.put("upcomingDrives", upcomingDrives);
        stats.put("placementOverview", placementOverview);
        stats.put("departmentWise", departmentWise);
        stats.put("batchPerformance", batchPerformance);

        return stats;
    }
}
