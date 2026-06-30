package com.drive.placement_management_system.controller;

import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.service.ExcelService;
import com.drive.placement_management_system.service.StudentService;
import com.drive.placement_management_system.util.ResumeUploadUtil;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    private final ResumeUploadUtil resumeUploadUtil;
    private final StudentService studentService;
    private final ExcelService excelService;

    public FileUploadController(ResumeUploadUtil resumeUploadUtil,
                                StudentService studentService,
                                ExcelService excelService) {
        this.resumeUploadUtil = resumeUploadUtil;
        this.studentService = studentService;
        this.excelService = excelService;
    }

    @PostMapping("/upload-resume")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> uploadResume(@RequestParam("file") MultipartFile file,
                                               @RequestParam("studentId") Long studentId) {
        StudentDTO student = studentService.getStudentById(studentId);
        String path = resumeUploadUtil.uploadResume(file, student.getRollNumber());
        
        student.setResumePath(path);
        studentService.updateStudentProfile(studentId, student);

        return ResponseEntity.ok("Resume uploaded successfully at: " + path);
    }

    @PostMapping("/import-excel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<StudentDTO>> importStudents(@RequestParam("file") MultipartFile file,
                                                           @RequestParam("batchId") Long batchId) {
        List<StudentDTO> registered = excelService.importStudents(file, batchId);
        return ResponseEntity.ok(registered);
    }

    @GetMapping("/download")
    public ResponseEntity<Resource> downloadFile(@RequestParam String filePath) {
        try {
            Path file = Paths.get(filePath);
            Resource resource = new UrlResource(file.toUri());

            if (resource.exists() || resource.isReadable()) {
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                        .contentType(MediaType.APPLICATION_OCTET_STREAM)
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
