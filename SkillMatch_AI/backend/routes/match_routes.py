"""
Job Matching & Candidate Ranking Routes for SkillMatch AI
Provides explainable candidate-job matching, recruiter candidate ranking,
deterministic scoring, and filtering.
"""

from flask import Blueprint, request, jsonify, g
from database.db import get_db
from services.matching_engine import calculate_candidate_job_match, parse_skills_input
from utils.auth_decorators import jwt_required, roles_required, check_resource_ownership

match_bp = Blueprint('match', __name__)

@match_bp.route('/candidate-job', methods=['POST'])
@jwt_required
def match_candidate_to_job():
    data = request.json or {}
    candidate_id = data.get('candidate_id') or g.user.get('user_id')
    job_id = data.get('job_id')
    
    if not candidate_id or not job_id:
        return jsonify({"error": "Missing candidate_id or job_id in match request."}), 400
        
    # Check ownership: Candidate can run their own match; Recruiters can match candidates to jobs
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=True)
    if not ok:
        return err_resp
        
    db = get_db()
    cursor = db.cursor()
    
    try:
        # 1. Retrieve Candidate Data (Profile + Latest Resume Analysis)
        cursor.execute('''
            SELECT u.user_id, u.name, u.email,
                   COALESCE(cp.skills, '') as profile_skills,
                   COALESCE(cp.experience, '') as profile_experience,
                   ra.extracted_skills,
                   ra.extracted_experience,
                   ra.extracted_education,
                   ra.resume_score
            FROM users u
            LEFT JOIN candidate_profiles cp ON u.user_id = cp.candidate_id
            LEFT JOIN (
                SELECT candidate_id, extracted_skills, extracted_experience, extracted_education, resume_score
                FROM resume_analysis
                WHERE (candidate_id, timestamp) IN (
                    SELECT candidate_id, MAX(timestamp)
                    FROM resume_analysis
                    GROUP BY candidate_id
                )
            ) ra ON u.user_id = ra.candidate_id
            WHERE u.user_id = ? AND u.role = 'candidate'
        ''', (str(candidate_id),))
        candidate_row = cursor.fetchone()
        
        if not candidate_row:
            return jsonify({"error": f"Candidate with ID {candidate_id} not found."}), 404
            
        # 2. Retrieve Job Data
        cursor.execute('''
            SELECT job_id, recruiter_id, job_title, required_skills, 
                   experience_required, description, status
            FROM jobs 
            WHERE job_id = ?
        ''', (job_id,))
        job_row = cursor.fetchone()
        
        if not job_row:
            return jsonify({"error": f"Job with ID {job_id} not found."}), 404

        # Assemble Candidate Payload
        cand_skills_str = candidate_row.get('extracted_skills') or candidate_row.get('profile_skills') or ''
        cand_exp_str = candidate_row.get('extracted_experience') or candidate_row.get('profile_experience') or ''
        cand_edu_str = candidate_row.get('extracted_education') or ''
        cand_skills_list = parse_skills_input(cand_skills_str)
        
        cand_rich_text = f"{candidate_row.get('name', '')} {cand_skills_str} {cand_exp_str} {cand_edu_str}"

        candidate_data = {
            "candidate_id": candidate_id,
            "skills": cand_skills_list,
            "experience": cand_exp_str,
            "education": cand_edu_str,
            "text": cand_rich_text,
            "resume_score": candidate_row.get('resume_score') or 0
        }

        
        job_data = {
            "job_id": job_id,
            "job_title": job_row['job_title'],
            "required_skills": job_row.get('required_skills') or '',
            "experience_required": job_row.get('experience_required') or 0,
            "description": job_row.get('description') or ''
        }

        # 3. Calculate Deterministic & Explainable AI Match
        match_result = calculate_candidate_job_match(candidate_data, job_data)
        
        # 4. Persist in MySQL (job_matches table)
        matched_str = ",".join(match_result['matched_skills'])
        missing_str = ",".join(match_result['missing_skills'])
        additional_str = ",".join(match_result['additional_skills'])
        breakdown = match_result['score_breakdown']
        
        cursor.execute('''
            INSERT INTO job_matches (
                candidate_id, job_id, matched_skills, missing_skills, 
                additional_skills, similarity_score, skill_score, 
                semantic_score, experience_score, match_score, explanation
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                matched_skills = VALUES(matched_skills),
                missing_skills = VALUES(missing_skills),
                additional_skills = VALUES(additional_skills),
                similarity_score = VALUES(similarity_score),
                skill_score = VALUES(skill_score),
                semantic_score = VALUES(semantic_score),
                experience_score = VALUES(experience_score),
                match_score = VALUES(match_score),
                explanation = VALUES(explanation),
                updated_at = CURRENT_TIMESTAMP
        ''', (
            str(candidate_id),
            job_id,
            matched_str,
            missing_str,
            additional_str,
            match_result['similarity_score'],
            breakdown['skill_coverage_score'],
            breakdown['semantic_similarity_score'],
            breakdown['experience_score'],
            match_result['match_score'],
            match_result['explanation']
        ))
        db.commit()

        # 5. Return Clean Response Payload
        return jsonify({
            "candidate_id": candidate_id,
            "job_id": job_id,
            "job_title": job_row['job_title'],
            "match_score": match_result['match_score'],
            "similarity_score": match_result['similarity_score'],
            "match_percentage": match_result['match_score'],
            "score_breakdown": match_result['score_breakdown'],
            "matched_skills": match_result['matched_skills'],
            "missing_skills": match_result['missing_skills'],
            "additional_skills": match_result['additional_skills'],
            "experience_assessment": match_result['experience_assessment'],
            "explanation": match_result['explanation'],
            "explanation_points": match_result['explanation_points']
        }), 200

    except Exception as e:
        db.rollback()
        print(f"Error matching candidate to job: {e}")
        return jsonify({"error": f"Match evaluation failed: {str(e)}"}), 500

@match_bp.route('/recruiter/job-candidates/<int:job_id>', methods=['GET'])
@roles_required('recruiter')
def get_job_candidates(job_id):
    """
    Ranks candidates for a specific job posting.
    Supports filtering by min_score, skill, and min_experience.
    """
    if not job_id:
        return jsonify({"error": "Missing job_id parameter."}), 400

    db = get_db()
    cursor = db.cursor()
    
    try:
        # Check Job Ownership: Recruiter can only view candidates for their owned jobs
        cursor.execute("SELECT job_id, recruiter_id, job_title, required_skills, experience_required, description FROM jobs WHERE job_id = ?", (job_id,))
        job_row = cursor.fetchone()
        if not job_row:
            return jsonify({"error": "Job not found."}), 404
            
        if str(job_row['recruiter_id']) != str(g.user.get('user_id')):
            return jsonify({"error": "Access denied: You do not own this job posting."}), 403

        # Optional Query Parameters for Filtering
        min_score_filter = request.args.get('min_score', type=int)
        skill_filter = request.args.get('skill', type=str)

        # Retrieve All Candidates with matching records or profile associations
        cursor.execute('''
            SELECT u.user_id as candidate_id, u.name, u.email,
                   COALESCE(cp.skills, '') as profile_skills,
                   COALESCE(cp.experience, '') as profile_experience,
                   COALESCE(ra.resume_score, 0) as resume_score,
                   COALESCE(ra.extracted_skills, cp.skills, '') as extracted_skills,
                   COALESCE(ra.extracted_experience, cp.experience, '') as extracted_experience,
                   m.match_score,
                   m.similarity_score,
                   m.matched_skills,
                   m.missing_skills,
                   m.additional_skills,
                   m.explanation
            FROM users u
            JOIN candidate_profiles cp ON u.user_id = cp.candidate_id
            LEFT JOIN (
                SELECT candidate_id, extracted_skills, extracted_experience, resume_score
                FROM resume_analysis
                WHERE (candidate_id, timestamp) IN (
                    SELECT candidate_id, MAX(timestamp)
                    FROM resume_analysis
                    GROUP BY candidate_id
                )
            ) ra ON u.user_id = ra.candidate_id
            LEFT JOIN job_matches m ON (u.user_id = m.candidate_id AND m.job_id = ?)
            WHERE u.role = 'candidate'
        ''', (job_id,))
        
        rows = cursor.fetchall()
        ranked_candidates = []
        
        for r in rows:
            cand_id = r['candidate_id']
            cand_skills_str = r['extracted_skills'] or r['profile_skills'] or ''
            cand_exp_str = r['extracted_experience'] or r['profile_experience'] or ''
            
            # If match record already exists, use it; otherwise compute on the fly
            if r['match_score'] is not None:
                final_score = r['match_score']
                matched_list = [s.strip() for s in (r['matched_skills'] or '').split(',') if s.strip()]
                missing_list = [s.strip() for s in (r['missing_skills'] or '').split(',') if s.strip()]
                additional_list = [s.strip() for s in (r['additional_skills'] or '').split(',') if s.strip()]
                explanation_str = r['explanation'] or "Calculated match."
            else:
                candidate_data = {
                    "candidate_id": cand_id,
                    "skills": parse_skills_input(cand_skills_str),
                    "experience": cand_exp_str,
                    "resume_score": r['resume_score']
                }
                job_data = {
                    "job_id": job_id,
                    "job_title": job_row['job_title'],
                    "required_skills": job_row.get('required_skills') or '',
                    "experience_required": job_row.get('experience_required') or 0,
                    "description": job_row.get('description') or ''
                }
                match_res = calculate_candidate_job_match(candidate_data, job_data)
                final_score = match_res['match_score']
                matched_list = match_res['matched_skills']
                missing_list = match_res['missing_skills']
                additional_list = match_res['additional_skills']
                explanation_str = match_res['explanation']

            # Apply Filters
            if min_score_filter is not None and final_score < min_score_filter:
                continue
            if skill_filter and skill_filter.lower() not in [s.lower() for s in matched_list]:
                continue

            ranked_candidates.append({
                "candidate_id": cand_id,
                "candidate": r['name'] or f"Candidate #{cand_id}",
                "name": r['name'] or f"Candidate #{cand_id}",
                "email": r['email'] or '',
                "match_score": final_score,
                "resume_score": r['resume_score'],
                "skills": cand_skills_str,
                "matched_skills": matched_list,
                "missing_skills": missing_list,
                "additional_skills": additional_list,
                "experience": cand_exp_str or "Not specified",
                "explanation": explanation_str
            })

        # Deterministic Ranking: Match Score DESC, Resume Score DESC, Candidate ID ASC
        ranked_candidates.sort(
            key=lambda c: (-c['match_score'], -c['resume_score'], c['candidate_id'])
        )

        return jsonify(ranked_candidates), 200

    except Exception as e:
        print(f"Error fetching ranked job candidates: {e}")
        return jsonify({"error": f"Failed to retrieve ranked candidates: {str(e)}"}), 500

@match_bp.route('/recruiter/all-candidates', methods=['GET'])
@roles_required('recruiter')
def get_all_recruiter_candidates():
    """
    Returns pipeline of all candidate profiles for recruiter overview.
    """
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute('''
            SELECT u.user_id as candidate_id, u.name, u.email,
                   COALESCE(cp.skills, '') as skills,
                   COALESCE(cp.experience, '') as experience,
                   COALESCE(ra.resume_score, 0) as resume_score,
                   COALESCE(ra.overall_score, ra.resume_score, 0) as overall_score
            FROM users u
            JOIN candidate_profiles cp ON u.user_id = cp.candidate_id
            LEFT JOIN (
                SELECT candidate_id, resume_score, overall_score
                FROM resume_analysis
                WHERE (candidate_id, timestamp) IN (
                    SELECT candidate_id, MAX(timestamp)
                    FROM resume_analysis
                    GROUP BY candidate_id
                )
            ) ra ON u.user_id = ra.candidate_id
            WHERE u.role = 'candidate'
            ORDER BY ra.resume_score DESC, u.user_id ASC
        ''')
        rows = cursor.fetchall()
        candidates = []
        for r in rows:
            skills_list = [s.strip() for s in (r['skills'] or '').split(',') if s.strip()]
            candidates.append({
                "id": r['candidate_id'],
                "candidate_id": r['candidate_id'],
                "name": r['name'] or f"Candidate #{r['candidate_id']}",
                "email": r['email'] or '',
                "appliedRole": "Software Engineer",
                "skills": skills_list,
                "experience": r['experience'] or "Not specified",
                "resumeScore": r['resume_score'] or 70,
                "matchScore": r['overall_score'] or r['resume_score'] or 70,
                "status": "Active"
            })
        return jsonify(candidates), 200
    except Exception as e:
        print(f"Error fetching all candidates: {e}")
        return jsonify({"error": f"Failed to fetch candidates: {str(e)}"}), 500
