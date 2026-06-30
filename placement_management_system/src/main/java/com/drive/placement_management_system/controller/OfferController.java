package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.entity.Company;
import com.drive.placement_management_system.entity.Notification;
import com.drive.placement_management_system.entity.OfferHistory;
import com.drive.placement_management_system.entity.Student;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.CompanyRepository;
import com.drive.placement_management_system.repository.NotificationRepository;
import com.drive.placement_management_system.repository.OfferHistoryRepository;
import com.drive.placement_management_system.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final OfferHistoryRepository offerHistoryRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final NotificationRepository notificationRepository;

    public OfferController(OfferHistoryRepository offerHistoryRepository,
                           StudentRepository studentRepository,
                           CompanyRepository companyRepository,
                           NotificationRepository notificationRepository) {
        this.offerHistoryRepository = offerHistoryRepository;
        this.studentRepository = studentRepository;
        this.companyRepository = companyRepository;
        this.notificationRepository = notificationRepository;
    }

    @PostMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OfferHistory> recordOffer(@PathVariable Long studentId,
                                                    @RequestParam Long companyId,
                                                    @RequestParam Double packageAmount,
                                                    @RequestParam(required = false) String offerLetterPath) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        OfferHistory offer = OfferHistory.builder()
                .student(student)
                .company(company)
                .packageAmount(packageAmount)
                .offerLetterPath(offerLetterPath)
                .offerDate(LocalDate.now())
                .status("OFFERED")
                .build();

        OfferHistory saved = offerHistoryRepository.save(offer);

        // Send selection notification
        String title = "Congratulations! Selected at " + company.getName();
        String message = "Dear " + student.getUser().getFullName() + ",\n\n" +
                "We are thrilled to inform you that you have been selected for a placement offer at " + company.getName() + "!\n\n" +
                "Company Details:\n" +
                "- Name: " + company.getName() + "\n" +
                "- Industry: " + company.getIndustry() + "\n" +
                "- Package: " + packageAmount + " LPA\n" +
                "- Contact: " + company.getContactEmail() + "\n" +
                "- Website: " + company.getWebsite() + "\n\n" +
                "Please check your registered email or contact the placement coordinator for further steps.";

        Notification notification = Notification.builder()
                .recipientEmail(student.getEmail())
                .title(title)
                .message(message)
                .sentDate(LocalDateTime.now())
                .isRead(false)
                .build();
        notificationRepository.save(notification);

        // Also update student status
        student.setPlacementStatus("PLACED");
        studentRepository.save(student);

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<OfferHistory>> getStudentOffers(@PathVariable Long studentId) {
        return ResponseEntity.ok(offerHistoryRepository.findByStudentId(studentId));
    }

    @GetMapping
    public ResponseEntity<List<java.util.Map<String, Object>>> getAllOffers() {
        List<OfferHistory> offers = offerHistoryRepository.findAll();
        List<java.util.Map<String, Object>> response = new java.util.ArrayList<>();
        for (OfferHistory offer : offers) {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", offer.getId());
            map.put("rollNumber", offer.getStudent().getRollNumber());
            map.put("name", offer.getStudent().getUser().getFullName());
            map.put("company", offer.getCompany().getName());
            map.put("packageLpa", offer.getPackageAmount());
            map.put("offerDate", offer.getOfferDate().toString());
            map.put("status", offer.getStatus());
            response.add(map);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OfferHistory> addOffer(@RequestBody java.util.Map<String, Object> body) {
        String rollNumber = (String) body.get("rollNumber");
        String companyName = (String) body.get("company");
        Double packageLpa = Double.valueOf(body.get("packageLpa").toString());
        String status = (String) body.get("status");
        String dateStr = (String) body.get("offerDate");
        LocalDate date = dateStr != null ? LocalDate.parse(dateStr) : LocalDate.now();

        Student student = studentRepository.findByRollNumber(rollNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Company company = companyRepository.findAll().stream()
                .filter(c -> c.getName().equalsIgnoreCase(companyName))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        OfferHistory offer = OfferHistory.builder()
                .student(student)
                .company(company)
                .packageAmount(packageLpa)
                .offerDate(date)
                .status(status != null ? status : "Pending")
                .build();

        OfferHistory saved = offerHistoryRepository.save(offer);

        // Send selection notification and update student status if status is Accepted, Offered or Placed
        if ("Accepted".equalsIgnoreCase(status) || "Offered".equalsIgnoreCase(status) || "Placed".equalsIgnoreCase(status)) {
            student.setPlacementStatus("PLACED");
            studentRepository.save(student);

            String title = "Congratulations! Selected at " + company.getName();
            String message = "Dear " + student.getUser().getFullName() + ",\n\n" +
                    "We are thrilled to inform you that you have been selected for a placement offer at " + company.getName() + "!\n\n" +
                    "Company Details:\n" +
                    "- Name: " + company.getName() + "\n" +
                    "- Industry: " + company.getIndustry() + "\n" +
                    "- Package: " + packageLpa + " LPA\n" +
                    "- Contact: " + company.getContactEmail() + "\n" +
                    "- Website: " + company.getWebsite() + "\n\n" +
                    "Please check your registered email or contact the placement coordinator for further steps.";

            Notification notification = Notification.builder()
                    .recipientEmail(student.getEmail())
                    .title(title)
                    .message(message)
                    .sentDate(LocalDateTime.now())
                    .isRead(false)
                    .build();
            notificationRepository.save(notification);
        }

        return ResponseEntity.ok(saved);
    }
}
