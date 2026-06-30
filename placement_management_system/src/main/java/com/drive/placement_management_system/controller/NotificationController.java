package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.entity.Notification;
import com.drive.placement_management_system.repository.NotificationRepository;
import com.drive.placement_management_system.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    public NotificationController(NotificationRepository notificationRepository, EmailService emailService) {
        this.notificationRepository = notificationRepository;
        this.emailService = emailService;
    }

    @PostMapping("/send")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> sendNotification(@RequestParam String recipientEmail,
                                                   @RequestParam String subject,
                                                   @RequestParam String body) {
        emailService.sendEmail(recipientEmail, subject, body);
        return ResponseEntity.ok("Notification sent and logged.");
    }

    @GetMapping("/recipient")
    public ResponseEntity<List<Notification>> getNotifications(@RequestParam String email) {
        return ResponseEntity.ok(notificationRepository.findByRecipientEmailOrderBySentDateDesc(email));
    }
}
