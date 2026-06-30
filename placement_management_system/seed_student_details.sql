-- SQL Script to seed Student Details (Attendance, Skills, Projects, Notifications) and Company Requirements
USE placement_db;

-- 1. Clean up existing seeded details to make the script re-runnable
-- This ensures clean data without duplicate errors.
TRUNCATE TABLE student_skills;
TRUNCATE TABLE student_projects;
TRUNCATE TABLE attendance;
DELETE FROM notifications WHERE recipient_email <> 'manoj@gmail.com';
TRUNCATE TABLE company_skills;

-- 2. Ensure company_eligibility table exists
CREATE TABLE IF NOT EXISTS company_eligibility (
    company_id BIGINT PRIMARY KEY,
    min_cgpa DOUBLE,
    backlogs_allowed INT,
    min_attendance_percentage DOUBLE,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 3. Seed Company Skills Requirements
-- Get company IDs dynamically
SET @google_id = (SELECT id FROM companies WHERE name = 'Google' LIMIT 1);
SET @microsoft_id = (SELECT id FROM companies WHERE name = 'Microsoft' LIMIT 1);
SET @amazon_id = (SELECT id FROM companies WHERE name = 'Amazon' LIMIT 1);
SET @accenture_id = (SELECT id FROM companies WHERE name = 'Accenture' LIMIT 1);
SET @tcs_id = (SELECT id FROM companies WHERE name = 'TCS' LIMIT 1);

-- Seed Google
IF @google_id IS NOT NULL THEN
    INSERT INTO company_skills (company_id, skill_name, importance) VALUES
    (@google_id, 'Java', 'REQUIRED'),
    (@google_id, 'SQL', 'REQUIRED');
END IF;

-- Seed Microsoft
IF @microsoft_id IS NOT NULL THEN
    INSERT INTO company_skills (company_id, skill_name, importance) VALUES
    (@microsoft_id, 'C++', 'REQUIRED'),
    (@microsoft_id, 'Java', 'REQUIRED'),
    (@microsoft_id, 'SQL', 'REQUIRED');
END IF;

-- Seed Amazon
IF @amazon_id IS NOT NULL THEN
    INSERT INTO company_skills (company_id, skill_name, importance) VALUES
    (@amazon_id, 'Java', 'REQUIRED'),
    (@amazon_id, 'Python', 'REQUIRED'),
    (@amazon_id, 'AWS', 'REQUIRED');
END IF;

-- Seed Accenture
IF @accenture_id IS NOT NULL THEN
    INSERT INTO company_skills (company_id, skill_name, importance) VALUES
    (@accenture_id, 'Java', 'REQUIRED'),
    (@accenture_id, 'SQL', 'REQUIRED'),
    (@accenture_id, 'Agile', 'REQUIRED');
END IF;

-- Seed TCS
IF @tcs_id IS NOT NULL THEN
    INSERT INTO company_skills (company_id, skill_name, importance) VALUES
    (@tcs_id, 'Java', 'REQUIRED'),
    (@tcs_id, 'HTML', 'REQUIRED'),
    (@tcs_id, 'CSS', 'REQUIRED');
END IF;


-- 4. Stored Procedure to iterate through all students and seed their respective details
DROP PROCEDURE IF EXISTS SeedStudentDetails;

DELIMITER //

CREATE PROCEDURE SeedStudentDetails()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE stud_id BIGINT;
    DECLARE roll_no VARCHAR(255);
    DECLARE user_id_val BIGINT;
    DECLARE cgpa_val DOUBLE;
    DECLARE email_val VARCHAR(255);
    DECLARE first_name_val VARCHAR(255);
    DECLARE dept_id BIGINT;
    DECLARE dept_code VARCHAR(255);
    
    -- Variables for attendance loop
    DECLARE day_idx INT;
    DECLARE curr_date DATE;
    DECLARE rand_val DOUBLE;
    DECLARE target_pct DOUBLE;
    DECLARE att_status VARCHAR(50);

    -- Cursor to select students
    DECLARE cur CURSOR FOR 
        SELECT s.id, s.roll_number, s.cgpa, s.department_id, u.email, u.first_name 
        FROM students s
        LEFT JOIN users u ON s.user_id = u.id;
        
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur;

    read_loop: LOOP
        FETCH cur INTO stud_id, roll_no, cgpa_val, dept_id, email_val, first_name_val;
        IF done THEN
            LEAVE read_loop;
        END IF;

        -- Get Department Code
        SET dept_code = (SELECT code FROM departments WHERE id = dept_id LIMIT 1);
        IF dept_code IS NULL THEN
            SET dept_code = 'CSE';
        END IF;

        -- A. Seed Skills depending on Department
        IF dept_code = 'CSE' OR dept_code = 'IT' THEN
            INSERT INTO student_skills (student_id, skill_name, proficiency_level) VALUES
            (stud_id, 'Java', 'INTERMEDIATE'),
            (stud_id, 'SQL', 'ADVANCED'),
            (stud_id, 'HTML', 'ADVANCED');
            IF cgpa_val > 8.0 THEN
                INSERT INTO student_skills (student_id, skill_name, proficiency_level) VALUES (stud_id, 'React', 'INTERMEDIATE');
                INSERT INTO student_skills (student_id, skill_name, proficiency_level) VALUES (stud_id, 'C++', 'ADVANCED');
            END IF;
        ELSEIF dept_code = 'AIDS' THEN
            INSERT INTO student_skills (student_id, skill_name, proficiency_level) VALUES
            (stud_id, 'Python', 'ADVANCED'),
            (stud_id, 'SQL', 'INTERMEDIATE'),
            (stud_id, 'Machine Learning', 'INTERMEDIATE');
        ELSEIF dept_code = 'ECE' THEN
            INSERT INTO student_skills (student_id, skill_name, proficiency_level) VALUES
            (stud_id, 'C++', 'INTERMEDIATE'),
            (stud_id, 'Embedded Systems', 'ADVANCED'),
            (stud_id, 'Java', 'BEGINNER');
        ELSE -- EEE and others
            INSERT INTO student_skills (student_id, skill_name, proficiency_level) VALUES
            (stud_id, 'MATLAB', 'ADVANCED'),
            (stud_id, 'C', 'INTERMEDIATE'),
            (stud_id, 'Java', 'BEGINNER');
        END IF;

        -- B. Seed Projects depending on Department
        IF dept_code = 'CSE' OR dept_code = 'IT' THEN
            INSERT INTO student_projects (student_id, title, description, technologies) VALUES
            (stud_id, 'Placement Management System', 'A web application built to streamline college campus placement processes, tracking company requirements, applications, and student placement status.', 'Spring Boot, React, MySQL');
            IF cgpa_val > 8.0 THEN
                INSERT INTO student_projects (student_id, title, description, technologies) VALUES
                (stud_id, 'E-Commerce Portal', 'An online shopping system with payment integration, user authentication, and product recommendation features.', 'React, Node.js, MongoDB');
            END IF;
        ELSEIF dept_code = 'AIDS' THEN
            INSERT INTO student_projects (student_id, title, description, technologies) VALUES
            (stud_id, 'Predictive Analytics Dashboard', 'An AI-driven dashboard that analyzes historical student performance data and predicts future academic outcomes.', 'Python, Flask, Scikit-Learn');
        ELSEIF dept_code = 'ECE' OR dept_code = 'EEE' THEN
            INSERT INTO student_projects (student_id, title, description, technologies) VALUES
            (stud_id, 'IoT Smart Home Automation', 'A home automation system controlled remotely via a mobile app, utilizing microcontrollers and various sensors.', 'Arduino, C++, ESP8266, Firebase');
        END IF;

        -- C. Seed Attendance (20 days in June 2026)
        -- Attendance target rate based on CGPA and roll number
        SET target_pct = 0.8 + (IFNULL(cgpa_val, 7.0) - 6.0) * 0.05;
        -- Force lower attendance for roll numbers ending with 03 or 08 to test eligibility restrictions
        IF roll_no LIKE '%03' OR roll_no LIKE '%08' THEN
            SET target_pct = 0.65;
        END IF;
        
        -- Clamp between 0.60 and 0.95
        IF target_pct > 0.95 THEN
            SET target_pct = 0.95;
        ELSEIF target_pct < 0.60 THEN
            SET target_pct = 0.60;
        END IF;

        SET day_idx = 0;
        attendance_loop: WHILE day_idx < 20 DO
            SET curr_date = DATE_ADD('2026-06-01', INTERVAL day_idx DAY);
            -- Only record attendance on weekdays (Monday=0 to Friday=4, Saturday=5, Sunday=6)
            IF WEEKDAY(curr_date) < 5 THEN
                -- Generate a pseudo-random value between 0 and 1
                SET rand_val = RAND(stud_id + day_idx);
                IF rand_val > target_pct THEN
                    IF rand_val > (target_pct + 0.08) THEN
                        SET att_status = 'ABSENT';
                    ELSE
                        SET att_status = 'LATE';
                    END IF;
                ELSE
                    SET att_status = 'PRESENT';
                END IF;

                INSERT INTO attendance (student_id, `date`, status) VALUES (stud_id, curr_date, att_status);
            END IF;
            SET day_idx = day_idx + 1;
        END WHILE attendance_loop;

        -- D. Seed Student Notifications
        IF email_val IS NOT NULL THEN
            INSERT INTO notifications (recipient_email, title, message, sent_date, is_read) VALUES
            (email_val, 'Welcome to Placement Portal', CONCAT('Dear ', IFNULL(first_name_val, 'Student'), ', welcome to the Placement Management Portal. Please update your profile and resume.'), DATE_SUB(NOW(), INTERVAL 5 DAY), 1),
            (email_val, 'Google SDE Drive Announcement', 'Google is conducting a Software Engineer recruitment drive for 2026 graduates. Eligibility: Min 7.5 CGPA, 75% Attendance. Apply by July 10.', DATE_SUB(NOW(), INTERVAL 2 DAY), 0);
            
            IF cgpa_val >= 8.0 THEN
                INSERT INTO notifications (recipient_email, title, message, sent_date, is_read) VALUES
                (email_val, 'Microsoft Placement Opportunity', 'Microsoft SDE recruitment drive has been announced. Since your CGPA is above 8.0, you are highly encouraged to prepare C++ and Java and apply.', DATE_SUB(NOW(), INTERVAL 12 HOUR), 0);
            END IF;
        END IF;

    END LOOP read_loop;

    CLOSE cur;
END //

DELIMITER ;

-- Call the procedure to populate data
CALL SeedStudentDetails();

-- Clean up the procedure
DROP PROCEDURE IF EXISTS SeedStudentDetails;

-- 5. Synchronize the company eligibility table
INSERT INTO company_eligibility (company_id, min_cgpa, backlogs_allowed, min_attendance_percentage)
SELECT id, min_cgpa, backlogs_allowed, min_attendance_percentage 
FROM companies
ON DUPLICATE KEY UPDATE 
    min_cgpa = VALUES(min_cgpa), 
    backlogs_allowed = VALUES(backlogs_allowed), 
    min_attendance_percentage = VALUES(min_attendance_percentage);

-- 6. Verification Queries
SELECT COUNT(*) AS total_attendance_records FROM attendance;
SELECT COUNT(*) AS total_student_skills FROM student_skills;
SELECT COUNT(*) AS total_student_projects FROM student_projects;
SELECT COUNT(*) AS total_student_notifications FROM notifications WHERE recipient_email <> 'manoj@gmail.com';
SELECT COUNT(*) AS total_company_skills FROM company_skills;
SELECT * FROM company_eligibility;
