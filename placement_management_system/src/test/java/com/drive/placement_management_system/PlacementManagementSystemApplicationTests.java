package com.drive.placement_management_system;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class PlacementManagementSystemApplicationTests {

	@Test
	void contextLoads() {
	}

	@Test
	void generateSampleResume() throws Exception {
		com.lowagie.text.Document document = new com.lowagie.text.Document();
		java.io.FileOutputStream fos = new java.io.FileOutputStream("sample_resume.pdf");
		com.lowagie.text.pdf.PdfWriter.getInstance(document, fos);
		document.open();

		com.lowagie.text.Font titleFont = com.lowagie.text.FontFactory.getFont(com.lowagie.text.FontFactory.HELVETICA_BOLD, 20, java.awt.Color.DARK_GRAY);
		com.lowagie.text.Font headingFont = com.lowagie.text.FontFactory.getFont(com.lowagie.text.FontFactory.HELVETICA_BOLD, 14, new java.awt.Color(0, 102, 204));
		com.lowagie.text.Font normalFont = com.lowagie.text.FontFactory.getFont(com.lowagie.text.FontFactory.HELVETICA, 11, java.awt.Color.BLACK);

		com.lowagie.text.Paragraph name = new com.lowagie.text.Paragraph("ADITYA SHARMA", titleFont);
		name.setAlignment(com.lowagie.text.Element.ALIGN_CENTER);
		document.add(name);

		com.lowagie.text.Paragraph contact = new com.lowagie.text.Paragraph("Email: aditya@mail.com | Phone: +91 98765 43210 | Roll Number: 22CSE01", normalFont);
		contact.setAlignment(com.lowagie.text.Element.ALIGN_CENTER);
		contact.setSpacingAfter(20);
		document.add(contact);

		document.add(new com.lowagie.text.Paragraph("EDUCATION", headingFont));
		document.add(new com.lowagie.text.Paragraph("Bachelor of Technology (B.Tech) - Computer Science & Engineering\nCGPA: 8.0 / 10.0 | Graduation Year: 2026", normalFont));
		
		com.lowagie.text.Paragraph eduSpacer = new com.lowagie.text.Paragraph(" ");
		eduSpacer.setSpacingAfter(10);
		document.add(eduSpacer);

		document.add(new com.lowagie.text.Paragraph("SKILL MATRIX", headingFont));
		document.add(new com.lowagie.text.Paragraph("Languages: Java, SQL, JavaScript, HTML/CSS\nFrameworks & Libraries: Spring Boot, Hibernate, React\nTools & Platforms: MySQL, Git, Postman, Maven", normalFont));
		document.add(eduSpacer);

		document.add(new com.lowagie.text.Paragraph("ACADEMIC PROJECTS", headingFont));
		document.add(new com.lowagie.text.Paragraph("Placement Management System\n- Designed and developed a secure REST API using Spring Boot, Hibernate, and MySQL.\n- Implemented JWT authentication and security role checks for administrators and placement officers.\n- Designed a clean, interactive single-page application (SPA) using vanilla HTML/CSS/JS for administration dashboards.", normalFont));
		document.add(eduSpacer);

		document.add(new com.lowagie.text.Paragraph("INTERNSHIPS & EXPERIENCE", headingFont));
		document.add(new com.lowagie.text.Paragraph("XYZ Corp - Software Development Intern\n- Assisted in coding and debugging backend services in Java.\n- Documented API endpoints and performed integration testing using Postman.", normalFont));

		document.close();
		fos.close();
		System.out.println("Generated sample_resume.pdf successfully.");
	}
}
