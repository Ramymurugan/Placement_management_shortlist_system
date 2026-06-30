package com.drive.placement_management_system.util;

import com.drive.placement_management_system.dto.StudentDTO;
import com.drive.placement_management_system.exception.BadRequestException;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

@Component
public class ExcelReader {

    public List<StudentDTO> readStudentExcel(MultipartFile file) {
        List<StudentDTO> students = new ArrayList<>();
        try (InputStream is = file.getInputStream();
             Workbook workbook = WorkbookFactory.create(is)) {

            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rows = sheet.iterator();

            int rowNumber = 0;
            while (rows.hasNext()) {
                Row currentRow = rows.next();

                // Skip header row
                if (rowNumber == 0) {
                    rowNumber++;
                    continue;
                }

                StudentDTO student = new StudentDTO();
                int cellIdx = 0;
                
                // Read up to 7 columns
                for (int i = 0; i < 7; i++) {
                    Cell currentCell = currentRow.getCell(i, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);
                    switch (cellIdx) {
                        case 0:
                            student.setRollNumber(getCellValueAsString(currentCell));
                            break;
                        case 1:
                            student.setFirstName(getCellValueAsString(currentCell));
                            break;
                        case 2:
                            student.setLastName(getCellValueAsString(currentCell));
                            break;
                        case 3:
                            student.setEmail(getCellValueAsString(currentCell));
                            break;
                        case 4:
                            student.setPhoneNumber(getCellValueAsString(currentCell));
                            break;
                        case 5:
                            if (currentCell.getCellType() == CellType.NUMERIC) {
                                student.setCgpa(currentCell.getNumericCellValue());
                            } else {
                                try {
                                    student.setCgpa(Double.parseDouble(getCellValueAsString(currentCell)));
                                } catch (Exception e) {
                                    student.setCgpa(0.0);
                                }
                            }
                            break;
                        case 6:
                            student.setDepartmentName(getCellValueAsString(currentCell)); // code or name
                            break;
                        default:
                            break;
                    }
                    cellIdx++;
                }
                if (student.getRollNumber() != null && !student.getRollNumber().trim().isEmpty()) {
                    students.add(student);
                }
            }

        } catch (Exception e) {
            throw new BadRequestException("Failed to parse Excel file: " + e.getMessage());
        }
        return students;
    }

    private String getCellValueAsString(Cell cell) {
        if (cell == null) {
            return "";
        }
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue().trim();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getDateCellValue().toString();
                }
                // Avoid scientific notation for roll numbers/phones
                double numericValue = cell.getNumericCellValue();
                if (numericValue == (long) numericValue) {
                    return String.valueOf((long) numericValue);
                }
                return String.valueOf(numericValue);
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                try {
                    return cell.getStringCellValue().trim();
                } catch (Exception e) {
                    return String.valueOf(cell.getNumericCellValue());
                }
            default:
                return "";
        }
    }
}
