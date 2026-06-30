package com.drive.placement_management_system.service;

import com.drive.placement_management_system.dto.ShortlistDTO;
import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.util.PdfGenerator;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.List;

@Service
public class PdfService {

    private final PdfGenerator pdfGenerator;

    public PdfService(PdfGenerator pdfGenerator) {
        this.pdfGenerator = pdfGenerator;
    }

    public ByteArrayInputStream generateShortlistPdf(ShortlistDTO shortlist) {
        String title = "Shortlisted Students for " + shortlist.getCompanyName() + " - Drive: " + shortlist.getDriveTitle();
        
        List<String> headers = List.of("Roll Number", "CGPA", "Department");
        
        List<List<String>> rows = new ArrayList<>();
        for (StudentDTO student : shortlist.getShortlistedStudents()) {
            rows.add(List.of(
                    student.getRollNumber() != null ? student.getRollNumber() : "",
                    student.getCgpa() != null ? String.valueOf(student.getCgpa()) : "",
                    student.getDepartmentName() != null ? student.getDepartmentName() : ""
            ));
        }

        return pdfGenerator.generateTablePdf(title, headers, rows);
    }
}
