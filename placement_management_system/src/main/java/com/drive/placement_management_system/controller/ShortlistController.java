package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.dto.ShortlistDTO;
import com.drive.placement_management_system.service.ShortlistingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/shortlists")
@PreAuthorize("hasRole('ADMIN')")
public class ShortlistController {

    private final ShortlistingService shortlistingService;

    public ShortlistController(ShortlistingService shortlistingService) {
        this.shortlistingService = shortlistingService;
    }

    @GetMapping("/drive/{driveId}")
    public ResponseEntity<ShortlistDTO> getShortlistForDrive(
            @PathVariable Long driveId,
            @RequestParam(required = false) Integer limit) {
        ShortlistDTO shortlist = shortlistingService.shortlistStudentsForDrive(driveId, limit);
        return ResponseEntity.ok(shortlist);
    }

    @PostMapping("/drive/{driveId}/notify")
    public ResponseEntity<String> notifyShortlistedStudents(
            @PathVariable Long driveId,
            @RequestParam(required = false) Integer limit) {
        shortlistingService.sendNotificationsForDrive(driveId, limit);
        return ResponseEntity.ok("Notifications sent successfully.");
    }
}
