def run_migrations(db):
    cursor = db.cursor()
    
    def add_col_if_missing(table, col, col_type):
        try:
            cursor.execute(f"SHOW COLUMNS FROM `{table}` LIKE %s", (col,))
            if not cursor.fetchone():
                cursor.execute(f"ALTER TABLE `{table}` ADD COLUMN `{col}` {col_type}")
        except Exception as e:
            print(f"Migration notice for {table}.{col}: {e}")

    # Migrate jobs table
    add_col_if_missing('jobs', 'status', "VARCHAR(50) DEFAULT 'Active'")
    add_col_if_missing('jobs', 'created_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP')
    add_col_if_missing('jobs', 'updated_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')

    # Migrate job_matches table
    add_col_if_missing('job_matches', 'matched_skills', 'TEXT')
    add_col_if_missing('job_matches', 'missing_skills', 'TEXT')
    add_col_if_missing('job_matches', 'additional_skills', 'TEXT')
    add_col_if_missing('job_matches', 'skill_score', 'FLOAT DEFAULT 0')
    add_col_if_missing('job_matches', 'semantic_score', 'FLOAT DEFAULT 0')
    add_col_if_missing('job_matches', 'experience_score', 'FLOAT DEFAULT 0')
    add_col_if_missing('job_matches', 'match_score', 'INT DEFAULT 0')
    add_col_if_missing('job_matches', 'explanation', 'TEXT')
    add_col_if_missing('job_matches', 'created_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP')
    add_col_if_missing('job_matches', 'updated_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')

    try:
        cursor.execute("SHOW INDEX FROM `job_matches` WHERE Key_name = 'uq_cand_job'")
        if not cursor.fetchone():
            cursor.execute("ALTER TABLE `job_matches` ADD UNIQUE KEY uq_cand_job (candidate_id, job_id)")
    except Exception as e:
        print(f"Index migration notice for job_matches.uq_cand_job: {e}")


    # Migrate resume_analysis table
    add_col_if_missing('resume_analysis', 'resume_id', 'INT DEFAULT NULL')
    add_col_if_missing('resume_analysis', 'extracted_education', 'TEXT')
    add_col_if_missing('resume_analysis', 'extracted_experience', 'TEXT')
    add_col_if_missing('resume_analysis', 'certifications', 'TEXT')
    add_col_if_missing('resume_analysis', 'skill_gaps', 'TEXT')
    add_col_if_missing('resume_analysis', 'formatting_score', 'INT DEFAULT 0')
    add_col_if_missing('resume_analysis', 'structure_score', 'INT DEFAULT 0')
    add_col_if_missing('resume_analysis', 'skills_score', 'INT DEFAULT 0')
    add_col_if_missing('resume_analysis', 'experience_score', 'INT DEFAULT 0')
    add_col_if_missing('resume_analysis', 'education_score', 'INT DEFAULT 0')
    add_col_if_missing('resume_analysis', 'completeness_score', 'INT DEFAULT 0')
    add_col_if_missing('resume_analysis', 'readability_score', 'INT DEFAULT 0')
    add_col_if_missing('resume_analysis', 'category_scores', 'TEXT')
    add_col_if_missing('resume_analysis', 'structured_data', 'LONGTEXT')
    add_col_if_missing('resume_analysis', 'problems', 'LONGTEXT')

    # Migrate certificates table
    add_col_if_missing('certificates', 'company_id', 'INT DEFAULT 1')
    add_col_if_missing('certificates', 'status', "VARCHAR(50) DEFAULT 'Active'")
    add_col_if_missing('certificates', 'created_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP')

    # Migrate applications table
    add_col_if_missing('applications', 'job_id', 'INT DEFAULT NULL')
    add_col_if_missing('applications', 'match_score', 'INT DEFAULT 0')
    add_col_if_missing('applications', 'interview_status', "VARCHAR(100) DEFAULT 'None'")
    add_col_if_missing('applications', 'applied_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP')
    add_col_if_missing('applications', 'updated_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')

    # Migrate interviews table
    add_col_if_missing('interviews', 'job_id', 'INT DEFAULT NULL')
    add_col_if_missing('interviews', 'status', "VARCHAR(50) DEFAULT 'Completed'")
    add_col_if_missing('interviews', 'interview_score', 'INT DEFAULT 0')
    add_col_if_missing('interviews', 'evaluation_data', 'TEXT')
    add_col_if_missing('interviews', 'strengths', 'TEXT')
    add_col_if_missing('interviews', 'weaknesses', 'TEXT')
    add_col_if_missing('interviews', 'report_summary', 'TEXT')
    add_col_if_missing('interviews', 'created_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP')

    # Migrate interview_questions table
    add_col_if_missing('interview_questions', 'category', "VARCHAR(100) DEFAULT 'Technical'")
    add_col_if_missing('interview_questions', 'difficulty', "VARCHAR(50) DEFAULT 'Medium'")
    add_col_if_missing('interview_questions', 'expected_keywords', 'TEXT')

    db.commit()


