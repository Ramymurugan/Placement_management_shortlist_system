package com.drive.placement_management_system.service;

import com.drive.placement_management_system.dto.DriveDTO;
import com.drive.placement_management_system.entity.Application;
import com.drive.placement_management_system.entity.Company;
import com.drive.placement_management_system.entity.PlacementDrive;
import com.drive.placement_management_system.entity.Student;
import com.drive.placement_management_system.exception.BadRequestException;
import com.drive.placement_management_system.exception.ResourceNotFoundException;
import com.drive.placement_management_system.repository.ApplicationRepository;
import com.drive.placement_management_system.repository.CompanyRepository;
import com.drive.placement_management_system.repository.DriveRepository;
import com.drive.placement_management_system.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DriveService {

    private final DriveRepository driveRepository;
    private final CompanyRepository companyRepository;
    private final StudentRepository studentRepository;
    private final ApplicationRepository applicationRepository;
    private final com.drive.placement_management_system.repository.OfferHistoryRepository offerHistoryRepository;

    public DriveService(DriveRepository driveRepository,
                        CompanyRepository companyRepository,
                        StudentRepository studentRepository,
                        ApplicationRepository applicationRepository,
                        com.drive.placement_management_system.repository.OfferHistoryRepository offerHistoryRepository) {
        this.driveRepository = driveRepository;
        this.companyRepository = companyRepository;
        this.studentRepository = studentRepository;
        this.applicationRepository = applicationRepository;
        this.offerHistoryRepository = offerHistoryRepository;
    }

    public DriveDTO scheduleDrive(DriveDTO dto) {
        Company company = companyRepository.findById(dto.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        java.util.Optional<PlacementDrive> existingDrive = driveRepository.findByCompanyIdAndTitleIgnoreCase(dto.getCompanyId(), dto.getTitle());
        PlacementDrive driveToSave;
        if (existingDrive.isPresent()) {
            driveToSave = existingDrive.get();
            driveToSave.setJobDescription(dto.getJobDescription());
            driveToSave.setDriveDate(dto.getDriveDate());
            driveToSave.setMinimumCgpa(dto.getMinimumCgpa());
            driveToSave.setPackageAmount(dto.getPackageAmount());
            driveToSave.setLocation(dto.getLocation());
            driveToSave.setStatus("UPCOMING");
        } else {
            driveToSave = PlacementDrive.builder()
                    .company(company)
                    .title(dto.getTitle())
                    .jobDescription(dto.getJobDescription())
                    .driveDate(dto.getDriveDate())
                    .minimumCgpa(dto.getMinimumCgpa())
                    .packageAmount(dto.getPackageAmount())
                    .location(dto.getLocation())
                    .status("UPCOMING")
                    .build();
        }

        PlacementDrive saved = driveRepository.save(driveToSave);
        return convertToDTO(saved);
    }

    public DriveDTO getDriveById(Long id) {
        PlacementDrive drive = driveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Placement Drive not found"));
        return convertToDTO(drive);
    }

    public List<DriveDTO> getAllDrives() {
        return driveRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public void applyForDrive(Long studentId, Long driveId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        PlacementDrive drive = driveRepository.findById(driveId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement Drive not found"));

        if (student.getCgpa() < drive.getMinimumCgpa()) {
            throw new BadRequestException("You do not meet the minimum CGPA eligibility requirement of " + drive.getMinimumCgpa());
        }

        if (applicationRepository.findByStudentIdAndPlacementDriveId(studentId, driveId).isPresent()) {
            throw new BadRequestException("You have already applied for this drive");
        }

        Application application = Application.builder()
                .student(student)
                .placementDrive(drive)
                .applyDate(LocalDate.now())
                .status("APPLIED")
                .build();

        applicationRepository.save(application);
    }

    public List<Application> getApplicationsForDrive(Long driveId) {
        return applicationRepository.findByPlacementDriveId(driveId);
    }

    public void updateApplicationStatus(Long appId, String status) {
        Application app = applicationRepository.findById(appId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        app.setStatus(status);

        Student student = app.getStudent();
        if ("PLACED".equalsIgnoreCase(status) || "SELECTED".equalsIgnoreCase(status)) {
            student.setPlacementStatus("PLACED");
        } else if ("PENDING".equalsIgnoreCase(status) || "PENDING RESULT".equalsIgnoreCase(status) || "PENDING_RESULT".equalsIgnoreCase(status)) {
            student.setPlacementStatus("PENDING");
        } else if ("REJECTED".equalsIgnoreCase(status)) {
            student.setPlacementStatus("UNPLACED");
        }
        studentRepository.save(student);

        // If status becomes PLACED, record offer history
        if ("PLACED".equalsIgnoreCase(status)) {
            List<com.drive.placement_management_system.entity.OfferHistory> existingOffers = offerHistoryRepository.findByStudentId(student.getId());
            boolean hasOffer = existingOffers.stream()
                    .anyMatch(o -> o.getCompany().getId().equals(app.getPlacementDrive().getCompany().getId()));
            if (!hasOffer) {
                com.drive.placement_management_system.entity.OfferHistory offer = com.drive.placement_management_system.entity.OfferHistory.builder()
                        .student(student)
                        .company(app.getPlacementDrive().getCompany())
                        .packageAmount(app.getPlacementDrive().getPackageAmount() != null ? app.getPlacementDrive().getPackageAmount() : 4.0)
                        .offerDate(LocalDate.now())
                        .status("ACCEPTED")
                        .build();
                offerHistoryRepository.save(offer);
            }
        }

        applicationRepository.save(app);
    }

    public DriveDTO convertToDTO(PlacementDrive drive) {
        return DriveDTO.builder()
                .id(drive.getId())
                .companyId(drive.getCompany().getId())
                .companyName(drive.getCompany().getName())
                .title(drive.getTitle())
                .jobDescription(drive.getJobDescription())
                .driveDate(drive.getDriveDate())
                .minimumCgpa(drive.getMinimumCgpa())
                .packageAmount(drive.getPackageAmount())
                .location(drive.getLocation())
                .status(drive.getStatus())
                .build();
    }
}
