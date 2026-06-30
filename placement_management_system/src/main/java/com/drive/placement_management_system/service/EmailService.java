package com.drive.placement_management_system.service;

import com.drive.placement_management_system.entity.Notification;
import com.drive.placement_management_system.repository.NotificationRepository;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final NotificationRepository notificationRepository;

    public EmailService(JavaMailSender mailSender, NotificationRepository notificationRepository) {
        this.mailSender = mailSender;
        this.notificationRepository = notificationRepository;
    }

    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email via SMTP: " + e.getMessage());
        }

        Notification log = Notification.builder()
                .recipientEmail(to)
                .title(subject)
                .message(body)
                .sentDate(LocalDateTime.now())
                .isRead(false)
                .build();
        notificationRepository.save(log);
    }
}
