"""
AI Mock Interview & Evaluation Blueprint for SkillMatch AI
Handles question personalization, answer ingestion, deterministic AI evaluation,
scoring, and MySQL database persistence.
"""

from flask import Blueprint, request, jsonify, g
from database.db import get_db
from services.question_generator import generate_personalized_questions
from services.interview_evaluator import evaluate_interview_session
from services.scoring_engine import calculate_overall_score
from services.skill_extractor import parse_skills_input
from utils.auth_decorators import jwt_required, roles_required, check_resource_ownership
import json

interview_bp = Blueprint('interview', __name__)

@interview_bp.route('/questions/<int:candidate_id>', methods=['GET'])
@jwt_required
def get_questions(candidate_id):
    if not candidate_id:
        return jsonify({"error": "Missing candidate_id parameter."}), 400
        
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=True)
    if not ok:
        return err_resp
        
    job_id = request.args.get('job_id', type=int)

    db = get_db()
    cursor = db.cursor()
    try:
        # 1. Retrieve Candidate Profile & Analysis Data
        cursor.execute('''
            SELECT u.user_id, u.name,
                   COALESCE(cp.skills, '') as profile_skills,
                   COALESCE(cp.experience, '') as profile_experience,
                   ra.extracted_skills,
                   ra.extracted_experience,
                   ra.resume_score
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
        
        if not cand_row:
            return jsonify({"error": f"Candidate #{candidate_id} not found."}), 404

        cand_skills_str = cand_row.get('extracted_skills') or cand_row.get('profile_skills') or ''
        cand_exp_str = cand_row.get('extracted_experience') or cand_row.get('profile_experience') or ''
        
        candidate_info = {
            "skills": parse_skills_input(cand_skills_str),
            "experience": cand_exp_str
        }

        # 2. Retrieve Job Information if specified
        job_info = None
        if job_id:
            cursor.execute('SELECT job_title, required_skills, experience_required, description FROM jobs WHERE job_id = ?', (job_id,))
            job_row = cursor.fetchone()
            if job_row:
                job_info = {
                    "job_title": job_row['job_title'],
                    "required_skills": job_row['required_skills'],
                    "experience_required": job_row['experience_required'],
                    "description": job_row['description']
                }

        # 3. Generate Personalized Structured Questions
        questions = generate_personalized_questions(candidate_info, job_info)

        # 4. Store/Update in interview_questions Table
        cursor.execute('DELETE FROM interview_questions WHERE candidate_id = ?', (str(candidate_id),))
        for q in questions:
            cursor.execute('''
                INSERT INTO interview_questions (
                    candidate_id, skill, question, category, difficulty, expected_keywords
                )
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                str(candidate_id),
                q['skill'],
                q['question'],
                q.get('category', 'Technical'),
                q.get('difficulty', 'Medium'),
                json.dumps(q.get('expected_keywords', []))
            ))
            
        db.commit()

        # Format clean response for frontend
        sanitized_questions = []
        for q in questions:
            sanitized_questions.append({
                "id": q["id"],
                "category": q.get("category", "Technical"),
                "skill": q["skill"],
                "difficulty": q.get("difficulty", "Medium"),
                "question": q["question"]
            })

        return jsonify({"questions": sanitized_questions}), 200

    except Exception as e:
        db.rollback()
        print(f"Error fetching/generating interview questions: {e}")
        return jsonify({"error": f"Failed to generate interview questions: {str(e)}"}), 500

@interview_bp.route('/submit', methods=['POST'])
@roles_required('candidate')
def submit_interview():
    data = request.json or {}
    candidate_id = data.get('candidate_id') or g.user.get('user_id')
    report_id = data.get('report_id')
    job_id = data.get('job_id')
    answers = data.get('answers', [])
    
    # Verify candidate identity
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=False)
    if not ok:
        return err_resp

    db = get_db()
    cursor = db.cursor()
    
    try:
        # 1. Retrieve Candidate Questions from DB
        cursor.execute('''
            SELECT question_id, candidate_id, skill, question, category, difficulty, expected_keywords
            FROM interview_questions
            WHERE candidate_id = ?
            ORDER BY question_id ASC
        ''', (str(candidate_id),))
        question_rows = cursor.fetchall()
        
        if not question_rows:
            # If no stored questions exist yet, generate them dynamically
            cursor.execute('SELECT skills, experience FROM candidate_profiles WHERE candidate_id = ?', (str(candidate_id),))
            cp_row = cursor.fetchone() or {}
            questions_list = generate_personalized_questions({
                "skills": parse_skills_input(cp_row.get('skills', '')),
                "experience": cp_row.get('experience', '')
            })
        else:
            questions_list = []
            for idx, qr in enumerate(question_rows):
                kw = []
                if qr.get('expected_keywords'):
                    try:
                        kw = json.loads(qr['expected_keywords'])
                    except Exception:
                        kw = []
                questions_list.append({
                    "id": idx + 1,
                    "question_id": qr['question_id'],
                    "category": qr.get('category') or 'Technical',
                    "skill": qr.get('skill') or 'Engineering',
                    "difficulty": qr.get('difficulty') or 'Medium',
                    "question": qr['question'],
                    "expected_keywords": kw
                })

        # 2. Run Deterministic AI Evaluation
        eval_report = evaluate_interview_session(questions_list, answers)
        interview_score = eval_report['overall_score']
        
        # 3. Retrieve Latest Resume Score to Compute Overall Score
        if report_id:
            cursor.execute('SELECT analysis_id, resume_score, candidate_id FROM resume_analysis WHERE analysis_id = ?', (report_id,))
        else:
            cursor.execute('''
                SELECT analysis_id, resume_score, candidate_id 
                FROM resume_analysis 
                WHERE candidate_id = ? 
                ORDER BY timestamp DESC LIMIT 1
            ''', (str(candidate_id),))
            
        res_row = cursor.fetchone()
        
        if res_row:
            analysis_id = res_row['analysis_id']
            res_score = res_row['resume_score'] or 75
            overall_score = calculate_overall_score(res_score, interview_score)
            
            # Update resume_analysis with interview and overall score
            cursor.execute('''
                UPDATE resume_analysis 
                SET interview_score = ?, overall_score = ? 
                WHERE analysis_id = ?
            ''', (interview_score, overall_score, analysis_id))
        else:
            analysis_id = None
            res_score = 70
            overall_score = calculate_overall_score(res_score, interview_score)

        # 4. Store Session in interviews Table
        strengths_str = "; ".join(eval_report['strong_areas'])
        weaknesses_str = "; ".join(eval_report['weak_areas'])
        eval_data_json = json.dumps(eval_report['evaluations'])
        
        cursor.execute('''
            INSERT INTO interviews (
                candidate_id, job_id, status, interview_score, 
                evaluation_data, strengths, weaknesses, report_summary
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            str(candidate_id),
            job_id,
            'Completed',
            interview_score,
            eval_data_json,
            strengths_str,
            weaknesses_str,
            eval_report['summary']
        ))
        interview_id = cursor.lastrowid

        # Insert recruiter notification on interview completed inside transaction
        if job_id:
            cursor.execute("SELECT recruiter_id, job_title FROM jobs WHERE job_id = ?", (job_id,))
            j_row = cursor.fetchone()
            if j_row:
                rec_id = j_row['recruiter_id']
                j_title = j_row['job_title']
                cursor.execute("SELECT name FROM users WHERE user_id = ?", (str(candidate_id),))
                c_name_row = cursor.fetchone()
                c_name = c_name_row['name'] if c_name_row else "Candidate"
                cursor.execute('''
                    INSERT INTO notifications (user_id, message, type, is_read)
                    VALUES (?, ?, ?, 0)
                ''', (str(rec_id), f"Candidate {c_name} interview evaluation is available for '{j_title}'.", 'info'))
        
        db.commit()

        # 5. Return Clean Evaluation Payload
        return jsonify({
            "status": "success",
            "interview_id": interview_id,
            "candidate_id": candidate_id,
            "analysis_id": analysis_id,
            "interview_score": interview_score,
            "resume_score": res_score,
            "overall_score": overall_score,
            "evaluations": eval_report['evaluations'],
            "strong_areas": eval_report['strong_areas'],
            "weak_areas": eval_report['weak_areas'],
            "recommendations": eval_report['recommendations'],
            "report_summary": eval_report['summary']
        }), 200

    except Exception as e:
        db.rollback()
        print(f"Error submitting interview: {e}")
        return jsonify({"error": f"Interview evaluation failed: {str(e)}"}), 500
