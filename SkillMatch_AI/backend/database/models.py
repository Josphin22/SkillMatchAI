def create_tables(db):
    cursor = db.cursor()
    
    # 1. Unified Users Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            user_id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255),
            role ENUM('candidate', 'recruiter', 'admin') DEFAULT 'candidate',
            phone VARCHAR(50),
            provider VARCHAR(50) DEFAULT 'local',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_users_email (email),
            INDEX idx_users_role (role)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 2. Candidates Table (Role Profile / Legacy compatibility)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS candidates (
            candidate_id INT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            phone VARCHAR(50),
            password VARCHAR(255),
            provider VARCHAR(50) DEFAULT 'local',
            profile_completed BOOLEAN DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')
    
    # 3. Candidate Profiles Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS candidate_profiles (
            candidate_id INT PRIMARY KEY,
            cgpa FLOAT DEFAULT NULL,
            twelfth_percentage FLOAT DEFAULT NULL,
            skills TEXT,
            experience TEXT,
            resume_path VARCHAR(500),
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 4. Resumes Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS resumes (
            resume_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            file_name VARCHAR(255) NOT NULL,
            file_path VARCHAR(500) NOT NULL,
            file_type VARCHAR(50),
            status VARCHAR(50) DEFAULT 'processed',
            uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_resumes_candidate (candidate_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')
    
    # 5. Resume Analysis Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS resume_analysis (
            analysis_id INT PRIMARY KEY AUTO_INCREMENT,
            resume_id INT DEFAULT NULL,
            candidate_id INT NOT NULL,
            extracted_skills TEXT,
            extracted_education TEXT,
            extracted_experience TEXT,
            certifications TEXT,
            resume_score INT DEFAULT 0,
            formatting_score INT DEFAULT 0,
            structure_score INT DEFAULT 0,
            skills_score INT DEFAULT 0,
            experience_score INT DEFAULT 0,
            education_score INT DEFAULT 0,
            completeness_score INT DEFAULT 0,
            readability_score INT DEFAULT 0,
            interview_score INT DEFAULT 0,
            overall_score INT DEFAULT 0,
            category_scores TEXT,
            structured_data LONGTEXT,
            problems LONGTEXT,
            skill_gaps TEXT,
            strengths TEXT,
            improvements TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_analysis_candidate (candidate_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    
    # 6. Interview Questions Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS interview_questions (
            question_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            skill VARCHAR(255),
            question TEXT NOT NULL,
            INDEX idx_iq_candidate (candidate_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 7. Interviews Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS interviews (
            interview_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            job_id INT DEFAULT NULL,
            status VARCHAR(50) DEFAULT 'Completed',
            interview_score INT DEFAULT 0,
            evaluation_data TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_interviews_candidate (candidate_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 8. Recruiters Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS recruiters (
            recruiter_id INT PRIMARY KEY,
            company_name VARCHAR(255),
            recruiter_name VARCHAR(255),
            name VARCHAR(255),
            phone VARCHAR(50),
            email VARCHAR(255) UNIQUE,
            password VARCHAR(255),
            provider VARCHAR(50) DEFAULT 'local',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 9. Companies Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS companies (
            company_id INT PRIMARY KEY AUTO_INCREMENT,
            recruiter_id INT DEFAULT NULL,
            company_name VARCHAR(255) NOT NULL,
            website VARCHAR(255)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 10. Jobs Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS jobs (
            job_id INT PRIMARY KEY AUTO_INCREMENT,
            recruiter_id INT NOT NULL,
            job_title VARCHAR(255) NOT NULL,
            required_skills TEXT NOT NULL,
            experience_required INT DEFAULT 0,
            description TEXT,
            status VARCHAR(50) DEFAULT 'Active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_jobs_recruiter (recruiter_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')
    
    # 11. Applications Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS applications (
            application_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            job_id INT DEFAULT NULL,
            company VARCHAR(255),
            job_role VARCHAR(255),
            status VARCHAR(50) DEFAULT 'Pending',
            match_score INT DEFAULT 0,
            interview_status VARCHAR(100) DEFAULT 'None',
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_app_candidate (candidate_id),
            INDEX idx_app_job (job_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 12. Candidate Education Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS candidate_education (
            education_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            college VARCHAR(255),
            degree VARCHAR(255),
            department VARCHAR(255),
            cgpa FLOAT DEFAULT NULL,
            twelve_percentage FLOAT DEFAULT NULL,
            backlogs INT DEFAULT 0,
            grad_year INT DEFAULT NULL,
            INDEX idx_edu_candidate (candidate_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 13. Candidate Experience Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS candidate_experience (
            experience_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            company VARCHAR(255),
            experience_years INT DEFAULT 0,
            achievements TEXT,
            projects TEXT,
            INDEX idx_exp_candidate (candidate_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 14. Candidate Skills Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS candidate_skills (
            skill_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            skill VARCHAR(255) NOT NULL,
            INDEX idx_skills_candidate (candidate_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')
    
    # 15. Job Matches Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS job_matches (
            match_id INT PRIMARY KEY AUTO_INCREMENT,
            candidate_id INT NOT NULL,
            job_id INT NOT NULL,
            matched_skills TEXT,
            missing_skills TEXT,
            similarity_score FLOAT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_match_candidate (candidate_id),
            INDEX idx_match_job (job_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')
    
    # 16. Certificates Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS certificates (
            certificate_id VARCHAR(255) PRIMARY KEY,
            candidate_id INT NOT NULL,
            company_id INT DEFAULT 1,
            candidate_name VARCHAR(255),
            role VARCHAR(255),
            company VARCHAR(255),
            resume_score INT DEFAULT 0,
            skill_score INT DEFAULT 0,
            interview_score INT DEFAULT 0,
            final_score INT DEFAULT 0,
            skills TEXT,
            ai_suggestions TEXT,
            issued_date VARCHAR(100),
            verification_hash VARCHAR(255),
            verify_path VARCHAR(500),
              status VARCHAR(50) DEFAULT 'Active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_cert_candidate (candidate_id),
            INDEX idx_cert_hash (verification_hash)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 17. Notifications Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS notifications (
            notification_id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT NOT NULL,
            message TEXT NOT NULL,
            type VARCHAR(50) DEFAULT 'info',
            is_read BOOLEAN DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_notif_user (user_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')

    # 18. Hiring Needs Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS hiring_needs (
            need_id INT PRIMARY KEY AUTO_INCREMENT,
            recruiter_id INT NOT NULL,
            description TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ''')
    
    db.commit()
