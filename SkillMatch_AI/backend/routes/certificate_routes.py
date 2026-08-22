from flask import Blueprint, request, jsonify, send_file, g
from database.db import get_db
import json
import os
import re
from datetime import datetime
from services.certificate_generator import generate_certificate_id, generate_hash, generate_qr, create_certificate_pdf
from utils.auth_decorators import jwt_required, roles_required, check_resource_ownership

cert_bp = Blueprint('certificates', __name__)

def calculate_aggregate(resume, interview, skill):
    score = (0.4 * resume) + (0.3 * interview) + (0.3 * skill)
    return round(score)

@cert_bp.route('/issue', methods=['POST'])
@roles_required('recruiter', 'admin')
def issue_certificate():
    data = request.json or {}
    candidate_id = data.get('candidate_id')
    company_id = data.get('company_id', 1)
    
    if not candidate_id:
        return jsonify({"error": "Missing candidate_id"}), 400
        
    current_user_id = str(g.user.get('user_id'))
    current_role = (g.user.get('role') or '').lower()
    
    db = get_db()
    cursor = db.cursor()
    
    try:
        # 1. Verify Candidate identity exists
        cursor.execute("SELECT name FROM users WHERE user_id = ?", (str(candidate_id),))
        cand = cursor.fetchone()
        if not cand:
            return jsonify({"error": "Candidate identity not found."}), 404
        candidate_name = cand['name']
        
        # 2. Recruiter/Company authorization check
        if current_role == 'recruiter':
            cursor.execute("SELECT company_id, company_name FROM companies WHERE recruiter_id = ?", (current_user_id,))
            comp_rec = cursor.fetchone()
            if comp_rec:
                company_id = comp_rec['company_id']
                company_name = comp_rec['company_name']
            else:
                company_id = data.get('company_id', 1)
                cursor.execute("SELECT company_name FROM companies WHERE company_id = ?", (company_id,))
                c_row = cursor.fetchone()
                company_name = c_row['company_name'] if c_row else "SkillMatch AI Verification Authority"
        elif current_role == 'candidate':
            if str(candidate_id) != current_user_id:
                return jsonify({"error": "Candidates can only issue/request certificates for their own profile."}), 403
            company_name = "SkillMatch AI Verification Authority"
        else:
            # Admin role setup
            cursor.execute("SELECT company_id, company_name FROM companies WHERE company_id = ?", (company_id,))
            comp = cursor.fetchone()
            company_name = comp['company_name'] if comp else "SkillMatch AI Verification Authority"
        
        # 3. Retrieve scores from database records (source of truth, with payload fallbacks)
        # Fetch latest resume score
        cursor.execute("SELECT resume_score, extracted_skills FROM resume_analysis WHERE candidate_id = ? ORDER BY timestamp DESC LIMIT 1", (str(candidate_id),))
        res_row = cursor.fetchone()
        if res_row and res_row.get('resume_score') is not None:
            resume_score = int(res_row['resume_score'])
            extracted_skills = res_row['extracted_skills'] or "[]"
        elif data.get('resume_score') is not None:
            resume_score = int(data['resume_score'])
            extracted_skills = "[]"
        else:
            return jsonify({"error": "Candidate is missing a resume evaluation. Resume score is required."}), 400
        
        # Fetch latest completed interview score
        cursor.execute("SELECT interview_score FROM interviews WHERE candidate_id = ? AND status = 'Completed' ORDER BY created_at DESC LIMIT 1", (str(candidate_id),))
        int_row = cursor.fetchone()
        if int_row and int_row.get('interview_score') is not None:
            interview_score = int(int_row['interview_score'])
        elif data.get('interview_score') is not None:
            interview_score = int(data['interview_score'])
        else:
            return jsonify({"error": "Candidate is missing a completed interview evaluation. Interview score is required."}), 400
        
        # Fetch latest skill match score
        cursor.execute("SELECT match_score, job_id FROM job_matches WHERE candidate_id = ? ORDER BY created_at DESC LIMIT 1", (str(candidate_id),))
        match_row = cursor.fetchone()
        if match_row and match_row.get('match_score') is not None:
            skill_match_score = int(match_row['match_score'])
            job_id = match_row['job_id']
        elif data.get('skill_match_score') is not None:
            skill_match_score = int(data['skill_match_score'])
            job_id = 1
        else:
            return jsonify({"error": "Candidate is missing a job match evaluation. Skill match score is required."}), 400
        
        # Fetch role details
        role = data.get('role')
        if not role:
            cursor.execute("SELECT job_title FROM jobs WHERE job_id = ?", (job_id,))
            job_title_row = cursor.fetchone()
            role = job_title_row['job_title'] if job_title_row else "SkillMatch Verified Professional"

        # 4. Duplicate Certificate Protection
        cursor.execute('''
            SELECT * FROM certificates 
            WHERE candidate_id = ? AND company_id = ? AND role = ?
        ''', (str(candidate_id), company_id, role))
        existing_cert = cursor.fetchone()
        
        if existing_cert:
            return jsonify({
                "error": "Conflict: A certificate has already been issued for this candidate, company, and role.",
                "certificate_id": existing_cert['certificate_id']
            }), 409

        # Calculate deterministic overall score
        aggregate = calculate_aggregate(resume_score, interview_score, skill_match_score)
            
        cert_data = {
            "certificate_id": generate_certificate_id(),
            "candidate_id": str(candidate_id),
            "candidate_name": candidate_name,
            "role": role,
            "company_id": company_id,
            "company": company_name,
            "resume_score": resume_score,
            "skill_score": skill_match_score,
            "interview_score": interview_score,
            "final_score": aggregate,
            "skills": extracted_skills,
            "ai_suggestions": json.dumps(["Continuous Learning", "Maintain Skill Set"]),
            "issued_date": datetime.now().strftime("%B %d, %Y")
        }
        
        cert_data['verification_hash'] = generate_hash(cert_data)
        
        # Save to database
        cursor.execute('''
            INSERT INTO certificates (
                certificate_id, candidate_id, company_id, candidate_name, role, company,
                resume_score, skill_score, interview_score, final_score,
                skills, ai_suggestions, issued_date, verification_hash, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            cert_data['certificate_id'], cert_data['candidate_id'], cert_data['company_id'], cert_data['candidate_name'], 
            cert_data['role'], cert_data['company'], cert_data['resume_score'], 
            cert_data['skill_score'], cert_data['interview_score'], cert_data['final_score'], 
            cert_data['skills'], cert_data['ai_suggestions'], cert_data['issued_date'], 
            cert_data['verification_hash'], 'Active'
        ))
        
        qr_path = generate_qr(cert_data['certificate_id'])
        pdf_path = create_certificate_pdf(cert_data, qr_path)
        
        # Update pdf_path in ledger
        cursor.execute('UPDATE certificates SET verify_path = ? WHERE certificate_id = ?', (pdf_path, cert_data['certificate_id']))
        
        # Insert notification for candidate
        cursor.execute('''
            INSERT INTO notifications (user_id, message, type, is_read)
            VALUES (?, ?, ?, 0)
        ''', (str(candidate_id), f"Your SkillMatch AI certificate is available.", 'info'))
        
        db.commit()
        
        return jsonify({
            "status": "success",
            "certificate_id": cert_data['certificate_id'],
            "candidate_name": candidate_name,
            "aggregate_score": aggregate,
            "pdf_path": pdf_path,
            "verification_url": f"http://localhost:5173/verify/{cert_data['certificate_id']}"
        }), 201

    except Exception as e:
        db.rollback()
        print(f"Error issuing certificate: {e}")
        return jsonify({"error": f"Failed to issue certificate: {str(e)}"}), 500

@cert_bp.route('/candidate/<string:candidate_id>', methods=['GET'])
@jwt_required
def get_candidate_certificates(candidate_id):
    ok, err_resp = check_resource_ownership(candidate_id, allow_recruiter=True)
    if not ok:
        return err_resp

    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute('''
            SELECT c.*, 
                   COALESCE(comp.company_name, c.company) as company_name
            FROM certificates c
            LEFT JOIN companies comp ON c.company_id = comp.company_id
            WHERE c.candidate_id = ?
            ORDER BY c.created_at DESC
        ''', (str(candidate_id),))
        
        certs = cursor.fetchall()
        
        result = []
        for cert in certs:
            result.append({
                "certificate_id": cert['certificate_id'],
                "candidate_name": cert['candidate_name'],
                "company_name": cert['company_name'],
                "role": cert['role'],
                "aggregate_score": cert['final_score'],
                "resume_score": cert['resume_score'],
                "interview_score": cert['interview_score'],
                "skill_match_score": cert['skill_score'],
                "issued_date": cert['issued_date'],
                "verification_hash": cert.get('verification_hash')
            })
            
        return jsonify(result), 200
    except Exception as e:
        print(f"Error fetching certificates: {e}")
        return jsonify({"error": "Failed to fetch candidate certificates"}), 500

@cert_bp.route('/verify/<string:certificate_id>', methods=['GET'])
def verify_certificate(certificate_id):
    if not certificate_id:
        return jsonify({"error": "Missing certificate_id"}), 400

    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("SELECT * FROM certificates WHERE certificate_id = ?", (certificate_id,))
        cert = cursor.fetchone()
        
        if not cert:
            return jsonify({"status": "NOT_FOUND", "error": "Certificate Not Found"}), 404
            
        # Re-compute verification hash to detect tampering
        calculated_hash = generate_hash({
            "candidate_id": str(cert['candidate_id']),
            "certificate_id": cert['certificate_id'],
            "role": cert['role'],
            "final_score": cert['final_score'],
            "issued_date": cert['issued_date']
        })
        
        if calculated_hash != cert['verification_hash']:
            return jsonify({
                "status": "INVALID CERTIFICATE",
                "error": "Tamper Mismatch: Certificate cryptographic verification failed."
            }), 200

        return jsonify({
            "status": "VERIFIED",
            "certificate_id": cert['certificate_id'],
            "candidate": cert['candidate_name'],
            "company": cert['company'],
            "role": cert['role'],
            "issued_date": cert['issued_date'],
            "scores": {
                "resume": cert['resume_score'],
                "skill": cert['skill_score'],
                "interview": cert['interview_score'],
                "overall": cert['final_score']
            },
            "hash": cert['verification_hash']
        }), 200
    except Exception as e:
        print(f"Error verifying certificate: {e}")
        return jsonify({"status": "ERROR", "error": "Verification check failed"}), 500

@cert_bp.route('/download/<string:certificate_id>', methods=['GET'])
def download_certificate(certificate_id):
    # Traversal security check
    if not re.match(r'^[a-zA-Z0-9-]+$', certificate_id):
        return jsonify({"error": "Invalid Certificate ID format"}), 400

    file_path = os.path.join("certificates", f"{certificate_id}.pdf")
    if os.path.exists(file_path):
        return send_file(file_path, as_attachment=True)
    return jsonify({"error": "Certificate PDF not generated or not found"}), 404
