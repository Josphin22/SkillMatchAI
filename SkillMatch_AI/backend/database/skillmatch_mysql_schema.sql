-- SkillMatch AI MySQL Schema & Initial Data
CREATE DATABASE IF NOT EXISTS `skillmatch` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `skillmatch`;

-- 1. Candidates Table
CREATE TABLE IF NOT EXISTS `candidates` (
    `candidate_id` INT PRIMARY KEY AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) UNIQUE NOT NULL,
    `phone` VARCHAR(50),
    `password` VARCHAR(255),
    `provider` VARCHAR(50) DEFAULT 'local',
    `profile_completed` BOOLEAN DEFAULT 0
);

-- 2. Candidate Profiles Table
CREATE TABLE IF NOT EXISTS `candidate_profiles` (
    `candidate_id` VARCHAR(255) PRIMARY KEY,
    `cgpa` FLOAT,
    `twelfth_percentage` FLOAT,
    `skills` TEXT,
    `experience` TEXT,
    `resume_path` VARCHAR(500)
);

-- 3. Resume Analysis Table
CREATE TABLE IF NOT EXISTS `resume_analysis` (
    `analysis_id` INT PRIMARY KEY AUTO_INCREMENT,
    `candidate_id` VARCHAR(255),
    `extracted_skills` TEXT,
    `resume_score` INT,
    `interview_score` INT,
    `overall_score` INT,
    `strengths` TEXT,
    `improvements` TEXT,
    `timestamp` DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Interview Questions Table
CREATE TABLE IF NOT EXISTS `interview_questions` (
    `question_id` INT PRIMARY KEY AUTO_INCREMENT,
    `candidate_id` VARCHAR(255),
    `skill` VARCHAR(255),
    `question` TEXT
);

-- 5. Applications Table
CREATE TABLE IF NOT EXISTS `applications` (
    `application_id` INT PRIMARY KEY AUTO_INCREMENT,
    `candidate_id` VARCHAR(255),
    `company` VARCHAR(255),
    `job_role` VARCHAR(255),
    `status` VARCHAR(50) DEFAULT 'Pending'
);

-- 6. Candidate Education
CREATE TABLE IF NOT EXISTS `candidate_education` (
    `candidate_id` INT,
    `college` VARCHAR(255),
    `degree` VARCHAR(255),
    `department` VARCHAR(255),
    `cgpa` FLOAT,
    `twelve_percentage` FLOAT,
    `backlogs` INT,
    `grad_year` INT
);

-- 7. Candidate Experience
CREATE TABLE IF NOT EXISTS `candidate_experience` (
    `candidate_id` INT,
    `company` VARCHAR(255),
    `experience_years` INT,
    `achievements` TEXT,
    `projects` TEXT
);

-- 8. Candidate Skills
CREATE TABLE IF NOT EXISTS `candidate_skills` (
    `candidate_id` INT,
    `skill` VARCHAR(255)
);

-- 9. Companies Table
CREATE TABLE IF NOT EXISTS `companies` (
    `company_id` INT PRIMARY KEY AUTO_INCREMENT,
    `recruiter_id` INT,
    `company_name` VARCHAR(255),
    `website` VARCHAR(255)
);

-- 10. Hiring Needs Table
CREATE TABLE IF NOT EXISTS `hiring_needs` (
    `recruiter_id` INT,
    `description` TEXT
);

-- 11. Recruiters Table
CREATE TABLE IF NOT EXISTS `recruiters` (
    `recruiter_id` INT PRIMARY KEY AUTO_INCREMENT,
    `company_name` VARCHAR(255),
    `recruiter_name` VARCHAR(255),
    `name` VARCHAR(255),
    `phone` VARCHAR(50),
    `email` VARCHAR(255) UNIQUE,
    `password` VARCHAR(255),
    `provider` VARCHAR(50) DEFAULT 'local'
);

-- 12. Jobs Table
CREATE TABLE IF NOT EXISTS `jobs` (
    `job_id` INT PRIMARY KEY AUTO_INCREMENT,
    `recruiter_id` INT,
    `job_title` VARCHAR(255),
    `required_skills` TEXT,
    `experience_required` INT,
    `description` TEXT
);

-- 13. Job Matches Table
CREATE TABLE IF NOT EXISTS `job_matches` (
    `match_id` INT PRIMARY KEY AUTO_INCREMENT,
    `candidate_id` INT,
    `job_id` INT,
    `similarity_score` FLOAT
);

-- 14. Certificates Table
CREATE TABLE IF NOT EXISTS `certificates` (
    `certificate_id` VARCHAR(255) PRIMARY KEY,
    `candidate_id` VARCHAR(255),
    `candidate_name` VARCHAR(255),
    `role` VARCHAR(255),
    `company` VARCHAR(255),
    `resume_score` INT,
    `skill_score` INT,
    `interview_score` INT,
    `final_score` INT,
    `skills` TEXT,
    `ai_suggestions` TEXT,
    `issued_date` VARCHAR(100),
    `verification_hash` VARCHAR(255),
    `verify_path` VARCHAR(500)
);
