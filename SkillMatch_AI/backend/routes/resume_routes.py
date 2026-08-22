"""
Resume Upload & NLP Processing Blueprint for SkillMatch AI
Handles resume ingestion, multi-page text extraction, canonical skill extraction,
deterministic ATS scoring, 7-category breakdown, prioritized problem detection,
live simulation, and MySQL database persistence.
"""

import os
import json
import werkzeug.utils
from flask import Blueprint, request, jsonify, g
from database.db import get_db
from config import Config
from services.resume_parser import extract_text
from services.skill_extractor import (
    extract_skills,
    extract_education,
    extract_experience,
    extract_certifications,
    normalize_skill,
    extract_structured_resume
)
from services.scoring_engine import calculate_ats_evaluation, calculate_resume_score, calculate_ats_scores
from services.matching_engine import calculate_candidate_job_match, parse_skills_input
from services.question_generator import generate_questions
from utils.auth_decorators import jwt_required, roles_required, check_resource_ownership

resume_bp = Blueprint('resume', __name__)

@resume_bp.route('/upload', methods=['POST'])
@roles_required('candidate')
def upload_resume():
    # 1. File Validation
    if 'resume_file' not in request.files:
        return jsonify({"error": "No resume file attached in upload request."}), 400
        
    file = request.files['resume_file']
    if not file or not file.filename:
        return jsonify({"error": "No file selected for upload."}), 400

    candidate_id = request.form.get('candidate_id') or g.user.get('user_id')
    
    # 2. Verify Candidate Ownership
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=False)
    if not ok:
        return err_resp
        
    # 3. Validate File Extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in ['.pdf', '.docx', '.doc', '.txt']:
        return jsonify({"error": "Unsupported file format. Please upload a PDF or DOCX file."}), 400

    # 4. Parse Target Skills & Optional Job ID
    job_skills_raw = request.form.get('target_skills', '')
    job_id = request.form.get('job_id')
    target_skills = []
    if job_skills_raw:
        for s in job_skills_raw.split(','):
            cleaned_s = s.strip()
            if cleaned_s:
                norm_s = normalize_skill(cleaned_s)
                if norm_s and norm_s not in target_skills:
                    target_skills.append(norm_s)

    db = get_db()
    cursor = db.cursor()

    # If job_id provided and no explicit target_skills passed, fetch job requirements
    if job_id and not target_skills:
        try:
            cursor.execute("SELECT required_skills FROM jobs WHERE job_id = ?", (job_id,))
            j_row = cursor.fetchone()
            if j_row and j_row.get('required_skills'):
                target_skills = parse_skills_input(j_row['required_skills'])
        except Exception as e:
            print(f"Notice: Failed to fetch job skills for job {job_id}: {e}")

    # 5. Secure File Save
    safe_basename = werkzeug.utils.secure_filename(file.filename) or "resume"
    filename = f"{candidate_id}_{safe_basename}"
    file_path = os.path.join(Config.UPLOAD_FOLDER, filename)
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    
    try:
        file.save(file_path)
    except Exception as e:
        print(f"File save error: {e}")
        return jsonify({"error": "Failed to save file to server storage."}), 500

    # 6. Extract Text & NLP Processing
    try:
        text = extract_text(file_path)
    except ValueError as ve:
        # User-friendly validation error (e.g. empty file, scanned/image-only PDF, corrupt doc)
        return jsonify({"error": str(ve)}), 400
    except Exception as e:
        print(f"Unexpected extraction error: {e}")
        return jsonify({"error": f"Failed to extract readable text: {str(e)}"}), 500

    # 7. Extract Entities & Structured ATS Evaluation
    try:
        (
            overall_ats_score,
            strengths,
            improvements,
            missing_target_skills,
            matched_target_skills,
            category_scores,
            structured_data,
            problems
        ) = calculate_ats_evaluation(
            text=text,
            target_skills=target_skills
        )
        
        all_skills = structured_data.get("skills", {}).get("all", [])
        education_summary = extract_education(text)
        experience_summary = extract_experience(text)
        certifications_list = extract_certifications(text)
        
        # Tailored Interview Questions
        questions = generate_questions(all_skills)

        # Job Match calculation if target job supplied
        job_match_result = None
        if job_id:
            cursor.execute("SELECT * FROM jobs WHERE job_id = ?", (job_id,))
            job_obj = cursor.fetchone()
            if job_obj:
                cand_payload = {
                    "candidate_id": candidate_id,
                    "skills": all_skills,
                    "experience": experience_summary,
                    "text": text,
                    "resume_score": overall_ats_score
                }
                job_match_result = calculate_candidate_job_match(cand_payload, job_obj)
    except Exception as e:
        print(f"NLP Intelligence processing error: {e}")
        return jsonify({"error": f"AI evaluation failed: {str(e)}"}), 500

    # 8. Persist in MySQL Database
    try:
        # A. Resumes table (version history)
        cursor.execute('''
            INSERT INTO resumes (candidate_id, file_name, file_path, file_type, status)
            VALUES (?, ?, ?, ?, ?)
        ''', (str(candidate_id), file.filename, file_path, file_ext, 'processed'))
        resume_id = cursor.lastrowid

        # B. Candidate Profiles (upsert latest skills and experience)
        cursor.execute('''
            INSERT INTO candidate_profiles (candidate_id, skills, experience, resume_path)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                skills = VALUES(skills), 
                experience = VALUES(experience),
                resume_path = VALUES(resume_path)
        ''', (str(candidate_id), ",".join(all_skills), experience_summary, file_path))
        
        # C. Resume Analysis Record
        cursor.execute('''
            INSERT INTO resume_analysis (
                resume_id, candidate_id, extracted_skills, extracted_education, 
                extracted_experience, certifications, resume_score,
                formatting_score, structure_score, skills_score, experience_score,
                education_score, completeness_score, readability_score,
                category_scores, structured_data, problems,
                skill_gaps, strengths, improvements
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            resume_id, 
            str(candidate_id), 
            ",".join(all_skills), 
            education_summary, 
            experience_summary,
            ",".join(certifications_list),
            overall_ats_score,
            category_scores.get("formatting", 0),
            category_scores.get("structure", 0),
            category_scores.get("skills", 0),
            category_scores.get("experience", 0),
            category_scores.get("education", 0),
            category_scores.get("completeness", 0),
            category_scores.get("readability", 0),
            json.dumps(category_scores),
            json.dumps(structured_data),
            json.dumps(problems),
            ",".join(missing_target_skills), 
            "; ".join(strengths), 
            "; ".join(improvements)
        ))
        analysis_id = cursor.lastrowid
        
        # D. Interview Questions
        cursor.execute('DELETE FROM interview_questions WHERE candidate_id = ?', (str(candidate_id),))
        for q in questions:
            cursor.execute(
                'INSERT INTO interview_questions (candidate_id, skill, question) VALUES (?, ?, ?)',
                (str(candidate_id), q['skill'], q['question'])
            )
            
        db.commit()
        
        # 9. Return Complete Structured Response
        return jsonify({
            "id": analysis_id,
            "resume_id": resume_id,
            "message": "Resume uploaded and analyzed successfully",
            "ats_score": overall_ats_score,
            "resume_score": overall_ats_score,
            "category_scores": category_scores,
            "score_breakdown": category_scores,
            "structured_data": structured_data,
            "detected_sections": structured_data.get("detected_sections", []),
            "skills": all_skills,
            "skills_by_category": structured_data.get("skills", {}).get("by_category", {}),
            "matched_skills": matched_target_skills,
            "missing_skills": missing_target_skills,
            "education": education_summary,
            "experience": experience_summary,
            "structured_experience": structured_data.get("experience", []),
            "structured_education": structured_data.get("education", []),
            "projects": structured_data.get("projects", []),
            "certifications": certifications_list,
            "problems": problems,
            "strengths": strengths,
            "improvements": improvements,
            "suggestions": improvements,
            "job_match": job_match_result,
            "questions": questions
        }), 200
        
    except Exception as e:
        db.rollback()
        print(f"Error persisting resume analysis in database: {e}")
        return jsonify({"error": f"Database storage failed: {str(e)}"}), 500

@resume_bp.route('/analysis/<int:candidate_id>', methods=['GET'])
@jwt_required
def get_resume_analysis(candidate_id):
    """
    Retrieves latest stored ATS resume analysis for a candidate without re-upload.
    """
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=True)
    if not ok:
        return err_resp

    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute('''
            SELECT * FROM resume_analysis
            WHERE candidate_id = ?
            ORDER BY timestamp DESC LIMIT 1
        ''', (str(candidate_id),))
        row = cursor.fetchone()
        
        if not row:
            return jsonify({"error": "No resume analysis found for this candidate."}), 404
            
        category_scores = {}
        if row.get('category_scores'):
            try:
                category_scores = json.loads(row['category_scores'])
            except Exception:
                category_scores = {
                    "formatting": row.get('formatting_score', 80),
                    "structure": row.get('structure_score', 80),
                    "skills": row.get('skills_score', 80),
                    "experience": row.get('experience_score', 80),
                    "education": row.get('education_score', 80),
                    "completeness": row.get('completeness_score', 80),
                    "readability": row.get('readability_score', 80)
                }

        structured_data = {}
        if row.get('structured_data'):
            try:
                structured_data = json.loads(row['structured_data'])
            except Exception:
                structured_data = {}

        problems = []
        if row.get('problems'):
            try:
                problems = json.loads(row['problems'])
            except Exception:
                problems = []

        skills_list = [s.strip() for s in (row.get('extracted_skills') or '').split(',') if s.strip()]
        missing_list = [s.strip() for s in (row.get('skill_gaps') or '').split(',') if s.strip()]
        strengths_list = [s.strip() for s in (row.get('strengths') or '').split(';') if s.strip()]
        improvements_list = [s.strip() for s in (row.get('improvements') or '').split(';') if s.strip()]
        
        return jsonify({
            "id": row.get('analysis_id'),
            "resume_id": row.get('resume_id'),
            "ats_score": row.get('resume_score') or 0,
            "resume_score": row.get('resume_score') or 0,
            "category_scores": category_scores,
            "score_breakdown": category_scores,
            "structured_data": structured_data,
            "skills": skills_list,
            "missing_skills": missing_list,
            "education": row.get('extracted_education') or '',
            "experience": row.get('extracted_experience') or '',
            "certifications": [s.strip() for s in (row.get('certifications') or '').split(',') if s.strip()],
            "problems": problems,
            "strengths": strengths_list,
            "improvements": improvements_list,
            "suggestions": improvements_list
        }), 200
        
    except Exception as e:
        print(f"Error fetching resume analysis: {e}")
        return jsonify({"error": f"Failed to retrieve resume analysis: {str(e)}"}), 500

@resume_bp.route('/analyze-text', methods=['POST'])
@jwt_required
def simulate_resume_analysis():
    """
    Live ATS Resume Simulation Endpoint:
    Accepts raw resume text and calculates instant ATS score, category scores,
    problems, and improvements without modifying stored records.
    """
    data = request.json or {}
    text = data.get('text', '')
    target_skills_raw = data.get('target_skills', '')
    
    if not text or len(text.strip()) < 15:
        return jsonify({"error": "Please provide readable resume text (minimum 15 characters)."}), 400

    target_skills = []
    if isinstance(target_skills_raw, list):
        target_skills = target_skills_raw
    elif isinstance(target_skills_raw, str) and target_skills_raw:
        target_skills = [s.strip() for s in target_skills_raw.split(',') if s.strip()]

    try:
        (
            overall_ats_score,
            strengths,
            improvements,
            missing_target_skills,
            matched_target_skills,
            category_scores,
            structured_data,
            problems
        ) = calculate_ats_evaluation(
            text=text,
            target_skills=target_skills
        )

        all_skills = structured_data.get("skills", {}).get("all", [])

        return jsonify({
            "ats_score": overall_ats_score,
            "resume_score": overall_ats_score,
            "category_scores": category_scores,
            "score_breakdown": category_scores,
            "structured_data": structured_data,
            "skills": all_skills,
            "skills_by_category": structured_data.get("skills", {}).get("by_category", {}),
            "matched_skills": matched_target_skills,
            "missing_skills": missing_target_skills,
            "problems": problems,
            "strengths": strengths,
            "improvements": improvements,
            "suggestions": improvements
        }), 200

    except Exception as e:
        print(f"Simulation calculation error: {e}")
        return jsonify({"error": f"Simulation failed: {str(e)}"}), 500
