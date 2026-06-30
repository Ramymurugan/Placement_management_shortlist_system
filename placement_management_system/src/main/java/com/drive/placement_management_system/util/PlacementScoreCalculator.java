package com.drive.placement_management_system.util;

import com.drive.placement_management_system.entity.Attendance;
import com.drive.placement_management_system.entity.PerformanceScore;
import com.drive.placement_management_system.entity.StudentSkill;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PlacementScoreCalculator {

    public double calculateScore(double cgpa, List<Attendance> attendances, List<PerformanceScore> scores, List<StudentSkill> skills) {
        double cgpaScore = Math.min(10.0, Math.max(0.0, cgpa)) * 4.0;

        double testScoreTotal = 0.0;
        double weightSum = 0.0;
        for (PerformanceScore ps : scores) {
            if (ps.getMaxScore() > 0) {
                double pct = ps.getScore() / ps.getMaxScore();
                testScoreTotal += pct * ps.getWeightage();
                weightSum += ps.getWeightage();
            }
        }
        double performanceComp = 0.0;
        if (weightSum > 0) {
            performanceComp = (testScoreTotal / weightSum) * 30.0;
        } else if (!scores.isEmpty()) {
            double sumPct = 0.0;
            for (PerformanceScore ps : scores) {
                if (ps.getMaxScore() > 0) {
                    sumPct += ps.getScore() / ps.getMaxScore();
                }
            }
            performanceComp = (sumPct / scores.size()) * 30.0;
        }

        double attendanceComp = 0.0;
        if (attendances != null && !attendances.isEmpty()) {
            long presentCount = attendances.stream()
                    .filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus()))
                    .count();
            double pct = (double) presentCount / attendances.size();
            attendanceComp = pct * 20.0;
        }

        double skillsComp = 0.0;
        if (skills != null) {
            skillsComp = Math.min(10.0, skills.size() * 2.0);
        }

        return cgpaScore + performanceComp + attendanceComp + skillsComp;
    }
}
