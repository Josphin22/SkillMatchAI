from flask import Blueprint, request, jsonify, g
from database.db import get_db
from services.report_generator import generate_candidate_report
from services.matching_engine import calculate_candidate_job_match, parse_skills_input
from utils.auth_decorators import jwt_required, roles_required, check_resource_ownership

candidate_bp = Blueprint('candidate', __name__)

@candidate_bp.route('/report/<int:candidate_id>', methods=['GET'])
@jwt_required
def get_report(candidate_id):
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=True)
    if not ok:
        return err_resp
        
    db = get_db()
    report = generate_candidate_report(db, candidate_id)
    
    if not report:
        return jsonify({"error": "Report not found"}), 404
        
    return jsonify(report), 200

@candidate_bp.route('/stats/<int:candidate_id>', methods=['GET'])
@jwt_required
def get_stats(candidate_id):
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=True)
    if not ok:
        return err_resp

    db = get_db()
    cursor = db.cursor()
    
    cursor.execute('SELECT COUNT(*) as total FROM applications WHERE candidate_id = ?', (str(candidate_id),))
    row = cursor.fetchone()
    total = row['total'] if row else 0
    
    cursor.execute("SELECT COUNT(*) as count FROM applications WHERE candidate_id = ? AND status = 'Shortlisted'", (str(candidate_id),))
    row_s = cursor.fetchone()
    shortlisted = row_s['count'] if row_s else 0

    cursor.execute("SELECT COUNT(*) as count FROM applications WHERE candidate_id = ? AND status = 'Rejected'", (str(candidate_id),))
    row_r = cursor.fetchone()
    rejected = row_r['count'] if row_r else 0

    cursor.execute("SELECT COUNT(*) as count FROM applications WHERE candidate_id = ? AND status = 'Selected'", (str(candidate_id),))
    row_sel = cursor.fetchone()
    selected = row_sel['count'] if row_sel else 0
    
    return jsonify({
        "total_applications": total,
        "shortlisted": shortlisted,
        "pending": total - shortlisted - rejected - selected,
        "rejected": rejected,
        "selected": selected
    }), 200

@candidate_bp.route('/profile-score', methods=['GET'])
@jwt_required
def get_profile_score():
    req_cand_id = request.args.get('candidate_id')
    if req_cand_id:
        ok, err_resp = check_resource_ownership(req_cand_id, allow_recruiter=True)
        if not ok:
            return err_resp
        target_id = req_cand_id
    else:
        target_id = g.user.get('user_id')
        
    db = get_db()
    cursor = db.cursor()
    cursor.execute('''
        SELECT resume_score, interview_score, overall_score 
        FROM resume_analysis 
        WHERE candidate_id = ? 
        ORDER BY timestamp DESC LIMIT 1
    ''', (str(target_id),))
    row = cursor.fetchone()
    
    if row:
        return jsonify({
            "resume_score": row['resume_score'] or 0,
            "interview_score": row['interview_score'] or 0,
            "overall_score": row['overall_score'] or 0
        }), 200
        
    return jsonify({
        "resume_score": 0,
        "interview_score": 0,
        "overall_score": 0
    }), 200

@candidate_bp.route('/apply', methods=['POST'])
@roles_required('candidate')
def apply_for_job():
    data = request.json or {}
    job_id = data.get('job_id')
    candidate_id = data.get('candidate_id') or g.user.get('user_id')
    
    if not job_id:
        return jsonify({"error": "Missing job_id"}), 400
        
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=False)
    if not ok:
        return err_resp
        
    db = get_db()
    cursor = db.cursor()
    
    try:
        # Check job existence and active status
        cursor.execute("SELECT job_id, job_title, recruiter_id, status FROM jobs WHERE job_id = ?", (job_id,))
        job = cursor.fetchone()
        if not job:
            return jsonify({"error": "Job not found"}), 404
        if job.get('status') == 'Closed':
            return jsonify({"error": "Job is closed"}), 400
            
        job_title = job['job_title']
        recruiter_id = job['recruiter_id']
            
        # Check if already applied
        cursor.execute("SELECT application_id FROM applications WHERE job_id = ? AND candidate_id = ?", (job_id, str(candidate_id)))
        existing = cursor.fetchone()
        if existing:
            return jsonify({"error": "Conflict: Application already submitted for this job."}), 409
            
        # Fetch Candidate profile and Resume analysis to verify required application info
        cursor.execute('''
            SELECT cp.skills as profile_skills, cp.experience as profile_experience,
                   ra.extracted_skills, ra.extracted_experience, ra.resume_score
            FROM users u
            LEFT JOIN candidate_profiles cp ON u.user_id = cp.candidate_id
            LEFT JOIN (
                SELECT candidate_id, extracted_skills, extracted_experience, resume_score
                FROM resume_analysis
                WHERE (candidate_id, timestamp) IN (
                    SELECT candidate_id, MAX(timestamp)
                    FROM resume_analysis
                    GROUP BY candidate_id
                )
            ) ra ON u.user_id = ra.candidate_id
            WHERE u.user_id = ?
        ''', (str(candidate_id),))
        cand_row = cursor.fetchone()
        
        if not cand_row or (not cand_row.get('resume_score') and not cand_row.get('profile_skills')):
            return jsonify({"error": "Missing application info: Candidate must upload a resume before applying."}), 400
            
        cand_skills = cand_row.get('extracted_skills') or cand_row.get('profile_skills') or ''
        cand_exp = cand_row.get('extracted_experience') or cand_row.get('profile_experience') or ''
        resume_score = cand_row.get('resume_score') or 70
        
        candidate_data = {
            "candidate_id": candidate_id,
            "skills": parse_skills_input(cand_skills),
            "experience": cand_exp,
            "resume_score": resume_score
        }
        
        job_data = {
            "job_id": job_id,
            "job_title": job_title,
            "required_skills": job.get('required_skills', ''),
            "experience_required": job.get('experience_required', 0),
            "description": job.get('description', '')
        }
        
        # Calculate real match score using matching engine
        match_res = calculate_candidate_job_match(candidate_data, job_data)
        match_score = match_res.get('match_score', 0)
        
        # Get company name
        cursor.execute("SELECT company_name FROM companies WHERE recruiter_id = ?", (str(recruiter_id),))
        comp_row = cursor.fetchone()
        company_name = comp_row['company_name'] if comp_row else f"Company #{recruiter_id}"
        
        # Safe transaction atomic inserts
        cursor.execute('''
            INSERT INTO applications (job_id, candidate_id, company, job_role, status, match_score)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (job_id, str(candidate_id), company_name, job_title, 'Applied', match_score))
        app_id = cursor.lastrowid
        
        # Save matching details to job_matches table
        cursor.execute('''
            INSERT INTO job_matches (candidate_id, job_id, matched_skills, missing_skills, similarity_score, match_score)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                matched_skills = VALUES(matched_skills),
                missing_skills = VALUES(missing_skills),
                similarity_score = VALUES(similarity_score),
                match_score = VALUES(match_score)
        ''', (
            str(candidate_id), 
            job_id, 
            ",".join(match_res.get('matched_skills', [])), 
            ",".join(match_res.get('missing_skills', [])),
            match_res.get('similarity_score', 0.0),
            match_score
        ))

        # Insert notifications inside transaction (atomic safety)
        cursor.execute('''
            INSERT INTO notifications (user_id, message, type, is_read)
            VALUES (?, ?, ?, 0)
        ''', (str(candidate_id), f"Your application for '{job_title}' has been submitted.", 'info'))

        cursor.execute("SELECT name FROM users WHERE user_id = ?", (str(candidate_id),))
        cand_name_row = cursor.fetchone()
        cand_name = cand_name_row['name'] if cand_name_row else "A candidate"
        
        cursor.execute('''
            INSERT INTO notifications (user_id, message, type, is_read)
            VALUES (?, ?, ?, 0)
        ''', (str(recruiter_id), f"A new candidate {cand_name} has applied for '{job_title}'.", 'info'))

        db.commit()
        
        return jsonify({
            "message": "Application submitted successfully",
            "application_id": app_id,
            "job_id": job_id,
            "candidate_id": candidate_id,
            "status": "Applied",
            "match_score": match_score
        }), 201
    except Exception as e:
        db.rollback()
        print(f"Error applying for job: {e}")
        return jsonify({"error": f"Failed to apply: {str(e)}"}), 500

@candidate_bp.route('/applications/<int:candidate_id>', methods=['GET'])
@jwt_required
def get_candidate_applications(candidate_id):
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=True)
    if not ok:
        return err_resp
        
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute('''
            SELECT a.application_id, a.job_id, a.candidate_id, a.status, a.applied_at, a.updated_at,
                   a.match_score, a.interview_status,
                   j.job_title, j.required_skills, j.experience_required, j.description,
                   c.company_name
            FROM applications a
            LEFT JOIN jobs j ON a.job_id = j.job_id
            LEFT JOIN recruiters r ON j.recruiter_id = r.recruiter_id
            LEFT JOIN companies c ON r.recruiter_id = c.recruiter_id
            WHERE a.candidate_id = ?
            ORDER BY a.applied_at DESC
        ''', (str(candidate_id),))
        rows = cursor.fetchall()
        
        apps = []
        for r in rows:
            apps.append({
                "id": r['application_id'],
                "job_id": r['job_id'],
                "job_title": r['job_title'] or 'Engineering Role',
                "company": r['company_name'] or 'SkillMatch Partner',
                "required_skills": [s.strip() for s in (r['required_skills'] or '').split(',') if s.strip()],
                "status": r['status'] or 'Applied',
                "match_score": r['match_score'] or 0,
                "applied_at": str(r['applied_at'] or ''),
                "updated_at": str(r['updated_at'] or ''),
                "interview_status": r['interview_status'] or 'None'
            })
            
        return jsonify(apps), 200
    except Exception as e:
        print(f"Error fetching candidate applications: {e}")
        return jsonify({"error": f"Failed to fetch applications: {str(e)}"}), 500
