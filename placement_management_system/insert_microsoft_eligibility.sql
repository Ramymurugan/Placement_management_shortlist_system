-- SQL Script to insert Microsoft and its placement eligibility criteria
USE placement_db;

-- 1. Clean up existing records for Microsoft if any (makes the script re-runnable)
SET @company_name = 'Microsoft';

DELETE FROM company_batch_priorities WHERE company_id IN (SELECT id FROM companies WHERE name = @company_name);
DELETE FROM company_departments WHERE company_id IN (SELECT id FROM companies WHERE name = @company_name);
DELETE FROM company_skills WHERE company_id IN (SELECT id FROM companies WHERE name = @company_name);
DELETE FROM placement_drives WHERE company_id IN (SELECT id FROM companies WHERE name = @company_name);
DELETE FROM companies WHERE name = @company_name;

-- 2. Insert Microsoft into companies
INSERT INTO companies (name, industry, website, contact_email, min_cgpa, backlogs_allowed, min_attendance_percentage) 
VALUES (@company_name, 'Technology', 'https://microsoft.com', 'careers@microsoft.com', 8.0, 0, 80.0);

-- Get the ID of the newly inserted company
SET @company_id = LAST_INSERT_ID();

-- 3. Map Microsoft eligibility to departments (CSE, IT, AIDS)
INSERT INTO company_departments (company_id, department_id)
SELECT @company_id, id FROM departments WHERE code IN ('CSE', 'IT', 'AIDS');

-- 4. Insert required skills eligibility (C++, Java, SQL)
INSERT INTO company_skills (company_id, skill_name, importance) VALUES
(@company_id, 'C++', 'REQUIRED'),
(@company_id, 'Java', 'REQUIRED'),
(@company_id, 'SQL', 'REQUIRED');

-- 5. Insert Company Batch priorities (SDE0: 1, SDE1: 2, SDE2: 3, SDE3: 4, others: 5)
INSERT INTO company_batch_priorities (company_id, batch_id, priority)
SELECT @company_id, id, 
       CASE 
           WHEN name = 'SDE0' THEN 1
           WHEN name = 'SDE1' THEN 2
           WHEN name = 'SDE2' THEN 3
           WHEN name = 'SDE3' THEN 4
           ELSE 5
       END
FROM training_batches;

-- 6. Insert a sample Placement Drive for Microsoft
INSERT INTO placement_drives (company_id, title, drive_date, package_amount, minimum_cgpa, status, location)
VALUES (@company_id, 'Microsoft Software Engineer (SDE) Drive', '2026-08-20', 16.0, 8.0, 'UPCOMING', 'Campus Audits');

-- 7. Query values to verify insertion
SELECT * FROM companies WHERE id = @company_id;
SELECT c.name AS company, d.code AS eligible_dept FROM company_departments cd JOIN companies c ON cd.company_id = c.id JOIN departments d ON cd.department_id = d.id WHERE c.id = @company_id;
SELECT c.name AS company, cs.skill_name, cs.importance FROM company_skills cs JOIN companies c ON cs.company_id = c.id WHERE c.id = @company_id;
SELECT c.name AS company, tb.name AS batch, cbp.priority FROM company_batch_priorities cbp JOIN companies c ON cbp.company_id = c.id JOIN training_batches tb ON cbp.batch_id = tb.id WHERE c.id = @company_id;
SELECT * FROM placement_drives WHERE company_id = @company_id;
