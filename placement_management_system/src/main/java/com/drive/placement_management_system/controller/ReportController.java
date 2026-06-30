package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.dto.ShortlistDTO;
import com.drive.placement_management_system.service.ExcelService;
import com.drive.placement_management_system.service.PdfService;
import com.drive.placement_management_system.service.ShortlistingService;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayInputStream;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasRole('ADMIN')")
public class ReportController {

    private final ShortlistingService shortlistingService;
    private final PdfService pdfService;
    private final ExcelService excelService;

    public ReportController(ShortlistingService shortlistingService, PdfService pdfService, ExcelService excelService) {
        this.shortlistingService = shortlistingService;
        this.pdfService = pdfService;
        this.excelService = excelService;
    }

    @GetMapping("/drive/{driveId}/pdf")
    public ResponseEntity<InputStreamResource> downloadShortlistPdf(
            @PathVariable Long driveId,
            @RequestParam(required = false) Integer limit,
            @RequestParam(required = false) java.util.List<Long> excludedIds) {
        ShortlistDTO shortlist = shortlistingService.shortlistStudentsForDrive(driveId, limit);
        if (excludedIds != null && !excludedIds.isEmpty()) {
            java.util.List<com.drive.placement_management_system.dto.StudentDTO> filtered = shortlist.getShortlistedStudents().stream()
                    .filter(s -> !excludedIds.contains(s.getId()))
                    .collect(java.util.stream.Collectors.toList());
            shortlist.setShortlistedStudents(filtered);
        }
        ByteArrayInputStream pdfStream = pdfService.generateShortlistPdf(shortlist);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "inline; filename=shortlist_drive_" + driveId + ".pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(pdfStream));
    }

    @GetMapping("/drive/{driveId}/excel")
    public ResponseEntity<InputStreamResource> downloadShortlistExcel(
            @PathVariable Long driveId,
            @RequestParam(required = false) Integer limit,
            @RequestParam(required = false) java.util.List<Long> excludedIds) {
        ShortlistDTO shortlist = shortlistingService.shortlistStudentsForDrive(driveId, limit);
        if (excludedIds != null && !excludedIds.isEmpty()) {
            java.util.List<com.drive.placement_management_system.dto.StudentDTO> filtered = shortlist.getShortlistedStudents().stream()
                    .filter(s -> !excludedIds.contains(s.getId()))
                    .collect(java.util.stream.Collectors.toList());
            shortlist.setShortlistedStudents(filtered);
        }
        ByteArrayInputStream excelStream = excelService.generateShortlistExcel(shortlist);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=shortlist_drive_" + driveId + ".xlsx");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(new InputStreamResource(excelStream));
    }
}
