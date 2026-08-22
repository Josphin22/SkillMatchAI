import json

def generate_candidate_report(db, candidate_id):
    cursor = db.cursor()
    cursor.execute('''
        SELECT ra.*, 
               COALESCE(cp.skills, '') as profile_skills, 
               COALESCE(u.name, c.name, CONCAT('Candidate #', ra.candidate_id)) as candidate_name
        FROM resume_analysis ra
        LEFT JOIN candidate_profiles cp ON ra.candidate_id = cp.candidate_id
        LEFT JOIN users u ON ra.candidate_id = u.user_id
        LEFT JOIN candidates c ON ra.candidate_id = c.candidate_id
        WHERE ra.candidate_id = ?
        ORDER BY ra.timestamp DESC LIMIT 1
    ''', (candidate_id,))
    
    report = cursor.fetchone()
    if not report:
        return None
        
    cursor.execute('SELECT question, skill FROM interview_questions WHERE candidate_id = ?', (candidate_id,))
    questions = [q['question'] for q in cursor.fetchall()]
    
    skills_raw = report.get('extracted_skills') or ""
    skills_list = [s.strip() for s in skills_raw.split(',') if s.strip()]

    gaps_raw = report.get('skill_gaps') or ""
    gaps_list = [s.strip() for s in gaps_raw.split(',') if s.strip()]

    strengths_raw = report.get('strengths') or ""
    strengths_list = [s.strip() for s in strengths_raw.split(';') if s.strip()] or [strengths_raw] if strengths_raw else []

    improvements_raw = report.get('improvements') or ""
    improvements_list = [s.strip() for s in improvements_raw.split(';') if s.strip()] or [improvements_raw] if improvements_raw else []

    certs_raw = report.get('certifications') or ""
    certs_list = [s.strip() for s in certs_raw.split(',') if s.strip()]

    category_scores = {}
    if report.get('category_scores'):
        try:
            category_scores = json.loads(report['category_scores'])
        except Exception:
            pass
    if not category_scores:
        category_scores = {
            "formatting": report.get('formatting_score', 80),
            "structure": report.get('structure_score', 80),
            "skills": report.get('skills_score', 80),
            "experience": report.get('experience_score', 80),
            "education": report.get('education_score', 80),
            "completeness": report.get('completeness_score', 80),
            "readability": report.get('readability_score', 80)
        }

    structured_data = {}
    if report.get('structured_data'):
        try:
            structured_data = json.loads(report['structured_data'])
        except Exception:
            pass

    problems = []
    if report.get('problems'):
        try:
            problems = json.loads(report['problems'])
        except Exception:
            pass

    return {
        "candidate_name": report['candidate_name'],
        "ats_score": report['resume_score'] or 0,
        "resume_score": report['resume_score'] or 0,
        "interview_score": report['interview_score'] or 0,
        "overall_score": report['overall_score'] or 0,
        "category_scores": category_scores,
        "structured_data": structured_data,
        "problems": problems,
        "skills": skills_list,
        "education": report.get('extracted_education') or "",
        "experience": report.get('extracted_experience') or "",
        "certifications": certs_list,
        "skill_gaps": gaps_list,
        "questions": questions,
        "strengths": strengths_list,
        "improvements": improvements_list
    }
