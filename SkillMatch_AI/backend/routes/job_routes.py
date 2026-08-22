from flask import Blueprint, request, jsonify, g
from database.db import get_db
from utils.auth_decorators import roles_required, check_resource_ownership

job_bp = Blueprint('jobs', __name__)

@job_bp.route('/create', methods=['POST'])
@roles_required('recruiter')
def create_job():
    data = request.json or {}
    recruiter_id = data.get('recruiter_id') or g.user.get('user_id')
    job_title = (data.get('job_title') or '').strip()
    required_skills = (data.get('required_skills') or '').strip()
    experience_required = data.get('experience_required', 0)
    description = (data.get('description') or '').strip()
    
    # Ownership: Recruiter can only post job under their own recruiter ID
    ok, err_resp = check_resource_ownership(recruiter_id, allow_recruiter=False)
    if not ok:
        return err_resp
        
    if not recruiter_id or not job_title or not required_skills:
        return jsonify({"error": "Missing required fields: recruiter_id, job_title, required_skills"}), 400
        
    try:
        experience_required = int(experience_required)
    except (ValueError, TypeError):
        experience_required = 0

    db = get_db()
    cursor = db.cursor()
    
    try:
        # Check recruiter existence
        cursor.execute("SELECT user_id FROM users WHERE user_id = ?", (str(recruiter_id),))
        recruiter = cursor.fetchone()
        if not recruiter:
            cursor.execute("SELECT recruiter_id FROM recruiters WHERE recruiter_id = ?", (str(recruiter_id),))
            recruiter = cursor.fetchone()
            
        if not recruiter:
            return jsonify({"error": "Recruiter not found"}), 404

        cursor.execute(
            '''INSERT INTO jobs (recruiter_id, job_title, required_skills, experience_required, description, status)
               VALUES (?, ?, ?, ?, ?, ?)''',
            (str(recruiter_id), job_title, required_skills, experience_required, description, 'Active')
        )
        job_id = cursor.lastrowid
        db.commit()
        
        return jsonify({
            "message": "Job created successfully",
            "job_id": job_id,
            "job": {
                "job_id": job_id,
                "recruiter_id": recruiter_id,
                "job_title": job_title,
                "required_skills": required_skills,
                "experience_required": experience_required,
                "description": description
            }
        }), 201
        
    except Exception as e:
        db.rollback()
        print(f"Error creating job: {e}")
        return jsonify({"error": f"Failed to create job: {str(e)}"}), 500

@job_bp.route('/', methods=['GET'])
def get_jobs():
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute('SELECT * FROM jobs ORDER BY created_at DESC')
        jobs = cursor.fetchall()
        
        result = []
        for job in jobs:
            result.append({
                "job_id": job['job_id'],
                "recruiter_id": job['recruiter_id'],
                "title": job['job_title'],
                "skills": job['required_skills'],
                "experience_required": job['experience_required'],
                "description": job['description'],
                "status": job.get('status', 'Active'),
                "created_at": str(job.get('created_at', ''))
            })
            
        return jsonify(result), 200
    except Exception as e:
        print(f"Error fetching jobs: {e}")
        return jsonify({"error": "Failed to fetch jobs"}), 500

@job_bp.route('/recruiter/count', methods=['GET'])
@roles_required('recruiter')
def get_jobs_count():
    recruiter_id = request.args.get('recruiter_id') or g.user.get('user_id')
    
    # Ownership check
    ok, err_resp = check_resource_ownership(recruiter_id, allow_recruiter=False)
    if not ok:
        return err_resp

    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute('SELECT COUNT(*) as count FROM jobs WHERE recruiter_id = ?', (str(recruiter_id),))
        row = cursor.fetchone()
        count = row['count'] if row else 0
        
        return jsonify({"count": count}), 200
    except Exception as e:
        print(f"Error counting jobs: {e}")
        return jsonify({"error": "Failed to count jobs"}), 500


@job_bp.route('/recruiter/applications', methods=['GET'])
@roles_required('recruiter')
def get_recruiter_applications():
    recruiter_id = g.user.get('user_id')
    db = get_db()
    cursor = db.cursor()
    try:
        # Fetch applications for jobs owned by this recruiter
        cursor.execute('''
            SELECT a.application_id, a.job_id, a.candidate_id, a.status, a.applied_at, a.updated_at,
                   a.match_score, a.interview_status,
                   j.job_title, u.name as candidate_name,
                   ra.resume_score,
                   COALESCE(i.interview_score, 0) as interview_score,
                   COALESCE(ra.extracted_skills, cp.skills, '') as skills
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            JOIN users u ON a.candidate_id = u.user_id
            LEFT JOIN candidate_profiles cp ON a.candidate_id = cp.candidate_id
            LEFT JOIN (
                SELECT candidate_id, resume_score, extracted_skills
                FROM resume_analysis
                WHERE (candidate_id, timestamp) IN (
                    SELECT candidate_id, MAX(timestamp)
                    FROM resume_analysis
                    GROUP BY candidate_id
                )
            ) ra ON a.candidate_id = ra.candidate_id
            LEFT JOIN (
                SELECT candidate_id, job_id, MAX(interview_score) as interview_score
                FROM interviews
                GROUP BY candidate_id, job_id
            ) i ON (a.candidate_id = i.candidate_id AND a.job_id = i.job_id)
            WHERE j.recruiter_id = ?
            ORDER BY a.applied_at DESC
        ''', (str(recruiter_id),))
        
        rows = cursor.fetchall()
        result = []
        for r in rows:
            skills_list = [s.strip() for s in (r['skills'] or '').split(',') if s.strip()]
            result.append({
                "application_id": r['application_id'],
                "job_id": r['job_id'],
                "candidate_id": r['candidate_id'],
                "candidate_name": r['candidate_name'],
                "job_title": r['job_title'],
                "match_score": r['match_score'] or 0,
                "resume_score": r['resume_score'] or 0,
                "interview_score": r['interview_score'] or 0,
                "skills": skills_list,
                "applied_at": str(r['applied_at'] or ''),
                "updated_at": str(r['updated_at'] or ''),
                "status": r['status'] or 'Applied',
                "interview_status": r['interview_status'] or 'None'
            })
        return jsonify(result), 200
    except Exception as e:
        print(f"Error fetching recruiter applications: {e}")
        return jsonify({"error": f"Failed to fetch applications: {str(e)}"}), 500

@job_bp.route('/applications/<int:application_id>/status', methods=['PATCH'])
@roles_required('recruiter')
def update_application_status(application_id):
    data = request.json or {}
    new_status = data.get('status')
    
    if not new_status:
        return jsonify({"error": "Missing status parameter"}), 400
        
    recruiter_id = g.user.get('user_id')
    db = get_db()
    cursor = db.cursor()
    
    try:
        # 1. Fetch current application & job ownership
        cursor.execute('''
            SELECT a.status, a.candidate_id, j.job_title, j.recruiter_id, u.name as candidate_name
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            JOIN users u ON a.candidate_id = u.user_id
            WHERE a.application_id = ?
        ''', (application_id,))
        app_row = cursor.fetchone()
        
        if not app_row:
            return jsonify({"error": "Application not found"}), 404
            
        if str(app_row['recruiter_id']) != str(recruiter_id):
            return jsonify({"error": "Forbidden: You do not own the job posting for this application."}), 403
            
        current_status = app_row['status']
        candidate_id = app_row['candidate_id']
        job_title = app_row['job_title']
        
        # 2. Validate transition
        allowed_transitions = {
            'Applied': ['Under Review'],
            'Under Review': ['Shortlisted', 'Rejected'],
            'Shortlisted': ['Interview'],
            'Interview': ['Selected', 'Rejected']
        }
        
        if new_status not in allowed_transitions.get(current_status, []):
            return jsonify({
                "error": f"Invalid transition: Cannot change status from '{current_status}' to '{new_status}'."
            }), 400
            
        # 3. Handle interview connection specifically
        interview_status = 'None'
        if new_status == 'Interview':
            interview_status = 'Scheduled'
            
        # 4. Perform update & notifications inside transaction (atomic safety)
        cursor.execute('''
            UPDATE applications 
            SET status = ?, interview_status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE application_id = ?
        ''', (new_status, interview_status, application_id))
        
        # Insert notification for candidate
        message = ""
        if new_status == 'Under Review':
            message = f"Your application for '{job_title}' is now under review."
        elif new_status == 'Shortlisted':
            message = f"You have been shortlisted for '{job_title}'."
        elif new_status == 'Interview':
            message = f"You have been selected for an interview for '{job_title}'."
        elif new_status == 'Rejected':
            message = f"Your application status has been updated."
        elif new_status == 'Selected':
            message = f"Congratulations! You have been selected for '{job_title}'."
            
        cursor.execute('''
            INSERT INTO notifications (user_id, message, type, is_read)
            VALUES (?, ?, ?, 0)
        ''', (str(candidate_id), message, 'info'))
        
        db.commit()
        
        return jsonify({
            "message": "Status updated successfully",
            "application_id": application_id,
            "status": new_status,
            "interview_status": interview_status
        }), 200
        
    except Exception as e:
        db.rollback()
        print(f"Error updating application status: {e}")
        return jsonify({"error": f"Failed to update status: {str(e)}"}), 500

@job_bp.route('/recruiter/stats', methods=['GET'])
@roles_required('recruiter')
def get_recruiter_stats():
    recruiter_id = g.user.get('user_id')
    db = get_db()
    cursor = db.cursor()
    try:
        # Total Jobs
        cursor.execute("SELECT COUNT(*) as count FROM jobs WHERE recruiter_id = ?", (str(recruiter_id),))
        row = cursor.fetchone()
        jobs_count = row['count'] if row else 0
        
        # Total Applications
        cursor.execute('''
            SELECT COUNT(*) as count 
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            WHERE j.recruiter_id = ?
        ''', (str(recruiter_id),))
        row_apps = cursor.fetchone()
        apps_count = row_apps['count'] if row_apps else 0
        
        # Shortlisted Candidates
        cursor.execute('''
            SELECT COUNT(*) as count 
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            WHERE j.recruiter_id = ? AND a.status = 'Shortlisted'
        ''', (str(recruiter_id),))
        row_short = cursor.fetchone()
        short_count = row_short['count'] if row_short else 0
        
        # Interviews
        cursor.execute('''
            SELECT COUNT(*) as count 
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            WHERE j.recruiter_id = ? AND a.status = 'Interview'
        ''', (str(recruiter_id),))
        row_int = cursor.fetchone()
        int_count = row_int['count'] if row_int else 0
        
        # Selected Candidates
        cursor.execute('''
            SELECT COUNT(*) as count 
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            WHERE j.recruiter_id = ? AND a.status = 'Selected'
        ''', (str(recruiter_id),))
        row_sel = cursor.fetchone()
        sel_count = row_sel['count'] if row_sel else 0
        
        return jsonify({
            "total_jobs": jobs_count,
            "total_applications": apps_count,
            "shortlisted": short_count,
            "interviews": int_count,
            "selected": sel_count
        }), 200
    except Exception as e:
        print(f"Error fetching recruiter stats: {e}")
        return jsonify({"error": "Failed to fetch recruiter stats"}), 500
