package com.drive.placement_management_system;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.drive.placement_management_system.entity.User;
import com.drive.placement_management_system.entity.Role;
import com.drive.placement_management_system.entity.Department;
import com.drive.placement_management_system.entity.TrainingBatch;
import com.drive.placement_management_system.entity.Student;
import com.drive.placement_management_system.entity.Company;
import com.drive.placement_management_system.entity.CompanyDepartment;
import com.drive.placement_management_system.entity.CompanySkill;
import com.drive.placement_management_system.entity.CompanyBatchPriority;
import com.drive.placement_management_system.entity.PlacementDrive;
import com.drive.placement_management_system.entity.Application;
import com.drive.placement_management_system.entity.OfferHistory;
import com.drive.placement_management_system.entity.Attendance;
import com.drive.placement_management_system.entity.StudentSkill;
import com.drive.placement_management_system.entity.StudentProject;
import com.drive.placement_management_system.entity.Notification;
import com.drive.placement_management_system.entity.PerformanceScore;
import com.drive.placement_management_system.repository.UserRepository;
import com.drive.placement_management_system.repository.RoleRepository;
import com.drive.placement_management_system.repository.DepartmentRepository;
import com.drive.placement_management_system.repository.TrainingBatchRepository;
import com.drive.placement_management_system.repository.StudentRepository;
import com.drive.placement_management_system.repository.CompanyRepository;
import com.drive.placement_management_system.repository.CompanyDepartmentRepository;
import com.drive.placement_management_system.repository.CompanySkillRepository;
import com.drive.placement_management_system.repository.CompanyBatchPriorityRepository;
import com.drive.placement_management_system.repository.DriveRepository;
import java.util.List;

@SpringBootApplication
public class PlacementManagementSystemApplication {

	public static void main(String[] args) {
		cleanDatabaseIfDirty();
		SpringApplication.run(PlacementManagementSystemApplication.class, args);
	}

	private static void cleanDatabaseIfDirty() {
		try (java.sql.Connection conn = java.sql.DriverManager.getConnection(
				"jdbc:mysql://localhost:3306/placement_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC",
				"root",
				"Ramya@2006")) {
			java.sql.DatabaseMetaData metaData = conn.getMetaData();
			boolean isDirty = false;
			// If old admins table exists or students table has email column, recreate database
			try (java.sql.ResultSet rs = metaData.getTables("placement_db", null, "admins", null)) {
				if (rs.next()) {
					isDirty = true;
				}
			}
			try (java.sql.ResultSet rs = metaData.getColumns("placement_db", null, "students", "email")) {
				if (rs.next()) {
					isDirty = true;
				}
			}
			if (isDirty) {
				System.out.println("Detected old schema (admins table or email column in students table). Re-creating database to clean it up...");
				try (java.sql.Connection adminConn = java.sql.DriverManager.getConnection(
						"jdbc:mysql://localhost:3306/?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC",
						"root",
						"Ramya@2006");
				     java.sql.Statement stmt = adminConn.createStatement()) {
					stmt.executeUpdate("DROP DATABASE IF EXISTS placement_db");
					stmt.executeUpdate("CREATE DATABASE placement_db");
					System.out.println("Successfully cleaned and recreated database.");
				}
			}
		} catch (Exception e) {
			System.out.println("Database check/clean skipped: " + e.getMessage());
		}
	}

	@Bean
	public CommandLineRunner initDatabase(UserRepository userRepository,
										   RoleRepository roleRepository,
										   PasswordEncoder passwordEncoder,
										   DepartmentRepository departmentRepository,
										   TrainingBatchRepository trainingBatchRepository,
										   StudentRepository studentRepository,
										   CompanyRepository companyRepository,
										   CompanyDepartmentRepository companyDepartmentRepository,
										   CompanySkillRepository companySkillRepository,
										   CompanyBatchPriorityRepository companyBatchPriorityRepository,
										   DriveRepository driveRepository,
										   com.drive.placement_management_system.repository.ApplicationRepository applicationRepository,
										   com.drive.placement_management_system.repository.OfferHistoryRepository offerHistoryRepository,
										   com.drive.placement_management_system.repository.NotificationRepository notificationRepository,
										   com.drive.placement_management_system.repository.PerformanceScoreRepository performanceScoreRepository,
										   com.drive.placement_management_system.repository.AttendanceRepository attendanceRepository,
										   com.drive.placement_management_system.repository.StudentSkillRepository studentSkillRepository,
										   com.drive.placement_management_system.repository.StudentProjectRepository studentProjectRepository) {
		return args -> {
			// Ensure company_eligibility table exists since it is used in native queries of CompanyRepository
			try (java.sql.Connection conn = java.sql.DriverManager.getConnection(
					"jdbc:mysql://localhost:3306/placement_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC",
					"root",
					"Ramya@2006");
				 java.sql.Statement stmt = conn.createStatement()) {
				stmt.executeUpdate("CREATE TABLE IF NOT EXISTS company_eligibility (" +
						"company_id BIGINT PRIMARY KEY, " +
						"min_cgpa DOUBLE, " +
						"backlogs_allowed INT, " +
						"min_attendance_percentage DOUBLE, " +
						"FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE" +
						")");
				System.out.println("Programmatically ensured company_eligibility table exists.");
			} catch (Exception e) {
				System.out.println("Failed to ensure company_eligibility table exists: " + e.getMessage());
			}

			// Update existing companies if their packageAmount is null
			companyRepository.findAll().forEach(comp -> {
				if (comp.getPackageAmount() == null) {
					double defaultPackage = 6.0;
					if (comp.getName().equalsIgnoreCase("Google")) defaultPackage = 12.0;
					else if (comp.getName().equalsIgnoreCase("Amazon")) defaultPackage = 15.0;
					else if (comp.getName().equalsIgnoreCase("Microsoft")) defaultPackage = 18.0;
					else if (comp.getName().equalsIgnoreCase("Meta")) defaultPackage = 20.0;
					else if (comp.getName().equalsIgnoreCase("Netflix")) defaultPackage = 22.0;
					else if (comp.getName().equalsIgnoreCase("Apple")) defaultPackage = 25.0;
					else if (comp.getName().equalsIgnoreCase("Netmirror")) defaultPackage = 5.5;

					comp.setPackageAmount(defaultPackage);
					companyRepository.save(comp);
					System.out.println("Updated existing company " + comp.getName() + " with default packageAmount: " + defaultPackage);
				}
			});

			// Guarantee that some CSE/IT students have C++ for Microsoft drive demonstration
			studentRepository.findAll().forEach(s -> {
				String deptCode = s.getDepartment() != null ? s.getDepartment().getCode() : "";
				if (("CSE".equals(deptCode) || "IT".equals(deptCode)) && s.getCgpa() != null && s.getCgpa() > 8.0) {
					boolean hasCpp = studentSkillRepository.findByStudentId(s.getId()).stream()
							.anyMatch(sk -> sk.getSkillName().equalsIgnoreCase("C++"));
					if (!hasCpp) {
						studentSkillRepository.save(StudentSkill.builder()
								.student(s)
								.skillName("C++")
								.proficiencyLevel("ADVANCED")
								.build());
						System.out.println("Programmatically added C++ skill to student " + s.getRollNumber() + " for Microsoft eligibility.");
					}
				}
			});

			// Delete other users to maintain single admin/user constraints if necessary,
			// but do not delete users associated with students or admins to prevent foreign key violations.
			userRepository.findAll().stream()
				.filter(user -> !user.getEmail().equalsIgnoreCase("manoj@gmail.com"))
				.filter(user -> !user.getEmail().equalsIgnoreCase("principal@gmail.com"))
				.filter(user -> roleRepository.findByUserId(user.getId()).stream()
						.noneMatch(r -> r.getRoleName().equals("ROLE_ADMIN") || r.getRoleName().equals("ROLE_SUPER_ADMIN")))
				.filter(user -> studentRepository.findByUserEmail(user.getEmail()).isEmpty())
				.forEach(user -> {
					List<Role> roles = roleRepository.findByUserId(user.getId());
					roleRepository.deleteAll(roles);
					userRepository.delete(user);
					System.out.println("Deleted old non-student user account: " + user.getEmail());
				});

			// Ensure principal@gmail.com exists in users table and is mapped to ROLE_SUPER_ADMIN
			userRepository.findByEmail("principal@gmail.com").ifPresentOrElse(
				user -> {
					user.setActive(true);
					user.setPassword(passwordEncoder.encode("principal123"));
					userRepository.save(user);
					if (roleRepository.findByUserId(user.getId()).isEmpty()) {
						roleRepository.save(Role.builder()
								.roleName("ROLE_SUPER_ADMIN")
								.user(user)
								.build());
					}
				},
				() -> {
					User user = User.builder()
							.username("Principal")
							.email("principal@gmail.com")
							.password(passwordEncoder.encode("principal123"))
							.fullName("Principal")
							.active(true)
							.build();
					User savedUser = userRepository.save(user);
					roleRepository.save(Role.builder()
							.roleName("ROLE_SUPER_ADMIN")
							.user(savedUser)
							.build());
					System.out.println("Created Principal SUPER_ADMIN user account.");
				}
			);

			// Ensure manoj@gmail.com exists in users table and is mapped to ROLE_ADMIN in roles table
			userRepository.findByEmail("manoj@gmail.com").ifPresentOrElse(
				user -> {
					if (!user.getPassword().startsWith("$2a$") && 
						!user.getPassword().startsWith("$2b$") && 
						!user.getPassword().startsWith("$2y$")) {
						String plainTextPassword = user.getPassword();
						user.setPassword(passwordEncoder.encode(plainTextPassword));
						userRepository.save(user);
						System.out.println("Converted Manoj plain-text password to BCrypt hash in database.");
					}
					// Ensure role exists in roles table
					if (roleRepository.findByUserId(user.getId()).isEmpty()) {
						roleRepository.save(Role.builder()
								.roleName("ROLE_ADMIN")
								.user(user)
								.build());
						System.out.println("Assigned ROLE_ADMIN to Manoj in roles table.");
					}
				},
				() -> {
					User user = User.builder()
							.username("Manoj")
							.email("manoj@gmail.com")
							.password(passwordEncoder.encode("manoj123"))
							.fullName("Manoj")
							.active(true)
							.build();
					User savedUser = userRepository.save(user);
					roleRepository.save(Role.builder()
							.roleName("ROLE_ADMIN")
							.user(savedUser)
							.build());
					System.out.println("Created Manoj user account and assigned ROLE_ADMIN.");
				}
			);

			// Seed departments (CSE, IT, AIDS, ECE, EEE)
			List<String> departmentCodes = List.of("CSE", "IT", "AIDS", "ECE", "EEE");
			List<String> departmentNames = List.of(
				"Computer Science and Engineering",
				"Information Technology",
				"Artificial Intelligence and Data Science",
				"Electronics and Communication Engineering",
				"Electrical and Electronics Engineering"
			);
			for (int i = 0; i < departmentCodes.size(); i++) {
				String code = departmentCodes.get(i);
				String name = departmentNames.get(i);
				if (departmentRepository.findByCode(code).isEmpty()) {
					Department dept = Department.builder()
						.code(code)
						.name(name)
						.build();
					departmentRepository.save(dept);
					System.out.println("Seeded department: " + code);
				}
			}

			// Seed training batches (SDE0, SDE1, SDE2, SDE3, SAP, Salesforce, HCL, Testing)
			List<String> batches = List.of("SDE0", "SDE1", "SDE2", "SDE3", "SAP", "Salesforce", "HCL", "Testing");
			for (String name : batches) {
				if (trainingBatchRepository.findByName(name).isEmpty()) {
					TrainingBatch batch = TrainingBatch.builder()
						.name(name)
						.passingYear(2026)
						.build();
					trainingBatchRepository.save(batch);
					System.out.println("Seeded training batch: " + name);
				}
			}

			// Seed student records if empty
			if (studentRepository.count() == 0) {
				System.out.println("Seeding bulk student records...");
				List<Department> depts = departmentRepository.findAll();
				List<TrainingBatch> batchesList = trainingBatchRepository.findAll();
				
				if (!depts.isEmpty() && !batchesList.isEmpty()) {
					Department cse = departmentRepository.findByCode("CSE").orElse(depts.get(0));
					Department it = departmentRepository.findByCode("IT").orElse(depts.get(0));
					Department aids = departmentRepository.findByCode("AIDS").orElse(depts.get(0));
					Department ece = departmentRepository.findByCode("ECE").orElse(depts.get(0));
					Department eee = departmentRepository.findByCode("EEE").orElse(depts.get(0));

					TrainingBatch sde0 = trainingBatchRepository.findByName("SDE0").orElse(batchesList.get(0));
					TrainingBatch sde1 = trainingBatchRepository.findByName("SDE1").orElse(batchesList.get(0));
					TrainingBatch sde2 = trainingBatchRepository.findByName("SDE2").orElse(batchesList.get(0));
					TrainingBatch sap = trainingBatchRepository.findByName("SAP").orElse(batchesList.get(0));
					TrainingBatch salesforce = trainingBatchRepository.findByName("Salesforce").orElse(batchesList.get(0));

					// CSE Students
					createStudent(studentRepository, userRepository, passwordEncoder, "22CSE01", "Aditya", "Sharma", "aditya@mail.com", "9999988888", 9.1, cse, sde0, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22CSE02", "Bhavya", "Patel", "bhavya@mail.com", "9999988887", 8.8, cse, sde0, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22CSE03", "Chirag", "Joshi", "chirag@mail.com", "9999988886", 7.6, cse, sde1, 0, "WAITING_FOR_RESULT");
					createStudent(studentRepository, userRepository, passwordEncoder, "22CSE04", "Deepak", "Verma", "deepak@mail.com", "9999988885", 8.4, cse, sde1, 1, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22CSE05", "Esha", "Gupta", "esha@mail.com", "9999988884", 9.6, cse, sde0, 0, "PLACED");

					// IT Students
					createStudent(studentRepository, userRepository, passwordEncoder, "22IT01", "Farhan", "Syed", "farhan@mail.com", "8888877777", 8.5, it, sde1, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22IT02", "Gauri", "Nair", "gauri@mail.com", "8888877776", 9.2, it, sde0, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22IT03", "Harish", "Rao", "harish@mail.com", "8888877775", 6.8, it, sde2, 2, "REJECTED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22IT04", "Ishaan", "Singh", "ishaan@mail.com", "8888877774", 7.9, it, sde1, 0, "WAITING_FOR_RESULT");
					createStudent(studentRepository, userRepository, passwordEncoder, "22IT05", "Juhi", "Chawla", "juhi@mail.com", "8888877773", 8.9, it, sde0, 0, "UNPLACED");

					// AIDS Students
					createStudent(studentRepository, userRepository, passwordEncoder, "22AIDS01", "Kunal", "Sen", "kunal@mail.com", "7777766666", 9.4, aids, sde0, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22AIDS02", "Lata", "Mangesh", "lata@mail.com", "7777766665", 8.2, aids, sde1, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22AIDS03", "Manish", "Pandey", "manish@mail.com", "7777766664", 7.1, aids, sde2, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22AIDS04", "Nisha", "Reddy", "nisha@mail.com", "7777766663", 8.7, aids, sde0, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22AIDS05", "Ojas", "Desai", "ojas@mail.com", "7777766662", 6.5, aids, sde2, 1, "UNPLACED");

					// ECE Students
					createStudent(studentRepository, userRepository, passwordEncoder, "22ECE01", "Pranav", "Shah", "pranav@mail.com", "6666655555", 7.8, ece, sap, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22ECE02", "Riya", "Sen", "riya@mail.com", "6666655554", 8.3, ece, sap, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22ECE03", "Siddharth", "Malhotra", "sid@mail.com", "6666655553", 8.9, ece, sde1, 0, "UNPLACED");

					// EEE Students
					createStudent(studentRepository, userRepository, passwordEncoder, "22EEE01", "Tanvi", "Kapur", "tanvi@mail.com", "5555544444", 8.0, eee, salesforce, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22EEE02", "Uday", "Chopra", "uday@mail.com", "5555544443", 7.2, eee, salesforce, 0, "UNPLACED");
					createStudent(studentRepository, userRepository, passwordEncoder, "22EEE03", "Varun", "Dhawan", "varun@mail.com", "5555544442", 9.0, eee, sap, 0, "UNPLACED");

					System.out.println("Seeded 21 student records successfully.");
				}
			}

			// Ensure each department has at least 10 student records and assign them training batches
			List<Department> allDepts = departmentRepository.findAll();
			List<TrainingBatch> allBatches = trainingBatchRepository.findAll();
			if (!allDepts.isEmpty() && !allBatches.isEmpty()) {
				for (Department dept : allDepts) {
					List<Student> existingInDept = studentRepository.findByDepartmentId(dept.getId());
					int countInDept = existingInDept.size();
					int sequence = 1;
					while (countInDept < 10 && sequence <= 20) {
						String suffix = (sequence < 10 ? "0" + sequence : String.valueOf(sequence));
						String rollNo = "22" + dept.getCode() + suffix;
						if (studentRepository.findByRollNumber(rollNo).isEmpty()) {
							String first = getFirstNameForDept(dept.getCode(), sequence);
							String last = getLastNameForSequence(sequence);
							String email = first.toLowerCase() + "." + last.toLowerCase() + "@mail.com";
							String phone = "9" + String.format("%09d", Math.abs((rollNo + sequence).hashCode()) % 1000000000L);
							
							double cgpa = 6.5 + (Math.abs(rollNo.hashCode()) % 33) * 0.1;
							cgpa = Math.round(cgpa * 100.0) / 100.0;
							if (cgpa > 10.0) cgpa = 9.5;
							
							TrainingBatch batch = allBatches.get((sequence + dept.getId().intValue()) % allBatches.size());
							
							createStudent(studentRepository, userRepository, passwordEncoder, rollNo, first, last, email, phone, cgpa, dept, batch, 0, "UNPLACED");
							countInDept++;
							System.out.println("Seeded additional student for " + dept.getCode() + ": " + rollNo + " assigned to batch: " + batch.getName());
						}
						sequence++;
					}
				}
			}

			// Seed a demo Company and Batch Priorities if none exist
			if (companyRepository.count() <= 1) {
				Company company = Company.builder()
						.name("Google")
						.industry("Technology")
						.website("https://google.com")
						.contactEmail("careers@google.com")
						.minCgpa(7.5)
						.backlogsAllowed(0)
						.minAttendancePercentage(75.0)
						.packageAmount(12.0)
						.build();
				Company saved = companyRepository.findByName("Google").orElseGet(() -> companyRepository.save(company));
				System.out.println("Seeded company: Google");

				// Seed departments for Google
				departmentRepository.findAll().forEach(dept -> {
					if (companyDepartmentRepository.findAll().stream().noneMatch(cd -> cd.getCompany().getId().equals(saved.getId()) && cd.getDepartment().getId().equals(dept.getId()))) {
						companyDepartmentRepository.save(CompanyDepartment.builder()
								.company(saved)
								.department(dept)
								.build());
					}
				});

				// Seed skills for Google
				if (companySkillRepository.count() == 0) {
					companySkillRepository.save(CompanySkill.builder()
							.company(saved)
							.skillName("Java")
							.importance("REQUIRED")
							.build());
					companySkillRepository.save(CompanySkill.builder()
							.company(saved)
							.skillName("SQL")
							.importance("REQUIRED")
							.build());
				}

				// Seed Company Batch Priorities for Google
				trainingBatchRepository.findAll().forEach(batch -> {
					if (companyBatchPriorityRepository.findAll().stream().noneMatch(cbp -> cbp.getCompany().getId().equals(saved.getId()) && cbp.getTrainingBatch().getId().equals(batch.getId()))) {
						int priority = 4; // fallback
						if (batch.getName().equalsIgnoreCase("SDE0")) priority = 1;
						else if (batch.getName().equalsIgnoreCase("SDE1")) priority = 2;
						else if (batch.getName().equalsIgnoreCase("SDE2")) priority = 3;

						companyBatchPriorityRepository.save(CompanyBatchPriority.builder()
								.company(saved)
								.trainingBatch(batch)
								.priority(priority)
								.build());
					}
				});

				// Seed a Placement Drive for Google
				if (driveRepository.count() == 0) {
					PlacementDrive drive = PlacementDrive.builder()
							.company(saved)
							.title("Google Software Engineer Drive")
							.driveDate(java.time.LocalDate.parse("2026-07-15"))
							.packageAmount(12.0)
							.minimumCgpa(7.5)
							.status("UPCOMING")
							.location("Campus Audits")
							.build();
					driveRepository.save(drive);
					System.out.println("Seeded placement drive for Google");
				}
			}

			// Seed additional companies & drives
			Company google = companyRepository.findByName("Google").orElse(null);
			Company microsoft = seedCompany(companyRepository, companyDepartmentRepository, companyBatchPriorityRepository, departmentRepository, trainingBatchRepository,
					"Microsoft", "Technology", "https://microsoft.com", "careers@microsoft.com", 8.0, 0, 80.0, 18.0);
			Company amazon = seedCompany(companyRepository, companyDepartmentRepository, companyBatchPriorityRepository, departmentRepository, trainingBatchRepository,
					"Amazon", "Technology", "https://amazon.com", "careers@amazon.com", 8.2, 0, 75.0, 15.0);
			Company accenture = seedCompany(companyRepository, companyDepartmentRepository, companyBatchPriorityRepository, departmentRepository, trainingBatchRepository,
					"Accenture", "Consulting", "https://accenture.com", "careers@accenture.com", 6.5, 2, 60.0, 4.5);
			Company tcs = seedCompany(companyRepository, companyDepartmentRepository, companyBatchPriorityRepository, departmentRepository, trainingBatchRepository,
					"TCS", "IT Services", "https://tcs.com", "careers@tcs.com", 6.0, 3, 60.0, 3.6);

			// Seed Placement Drives
			if (google != null && driveRepository.findByCompanyIdAndTitleIgnoreCase(google.getId(), "Google Software Engineer Drive").isEmpty()) {
				driveRepository.save(PlacementDrive.builder().company(google).title("Google Software Engineer Drive").driveDate(java.time.LocalDate.parse("2026-07-15")).packageAmount(12.0).minimumCgpa(7.5).status("UPCOMING").location("Campus Audits").build());
			}
			if (microsoft != null && driveRepository.findByCompanyIdAndTitleIgnoreCase(microsoft.getId(), "Microsoft SDE Drive").isEmpty()) {
				driveRepository.save(PlacementDrive.builder().company(microsoft).title("Microsoft SDE Drive").driveDate(java.time.LocalDate.parse("2026-08-05")).packageAmount(18.0).minimumCgpa(8.0).status("UPCOMING").location("Virtual").build());
			}
			if (amazon != null && driveRepository.findByCompanyIdAndTitleIgnoreCase(amazon.getId(), "Amazon SDE Internship").isEmpty()) {
				driveRepository.save(PlacementDrive.builder().company(amazon).title("Amazon SDE Internship").driveDate(java.time.LocalDate.parse("2026-06-20")).packageAmount(15.0).minimumCgpa(8.2).status("COMPLETED").location("Campus Audits").build());
			}
			if (accenture != null && driveRepository.findByCompanyIdAndTitleIgnoreCase(accenture.getId(), "Accenture Associate Drive").isEmpty()) {
				driveRepository.save(PlacementDrive.builder().company(accenture).title("Accenture Associate Drive").driveDate(java.time.LocalDate.parse("2026-05-12")).packageAmount(4.5).minimumCgpa(6.5).status("COMPLETED").location("Seminar Hall").build());
			}
			if (tcs != null && driveRepository.findByCompanyIdAndTitleIgnoreCase(tcs.getId(), "TCS Ninja Drive").isEmpty()) {
				driveRepository.save(PlacementDrive.builder().company(tcs).title("TCS Ninja Drive").driveDate(java.time.LocalDate.parse("2026-04-05")).packageAmount(3.6).minimumCgpa(6.0).status("COMPLETED").location("Online Test Center").build());
			}

			// Seed skills requirements for Microsoft, Amazon, Accenture, TCS
			if (microsoft != null && companySkillRepository.findByCompanyId(microsoft.getId()).isEmpty()) {
				companySkillRepository.save(CompanySkill.builder().company(microsoft).skillName("C++").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(microsoft).skillName("Java").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(microsoft).skillName("SQL").importance("REQUIRED").build());
				System.out.println("Seeded skills for Microsoft");
			}
			if (amazon != null && companySkillRepository.findByCompanyId(amazon.getId()).isEmpty()) {
				companySkillRepository.save(CompanySkill.builder().company(amazon).skillName("Java").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(amazon).skillName("Python").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(amazon).skillName("AWS").importance("REQUIRED").build());
				System.out.println("Seeded skills for Amazon");
			}
			if (accenture != null && companySkillRepository.findByCompanyId(accenture.getId()).isEmpty()) {
				companySkillRepository.save(CompanySkill.builder().company(accenture).skillName("Java").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(accenture).skillName("SQL").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(accenture).skillName("Agile").importance("REQUIRED").build());
				System.out.println("Seeded skills for Accenture");
			}
			if (tcs != null && companySkillRepository.findByCompanyId(tcs.getId()).isEmpty()) {
				companySkillRepository.save(CompanySkill.builder().company(tcs).skillName("Java").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(tcs).skillName("HTML").importance("REQUIRED").build());
				companySkillRepository.save(CompanySkill.builder().company(tcs).skillName("CSS").importance("REQUIRED").build());
				System.out.println("Seeded skills for TCS");
			}

			// Seed Applications & Offer History
			if (applicationRepository.count() == 0) {
				List<Student> students = studentRepository.findAll();
				PlacementDrive googleDrive = driveRepository.findAll().stream().filter(d -> d.getTitle().contains("Google")).findFirst().orElse(null);
				PlacementDrive microsoftDrive = driveRepository.findAll().stream().filter(d -> d.getTitle().contains("Microsoft")).findFirst().orElse(null);
				PlacementDrive amazonDrive = driveRepository.findAll().stream().filter(d -> d.getTitle().contains("Amazon")).findFirst().orElse(null);
				PlacementDrive accentureDrive = driveRepository.findAll().stream().filter(d -> d.getTitle().contains("Accenture")).findFirst().orElse(null);
				PlacementDrive tcsDrive = driveRepository.findAll().stream().filter(d -> d.getTitle().contains("TCS")).findFirst().orElse(null);

				for (Student s : students) {
					String roll = s.getRollNumber();
					if ("22CSE05".equals(roll)) {
						if (amazonDrive != null) {
							applicationRepository.save(Application.builder().student(s).placementDrive(amazonDrive).applyDate(java.time.LocalDate.parse("2026-06-10")).status("ACCEPTED").build());
							offerHistoryRepository.save(com.drive.placement_management_system.entity.OfferHistory.builder()
									.student(s)
									.company(amazonDrive.getCompany())
									.packageAmount(15.0)
									.offerLetterPath("uploads/offers/esha_amazon.pdf")
									.offerDate(java.time.LocalDate.parse("2026-06-21"))
									.status("ACCEPTED")
									.build());
							s.setPlacementStatus("PLACED");
							studentRepository.save(s);
						}
					} else if ("22CSE03".equals(roll) || "22IT04".equals(roll)) {
						if (googleDrive != null) {
							applicationRepository.save(Application.builder().student(s).placementDrive(googleDrive).applyDate(java.time.LocalDate.parse("2026-07-02")).status("SHORTLISTED").build());
						}
						if (tcsDrive != null) {
							applicationRepository.save(Application.builder().student(s).placementDrive(tcsDrive).applyDate(java.time.LocalDate.parse("2026-04-01")).status("REJECTED").build());
						}
					} else if ("22IT03".equals(roll)) {
						if (accentureDrive != null) {
							applicationRepository.save(Application.builder().student(s).placementDrive(accentureDrive).applyDate(java.time.LocalDate.parse("2026-05-10")).status("REJECTED").build());
						}
						if (tcsDrive != null) {
							applicationRepository.save(Application.builder().student(s).placementDrive(tcsDrive).applyDate(java.time.LocalDate.parse("2026-04-01")).status("REJECTED").build());
						}
					} else {
						if (tcsDrive != null && s.getCgpa() >= 6.0) {
							String status = "REJECTED";
							if ("22CSE01".equals(roll) || "22IT01".equals(roll)) {
								status = "ACCEPTED";
								offerHistoryRepository.save(com.drive.placement_management_system.entity.OfferHistory.builder()
										.student(s)
										.company(tcsDrive.getCompany())
										.packageAmount(3.6)
										.offerDate(java.time.LocalDate.parse("2026-04-15"))
										.status("DECLINED")
										.build());
							}
							applicationRepository.save(Application.builder().student(s).placementDrive(tcsDrive).applyDate(java.time.LocalDate.parse("2026-04-01")).status(status).build());
						}
						if (accentureDrive != null && s.getCgpa() >= 6.5) {
							String status = "REJECTED";
							if ("22IT02".equals(roll) || "22AIDS01".equals(roll)) {
								status = "ACCEPTED";
								offerHistoryRepository.save(com.drive.placement_management_system.entity.OfferHistory.builder()
										.student(s)
										.company(accentureDrive.getCompany())
										.packageAmount(4.5)
										.offerDate(java.time.LocalDate.parse("2026-05-20"))
										.status("DECLINED")
										.build());
							}
							applicationRepository.save(Application.builder().student(s).placementDrive(accentureDrive).applyDate(java.time.LocalDate.parse("2026-05-01")).status(status).build());
						}
						if (amazonDrive != null && s.getCgpa() >= 8.2) {
							applicationRepository.save(Application.builder().student(s).placementDrive(amazonDrive).applyDate(java.time.LocalDate.parse("2026-06-10")).status("REJECTED").build());
						}
						if (googleDrive != null && s.getCgpa() >= 7.5) {
							applicationRepository.save(Application.builder().student(s).placementDrive(googleDrive).applyDate(java.time.LocalDate.parse("2026-07-01")).status("APPLIED").build());
						}
					}
				}
			}

			// Seed Performance Scores
			if (performanceScoreRepository.count() == 0) {
				List<Student> students = studentRepository.findAll();
				for (Student s : students) {
					double base = 60.0 + (s.getCgpa() - 6.0) * 8.0;
					if (base > 98) base = 98;
					if (base < 40) base = 40;

					performanceScoreRepository.save(com.drive.placement_management_system.entity.PerformanceScore.builder()
							.student(s).testName("Coding Test").score(Math.round(base * 10.0) / 10.0).maxScore(100.0).weightage(25.0).build());
					performanceScoreRepository.save(com.drive.placement_management_system.entity.PerformanceScore.builder()
							.student(s).testName("Aptitude Test").score(Math.round((base - 3.0) * 10.0) / 10.0).maxScore(100.0).weightage(25.0).build());
					performanceScoreRepository.save(com.drive.placement_management_system.entity.PerformanceScore.builder()
							.student(s).testName("Communication Test").score(Math.round((base + 4.0) * 10.0) / 10.0).maxScore(100.0).weightage(25.0).build());
					performanceScoreRepository.save(com.drive.placement_management_system.entity.PerformanceScore.builder()
							.student(s).testName("Technical Test").score(Math.round((base + 1.0) * 10.0) / 10.0).maxScore(100.0).weightage(25.0).build());
				}
			}

			// Seed Notifications
			if (notificationRepository.count() == 0) {
				notificationRepository.save(com.drive.placement_management_system.entity.Notification.builder()
						.recipientEmail("manoj@gmail.com")
						.title("Shortlist for Google Software Engineer Drive published")
						.message("Shortlist for Google Software Engineer Drive has been published. 2 students are shortlisted.")
						.sentDate(java.time.LocalDateTime.now().minusHours(2))
						.isRead(false)
						.build());
				notificationRepository.save(com.drive.placement_management_system.entity.Notification.builder()
						.recipientEmail("manoj@gmail.com")
						.title("Google-prime test schedule released")
						.message("Google-prime practice test schedule has been released for SDE training batches.")
						.sentDate(java.time.LocalDateTime.now().minusDays(1))
						.isRead(false)
						.build());
				notificationRepository.save(com.drive.placement_management_system.entity.Notification.builder()
						.recipientEmail("manoj@gmail.com")
						.title("21 students are waiting for result approval")
						.message("Result verification is pending for students with status WAITING_FOR_RESULT.")
						.sentDate(java.time.LocalDateTime.now().minusDays(2))
						.isRead(true)
						.build());
				notificationRepository.save(com.drive.placement_management_system.entity.Notification.builder()
						.recipientEmail("manoj@gmail.com")
						.title("New company Microsoft is added")
						.message("Microsoft SDE Drive details have been verified and added to the recruitment list.")
						.sentDate(java.time.LocalDateTime.now().minusDays(3))
						.isRead(true)
						.build());
				notificationRepository.save(com.drive.placement_management_system.entity.Notification.builder()
						.recipientEmail("manoj@gmail.com")
						.title("Monthly placement report is ready")
						.message("The campus placement and analytics report for June 2026 is generated.")
						.sentDate(java.time.LocalDateTime.now().minusWeeks(1))
						.isRead(true)
						.build());
			}

			// Seed Student Skills
			if (studentSkillRepository.count() == 0) {
				List<Student> students = studentRepository.findAll();
				for (Student s : students) {
					String deptCode = s.getDepartment() != null ? s.getDepartment().getCode() : "CSE";
					if ("CSE".equals(deptCode) || "IT".equals(deptCode)) {
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("Java").proficiencyLevel("INTERMEDIATE").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("SQL").proficiencyLevel("ADVANCED").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("HTML").proficiencyLevel("ADVANCED").build());
						if (s.getCgpa() != null && s.getCgpa() > 8.0) {
							studentSkillRepository.save(StudentSkill.builder().student(s).skillName("React").proficiencyLevel("INTERMEDIATE").build());
						}
					} else if ("AIDS".equals(deptCode)) {
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("Python").proficiencyLevel("ADVANCED").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("SQL").proficiencyLevel("INTERMEDIATE").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("Machine Learning").proficiencyLevel("INTERMEDIATE").build());
					} else if ("ECE".equals(deptCode)) {
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("C++").proficiencyLevel("INTERMEDIATE").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("Embedded Systems").proficiencyLevel("ADVANCED").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("Java").proficiencyLevel("BEGINNER").build());
					} else {
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("MATLAB").proficiencyLevel("ADVANCED").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("C").proficiencyLevel("INTERMEDIATE").build());
						studentSkillRepository.save(StudentSkill.builder().student(s).skillName("Java").proficiencyLevel("BEGINNER").build());
					}
				}
				System.out.println("Seeded student skills successfully.");
			}

			// Seed Student Projects
			if (studentProjectRepository.count() == 0) {
				List<Student> students = studentRepository.findAll();
				for (Student s : students) {
					String deptCode = s.getDepartment() != null ? s.getDepartment().getCode() : "CSE";
					if ("CSE".equals(deptCode) || "IT".equals(deptCode)) {
						studentProjectRepository.save(StudentProject.builder()
								.student(s)
								.title("Placement Management System")
								.description("A web application built to streamline college campus placement processes, tracking company requirements, applications, and student placement status.")
								.technologies("Spring Boot, React, MySQL")
								.build());
						if (s.getCgpa() != null && s.getCgpa() > 8.0) {
							studentProjectRepository.save(StudentProject.builder()
									.student(s)
									.title("E-Commerce Portal")
									.description("An online shopping system with payment integration, user authentication, and product recommendation features.")
									.technologies("React, Node.js, MongoDB")
									.build());
						}
					} else if ("AIDS".equals(deptCode)) {
						studentProjectRepository.save(StudentProject.builder()
								.student(s)
								.title("Predictive Analytics Dashboard")
								.description("An AI-driven dashboard that analyzes historical student performance data and predicts future academic outcomes.")
								.technologies("Python, Flask, Scikit-Learn")
								.build());
					} else if ("ECE".equals(deptCode) || "EEE".equals(deptCode)) {
						studentProjectRepository.save(StudentProject.builder()
								.student(s)
								.title("IoT Smart Home Automation")
								.description("A home automation system controlled remotely via a mobile app, utilizing microcontrollers and various sensors.")
								.technologies("Arduino, C++, ESP8266, Firebase")
								.build());
					}
				}
				System.out.println("Seeded student projects successfully.");
			}

			// Seed Attendance
			if (attendanceRepository.count() == 0) {
				List<Student> students = studentRepository.findAll();
				java.time.LocalDate startDate = java.time.LocalDate.of(2026, 6, 1);
				for (Student s : students) {
					double targetPct = 0.8 + ((s.getCgpa() != null ? s.getCgpa() : 7.0) - 6.0) * 0.05;
					if (s.getRollNumber().endsWith("03") || s.getRollNumber().endsWith("08")) {
						targetPct = 0.65;
					}
					targetPct = Math.min(0.95, Math.max(0.60, targetPct));

					for (int day = 0; day < 20; day++) {
						java.time.LocalDate date = startDate.plusDays(day);
						if (date.getDayOfWeek() == java.time.DayOfWeek.SATURDAY || date.getDayOfWeek() == java.time.DayOfWeek.SUNDAY) {
							continue;
						}
						double rand = Math.abs((s.getRollNumber() + day).hashCode() % 100) / 100.0;
						String status = "PRESENT";
						if (rand > targetPct) {
							status = (rand > targetPct + 0.08) ? "ABSENT" : "LATE";
						}

						attendanceRepository.save(Attendance.builder()
								.student(s)
								.date(date)
								.status(status)
								.build());
					}
				}
				System.out.println("Seeded attendance records for all students successfully.");
			}

			// Seed Student Notifications
			if (notificationRepository.count() <= 5) {
				List<Student> students = studentRepository.findAll();
				for (Student s : students) {
					String email = s.getEmail();
					if (email != null) {
						notificationRepository.save(Notification.builder()
								.recipientEmail(email)
								.title("Welcome to Placement Portal")
								.message("Dear " + s.getFirstName() + ", welcome to the Placement Management Portal. Please update your profile and resume.")
								.sentDate(java.time.LocalDateTime.now().minusDays(5))
								.isRead(true)
								.build());
						
						notificationRepository.save(Notification.builder()
								.recipientEmail(email)
								.title("Google SDE Drive Announcement")
								.message("Google is conducting a Software Engineer recruitment drive for 2026 graduates. Eligibility: Min 7.5 CGPA, 75% Attendance. Apply by July 10.")
								.sentDate(java.time.LocalDateTime.now().minusDays(2))
								.isRead(false)
								.build());

						if (s.getCgpa() != null && s.getCgpa() >= 8.0) {
							notificationRepository.save(Notification.builder()
									.recipientEmail(email)
									.title("Microsoft Placement Opportunity")
									.message("Microsoft SDE recruitment drive has been announced. Since your CGPA is above 8.0, you are highly encouraged to prepare C++ and Java and apply.")
									.sentDate(java.time.LocalDateTime.now().minusHours(12))
									.isRead(false)
									.build());
						}
					}
				}
				System.out.println("Seeded student notifications successfully.");
			}

			// Sync Company Eligibility Table
			try {
				companyRepository.syncEligibilityTable();
				System.out.println("Synchronized company eligibility table successfully.");
			} catch (Exception e) {
				System.out.println("Failed to sync company eligibility table: " + e.getMessage());
			}
		};
	}

	private Company seedCompany(CompanyRepository repo, CompanyDepartmentRepository cdRepo, CompanyBatchPriorityRepository cbpRepo, DepartmentRepository deptRepo, TrainingBatchRepository tbRepo,
								String name, String industry, String website, String email, double minCgpa, int backlogs, double minAtt, double packageAmt) {
		return repo.findByName(name).orElseGet(() -> {
			Company comp = Company.builder()
					.name(name)
					.industry(industry)
					.website(website)
					.contactEmail(email)
					.minCgpa(minCgpa)
					.backlogsAllowed(backlogs)
					.minAttendancePercentage(minAtt)
					.packageAmount(packageAmt)
					.build();
			Company saved = repo.save(comp);

			deptRepo.findAll().forEach(dept -> {
				cdRepo.save(CompanyDepartment.builder().company(saved).department(dept).build());
			});

			tbRepo.findAll().forEach(batch -> {
				int priority = 4;
				if (batch.getName().equalsIgnoreCase("SDE0")) priority = 1;
				else if (batch.getName().equalsIgnoreCase("SDE1")) priority = 2;
				else if (batch.getName().equalsIgnoreCase("SDE2")) priority = 3;
				cbpRepo.save(CompanyBatchPriority.builder().company(saved).trainingBatch(batch).priority(priority).build());
			});
			return saved;
		});
	}

	private void createStudent(StudentRepository repo, UserRepository userRepo, PasswordEncoder encoder, String rollNumber, String first, String last, String email, String phone, double cgpa, Department dept, TrainingBatch batch, int backlogs, String status) {
		User user = User.builder()
				.username(rollNumber)
				.email(email)
				.password(encoder.encode(rollNumber))
				.firstName(first)
				.lastName(last)
				.fullName(first + " " + last)
				.phoneNumber(phone)
				.build();

		Student student = Student.builder()
				.user(user)
				.rollNumber(rollNumber)
				.cgpa(cgpa)
				.department(dept)
				.trainingBatch(batch)
				.active(true)
				.backlogs(backlogs)
				.placementStatus(status)
				.build();
		repo.save(student);
	}

	private static String getFirstNameForDept(String deptCode, int seq) {
		String[] names = {"Amit", "Neha", "Rohan", "Pooja", "Vikram", "Sneha", "Rahul", "Kiran", "Arjun", "Aditi", "Vijay", "Shruti", "Sanjay", "Divya", "Kunal", "Lata", "Manish", "Nisha", "Ojas", "Pranav"};
		return names[(Math.abs(deptCode.hashCode()) + seq) % names.length];
	}

	private static String getLastNameForSequence(int seq) {
		String[] names = {"Sharma", "Verma", "Gupta", "Mehta", "Kumar", "Singh", "Patel", "Reddy", "Joshi", "Nair", "Rao", "Sen", "Desai", "Shah"};
		return names[seq % names.length];
	}
}
