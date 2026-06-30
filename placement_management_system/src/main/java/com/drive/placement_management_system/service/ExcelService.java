package com.drive.placement_management_system.service;

import com.drive.placement_management_system.dto.ShortlistDTO;
import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.entity.Department;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.DepartmentRepository;
import com.drive.placement_management_system.util.ExcelReader;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class ExcelService {

    private final ExcelReader excelReader;
    private final StudentService studentService;
    private final DepartmentRepository departmentRepository;

    public ExcelService(ExcelReader excelReader,
                        StudentService studentService,
                        DepartmentRepository departmentRepository) {
        this.excelReader = excelReader;
        this.studentService = studentService;
        this.departmentRepository = departmentRepository;
    }

    public List<StudentDTO> importStudents(MultipartFile file, Long defaultBatchId) {
        List<StudentDTO> importedList = excelReader.readStudentExcel(file);
        List<StudentDTO> registeredList = new ArrayList<>();

        for (StudentDTO dto : importedList) {
            Department department = departmentRepository.findByCode(dto.getDepartmentName())
                    .orElseGet(() -> departmentRepository.findByName(dto.getDepartmentName())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found for matching: " + dto.getDepartmentName())));
            
            dto.setDepartmentId(department.getId());
            dto.setBatchId(defaultBatchId);

            StudentDTO registered = studentService.registerStudent(dto);
            registeredList.add(registered);
        }

        return registeredList;
    }

    public ByteArrayInputStream generateShortlistExcel(ShortlistDTO shortlist) {
        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Shortlisted Students");

            CellStyle headerStyle = workbook.createCellStyle();
            Font font = workbook.createFont();
            font.setBold(true);
            headerStyle.setFont(font);

            Row infoRow = sheet.createRow(0);
            infoRow.createCell(0).setCellValue("Drive: " + shortlist.getDriveTitle() + " | Company: " + shortlist.getCompanyName());

            Row headerRow = sheet.createRow(2);
            String[] headers = {"Roll Number", "CGPA", "Department", "Placement Status"};

            for (int col = 0; col < headers.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(headers[col]);
                cell.setCellStyle(headerStyle);
            }

            int rowIdx = 3;
            for (StudentDTO student : shortlist.getShortlistedStudents()) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(student.getRollNumber() != null ? student.getRollNumber() : "");
                row.createCell(1).setCellValue(student.getCgpa() != null ? student.getCgpa() : 0.0);
                row.createCell(2).setCellValue(student.getDepartmentName() != null ? student.getDepartmentName() : "");
                row.createCell(3).setCellValue(student.getPlacementStatus() != null ? student.getPlacementStatus() : "");
            }

            for (int col = 0; col < headers.length; col++) {
                sheet.autoSizeColumn(col);
            }

            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        } catch (IOException e) {
            throw new RuntimeException("Failed to generate Excel file: " + e.getMessage());
        }
    }
}
