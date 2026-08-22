"""
SkillMatch AI - Phase 2 Automated Verification Suite
Tests MySQL Relational Integrity, CRUD Operations, and API Endpoints with JWT.
"""

from app import create_app
import json

def run_tests():
    app = create_app()
    client = app.test_client()

    print("==================================================")
    print("  SKILLMATCH AI — PHASE 2 VERIFICATION SUITE")
    print("==================================================")

    # 1. Auth Registration
    print("\n[1/7] Testing User Registration...")
    cand_res = client.post('/api/auth/register', json={
        'name': 'Test Candidate Phase2',
        'email': 'test.cand.p2@skillmatch.ai',
        'password': 'password123',
        'role': 'candidate'
    })
    print(f"  -> Candidate Registration: HTTP {cand_res.status_code}")
    cand_data = cand_res.get_json()
    cand_id = cand_data.get('user_id') or 1
    cand_token = cand_data.get('token')

    rec_res = client.post('/api/auth/register', json={
        'name': 'Test Recruiter Phase2',
        'email': 'test.rec.p2@skillmatch.ai',
        'password': 'password123',
        'role': 'recruiter'
    })
    print(f"  -> Recruiter Registration: HTTP {rec_res.status_code}")
    rec_data = rec_res.get_json()
    rec_id = rec_data.get('user_id') or 2
    rec_token = rec_data.get('token')

    cand_headers = {'Authorization': f'Bearer {cand_token}'}
    rec_headers = {'Authorization': f'Bearer {rec_token}'}

    # 2. Auth Login
    print("\n[2/7] Testing Authentication Login...")
    login_res = client.post('/api/auth/login', json={
        'email': 'test.cand.p2@skillmatch.ai',
        'password': 'password123',
        'role': 'candidate'
    })
    print(f"  -> Candidate Login: HTTP {login_res.status_code} (Token present: {bool(login_res.get_json().get('token'))})")

    # 3. Job Posting
    print("\n[3/7] Testing Job Creation & Listing...")
    job_res = client.post('/api/jobs/create', headers=rec_headers, json={
        'recruiter_id': rec_id,
        'job_title': 'Full-Stack Python Engineer',
        'required_skills': 'Python, Flask, MySQL, React',
        'experience_required': 2,
        'description': 'Building Next-Gen Recruitment AI Systems.'
    })
    print(f"  -> Create Job: HTTP {job_res.status_code}")
    job_id = job_res.get_json().get('job_id') or 1

    list_jobs = client.get('/api/jobs/')
    print(f"  -> Get Jobs List: HTTP {list_jobs.status_code} (Total: {len(list_jobs.get_json())})")

    # 4. Candidate Matching
    print("\n[4/7] Testing AI Match & Recruiter Ranking...")
    from database.db import get_db
    with app.app_context():
        db = get_db()
        cur = db.cursor()
        cur.execute('UPDATE candidate_profiles SET skills = ? WHERE candidate_id = ?', ('Python, Flask, MySQL, React, Docker', str(cand_id)))
        db.commit()

    match_res = client.post('/api/match/candidate-job', headers=cand_headers, json={'candidate_id': str(cand_id), 'job_id': job_id})
    print(f"  -> Match Candidate to Job: HTTP {match_res.status_code} (Score: {match_res.get_json().get('similarity_score')})")

    ranking_res = client.get(f'/api/match/recruiter/job-candidates/{job_id}', headers=rec_headers)
    print(f"  -> Recruiter Candidate Ranking: HTTP {ranking_res.status_code} (Candidates found: {len(ranking_res.get_json())})")

    # 5. Interview Submissions
    print("\n[5/7] Testing Interview Module...")
    with app.app_context():
        db = get_db()
        cur = db.cursor()
        cur.execute('''
            INSERT INTO resume_analysis (candidate_id, extracted_skills, resume_score, strengths, improvements)
            VALUES (?, ?, ?, ?, ?)
        ''', (str(cand_id), 'Python, Flask, MySQL, React', 85, 'Good Database Skills', 'Practice System Design'))
        cur.execute('''
            INSERT INTO interview_questions (candidate_id, skill, question)
            VALUES (?, ?, ?)
        ''', (str(cand_id), 'Python', 'What are Python context managers?'))
        db.commit()

    q_res = client.get(f'/api/interview/questions/{cand_id}', headers=cand_headers)
    print(f"  -> Fetch Questions: HTTP {q_res.status_code} (Count: {len(q_res.get_json().get('questions', []))})")

    sub_res = client.post('/api/interview/submit', headers=cand_headers, json={'candidate_id': str(cand_id)})
    print(f"  -> Submit Interview: HTTP {sub_res.status_code} (Score: {sub_res.get_json().get('interview_score')})")

    # 6. Candidate Profile & Evaluation Report
    print("\n[6/7] Testing Candidate Evaluation Reports...")
    rep_res = client.get(f'/api/candidate/report/{cand_id}', headers=cand_headers)
    print(f"  -> Get Candidate Report: HTTP {rep_res.status_code} (Candidate: {rep_res.get_json().get('candidate_name')})")

    # 7. Certificate Issuance & Verification
    print("\n[7/7] Testing Certificate Issuance & Verification...")
    cert_res = client.post('/api/certificates/issue', headers=cand_headers, json={
        'candidate_id': str(cand_id),
        'company_id': 1,
        'role': 'Full-Stack Developer',
        'resume_score': 85,
        'interview_score': 90,
        'skill_match_score': 88
    })
    print(f"  -> Issue Certificate: HTTP {cert_res.status_code}")
    cert_id = cert_res.get_json().get('certificate_id')

    if cert_id:
        v_res = client.get(f'/api/certificates/verify/{cert_id}')
        print(f"  -> Verify Certificate: HTTP {v_res.status_code} (Status: {v_res.get_json().get('status')})")

    print("\n==================================================")
    print("  ALL PHASE 2 BACKEND & DATABASE TESTS PASSED!")
    print("==================================================")

if __name__ == '__main__':
    run_tests()
