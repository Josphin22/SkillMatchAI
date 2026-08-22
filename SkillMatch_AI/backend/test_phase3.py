"""
SkillMatch AI - Phase 3 Automated Security & Authentication Test Suite
Tests JWT Authentication, Role-Based Authorization, Resource Ownership, and Security Hardening.
"""

import jwt
import bcrypt
import time
from datetime import datetime, timedelta
from app import create_app
from database.db import get_db
from utils.auth_decorators import JWT_SECRET

def run_tests():
    app = create_app()
    client = app.test_client()

    print("==================================================")
    print("  SKILLMATCH AI — PHASE 3 AUTH & SECURITY SUITE")
    print("==================================================")

    ts = int(time.time())
    cand_a_email = f"alice_sec_{ts}@skillmatch.ai"
    cand_b_email = f"charlie_sec_{ts}@skillmatch.ai"
    rec_a_email = f"bob_sec_{ts}@skillmatch.ai"
    rec_b_email = f"david_sec_{ts}@skillmatch.ai"
    password = "SecurePassword123"

    # --- 1. Candidate Registration & Password Hashing Verification ---
    print("\n[TEST 1] Candidate Registration & Password Hashing...")
    r = client.post('/api/auth/register', json={
        'name': 'Alice Security',
        'email': cand_a_email,
        'password': password,
        'role': 'candidate'
    })
    assert r.status_code == 201, f"Expected 201, got {r.status_code}: {r.get_json()}"
    cand_a_data = r.get_json()
    cand_a_id = cand_a_data['user_id']
    cand_a_token = cand_a_data['token']
    assert 'password' not in cand_a_data['user'], "Password exposed in response!"
    assert 'password_hash' not in cand_a_data['user'], "Password hash exposed in response!"
    
    # Check MySQL record
    with app.app_context():
        db = get_db()
        cur = db.cursor()
        cur.execute("SELECT password_hash FROM users WHERE user_id = ?", (cand_a_id,))
        user_row = cur.fetchone()
        assert user_row and user_row['password_hash'] != password, "Plaintext password stored in DB!"
        assert bcrypt.checkpw(password.encode('utf-8'), user_row['password_hash'].encode('utf-8')), "Password hash mismatch!"
    print("  -> PASS: Candidate registered safely with bcrypt hash.")

    # --- 2. Candidate B Registration ---
    print("\n[TEST 2] Candidate B Registration...")
    r = client.post('/api/auth/register', json={
        'name': 'Charlie Candidate',
        'email': cand_b_email,
        'password': password,
        'role': 'candidate'
    })
    assert r.status_code == 201
    cand_b_id = r.get_json()['user_id']
    cand_b_token = r.get_json()['token']
    print(f"  -> PASS: Candidate B registered with user_id={cand_b_id}")

    # --- 3. Recruiter A Registration ---
    print("\n[TEST 3] Recruiter A Registration...")
    r = client.post('/api/auth/register', json={
        'name': 'Bob Recruiter',
        'email': rec_a_email,
        'password': password,
        'role': 'recruiter'
    })
    assert r.status_code == 201
    rec_a_id = r.get_json()['user_id']
    rec_a_token = r.get_json()['token']
    print(f"  -> PASS: Recruiter A registered with user_id={rec_a_id}")

    # --- 4. Recruiter B Registration ---
    print("\n[TEST 4] Recruiter B Registration...")
    r = client.post('/api/auth/register', json={
        'name': 'David Recruiter',
        'email': rec_b_email,
        'password': password,
        'role': 'recruiter'
    })
    assert r.status_code == 201
    rec_b_id = r.get_json()['user_id']
    rec_b_token = r.get_json()['token']
    print(f"  -> PASS: Recruiter B registered with user_id={rec_b_id}")

    # --- 5. Duplicate Email Rejection (409 Conflict) ---
    print("\n[TEST 5] Duplicate Email Registration...")
    r = client.post('/api/auth/register', json={
        'name': 'Imposter Alice',
        'email': cand_a_email,
        'password': password,
        'role': 'candidate'
    })
    assert r.status_code == 409, f"Expected 409 Conflict, got {r.status_code}"
    print("  -> PASS: Duplicate email rejected with 409 Conflict.")

    # --- 6. Role Manipulation Protection (Reject 'admin', 'superuser') ---
    print("\n[TEST 6] Unauthorized Role Rejection...")
    r = client.post('/api/auth/register', json={
        'name': 'Hacker Admin',
        'email': f'hacker_{ts}@skillmatch.ai',
        'password': password,
        'role': 'admin'
    })
    assert r.status_code == 400, f"Expected 400 Bad Request, got {r.status_code}"
    print("  -> PASS: Arbitrary role 'admin' rejected with 400.")

    # --- 7. Email Format Validation ---
    print("\n[TEST 7] Invalid Email Format Rejection...")
    r = client.post('/api/auth/register', json={
        'name': 'Bad Email',
        'email': 'bad-email-not-valid',
        'password': password,
        'role': 'candidate'
    })
    assert r.status_code == 400, f"Expected 400 Bad Request, got {r.status_code}"
    print("  -> PASS: Invalid email format rejected with 400.")

    # --- 8. Short Password Validation ---
    print("\n[TEST 8] Password Minimum Length Rejection...")
    r = client.post('/api/auth/register', json={
        'name': 'Short Pass',
        'email': f'shortpass_{ts}@skillmatch.ai',
        'password': '123',
        'role': 'candidate'
    })
    assert r.status_code == 400, f"Expected 400 Bad Request, got {r.status_code}"
    print("  -> PASS: Short password rejected with 400.")

    # --- 9. Login Authentication Flow ---
    print("\n[TEST 9] User Login Flow & Claims Verification...")
    r = client.post('/api/auth/login', json={
        'email': cand_a_email,
        'password': password,
        'role': 'candidate'
    })
    assert r.status_code == 200
    login_data = r.get_json()
    assert 'token' in login_data
    decoded = jwt.decode(login_data['token'], JWT_SECRET, algorithms=['HS256'])
    assert decoded['user_id'] == cand_a_id
    assert decoded['role'] == 'candidate'
    assert 'exp' in decoded
    print("  -> PASS: Login verified, valid JWT decoded with role and expiration.")

    # --- 10. Login with Wrong Password (401 Unauthorized) ---
    print("\n[TEST 10] Login with Invalid Password...")
    r = client.post('/api/auth/login', json={
        'email': cand_a_email,
        'password': 'WrongPassword999',
        'role': 'candidate'
    })
    assert r.status_code == 401, f"Expected 401, got {r.status_code}"
    print("  -> PASS: Invalid password rejected with 401 Unauthorized.")

    # --- 11. Login with Mismatched Role (403 Forbidden) ---
    print("\n[TEST 11] Login with Mismatched Role...")
    r = client.post('/api/auth/login', json={
        'email': cand_a_email,
        'password': password,
        'role': 'recruiter'
    })
    assert r.status_code == 403, f"Expected 403, got {r.status_code}"
    print("  -> PASS: Candidate trying to login as recruiter rejected with 403.")

    # --- 12. Current User Profile Endpoint (/api/auth/me) ---
    print("\n[TEST 12] Authenticated /api/auth/me Endpoint...")
    r = client.get('/api/auth/me', headers={'Authorization': f'Bearer {cand_a_token}'})
    assert r.status_code == 200
    assert r.get_json()['user']['email'] == cand_a_email
    print("  -> PASS: /api/auth/me returns authenticated candidate profile.")

    # --- 13. Protected API without Token (401 Unauthorized) ---
    print("\n[TEST 13] Protected Route Missing Token...")
    r = client.get(f'/api/candidate/stats/{cand_a_id}')
    assert r.status_code == 401, f"Expected 401, got {r.status_code}"
    print("  -> PASS: Request without token rejected with 401.")

    # --- 14. Protected API with Malformed/Invalid Token (401 Unauthorized) ---
    print("\n[TEST 14] Protected Route with Malformed Token...")
    r = client.get(f'/api/candidate/stats/{cand_a_id}', headers={'Authorization': 'Bearer garbage.fake.token'})
    assert r.status_code == 401, f"Expected 401, got {r.status_code}"
    print("  -> PASS: Malformed token rejected with 401.")

    # --- 15. Protected API with Expired Token (401 Unauthorized) ---
    print("\n[TEST 15] Protected Route with Expired Token...")
    expired_payload = {
        'user_id': cand_a_id,
        'email': cand_a_email,
        'role': 'candidate',
        'iat': datetime.utcnow() - timedelta(days=5),
        'exp': datetime.utcnow() - timedelta(days=4)
    }
    expired_token = jwt.encode(expired_payload, JWT_SECRET, algorithm='HS256')
    r = client.get(f'/api/candidate/stats/{cand_a_id}', headers={'Authorization': f'Bearer {expired_token}'})
    assert r.status_code == 401, f"Expected 401, got {r.status_code}"
    print("  -> PASS: Expired token rejected with 401.")

    # --- 16. Role Authorization: Candidate Blocked from Recruiter API (403 Forbidden) ---
    print("\n[TEST 16] Candidate calling Recruiter-Only API (Job Creation)...")
    r = client.post('/api/jobs/create', 
        headers={'Authorization': f'Bearer {cand_a_token}'},
        json={
            'recruiter_id': cand_a_id,
            'job_title': 'Unauthorized Candidate Job',
            'required_skills': 'Python',
            'experience_required': 1
        }
    )
    assert r.status_code == 403, f"Expected 403 Forbidden, got {r.status_code}: {r.get_json()}"
    print("  -> PASS: Candidate blocked from creating jobs with 403 Forbidden.")

    # --- 17. Role Authorization: Recruiter A creating Job ---
    print("\n[TEST 17] Recruiter A creating Job (Authorized)...")
    r = client.post('/api/jobs/create', 
        headers={'Authorization': f'Bearer {rec_a_token}'},
        json={
            'recruiter_id': rec_a_id,
            'job_title': 'Recruiter A AI Engineer',
            'required_skills': 'Python, PyTorch, MySQL',
            'experience_required': 3,
            'description': 'AI Systems engineering.'
        }
    )
    assert r.status_code == 201, f"Expected 201, got {r.status_code}: {r.get_json()}"
    job_a_id = r.get_json()['job_id']
    print(f"  -> PASS: Recruiter A created Job #{job_a_id}.")

    # --- 18. Resource Ownership: Candidate A accessing Candidate B's Report ---
    print("\n[TEST 18] Resource Ownership: Candidate A querying Candidate B's report...")
    # First seed analysis for Candidate B
    with app.app_context():
        db = get_db()
        cur = db.cursor()
        cur.execute('''
            INSERT INTO resume_analysis (candidate_id, extracted_skills, resume_score, strengths, improvements)
            VALUES (?, ?, ?, ?, ?)
        ''', (str(cand_b_id), 'Java, Spring, MySQL', 82, 'Backend Skills', 'Learn Python'))
        cur.execute('''
            INSERT INTO candidate_profiles (candidate_id, skills)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE skills=VALUES(skills)
        ''', (str(cand_b_id), 'Java, Spring, MySQL'))
        db.commit()

    r = client.get(f'/api/candidate/report/{cand_b_id}', headers={'Authorization': f'Bearer {cand_a_token}'})
    assert r.status_code == 403, f"Expected 403 Access Denied, got {r.status_code}: {r.get_json()}"
    print("  -> PASS: Candidate A forbidden from viewing Candidate B's report (403).")

    # Candidate B viewing own report
    r = client.get(f'/api/candidate/report/{cand_b_id}', headers={'Authorization': f'Bearer {cand_b_token}'})
    assert r.status_code == 200, f"Expected 200 OK, got {r.status_code}: {r.get_json()}"
    print("  -> PASS: Candidate B can access own report (200 OK).")

    # --- 19. Resource Ownership: Recruiter B accessing Recruiter A's Job Candidates ---
    print("\n[TEST 19] Resource Ownership: Recruiter B viewing Recruiter A's private applicants...")
    # Seed a candidate match on Job A
    r_match = client.post('/api/match/candidate-job', 
        headers={'Authorization': f'Bearer {cand_b_token}'},
        json={'candidate_id': str(cand_b_id), 'job_id': job_a_id}
    )
    assert r_match.status_code == 200

    # Recruiter B attempts to view candidates for Job A (owned by Recruiter A)
    r = client.get(f'/api/match/recruiter/job-candidates/{job_a_id}', headers={'Authorization': f'Bearer {rec_b_token}'})
    assert r.status_code == 403, f"Expected 403 Access Denied, got {r.status_code}: {r.get_json()}"
    print("  -> PASS: Recruiter B forbidden from viewing Recruiter A's applicants (403).")

    # Recruiter A viewing own job applicants
    r = client.get(f'/api/match/recruiter/job-candidates/{job_a_id}', headers={'Authorization': f'Bearer {rec_a_token}'})
    assert r.status_code == 200, f"Expected 200 OK, got {r.status_code}: {r.get_json()}"
    print(f"  -> PASS: Recruiter A can access own job applicants (200 OK).")

    # --- 20. Public Route Verification (Certificate Public Verification) ---
    print("\n[TEST 20] Public Route Access (Certificate Verification)...")
    # Candidate B issues certificate
    r_cert = client.post('/api/certificates/issue',
        headers={'Authorization': f'Bearer {cand_b_token}'},
        json={
            'candidate_id': str(cand_b_id),
            'company_id': 1,
            'role': 'Java Backend Engineer',
            'resume_score': 82,
            'interview_score': 88,
            'skill_match_score': 85
        }
    )
    assert r_cert.status_code in [200, 201]
    cert_id = r_cert.get_json().get('certificate_id')
    assert cert_id

    # Public user verifies certificate without token
    r_verify = client.get(f'/api/certificates/verify/{cert_id}')
    assert r_verify.status_code == 200, f"Expected 200, got {r_verify.status_code}"
    assert r_verify.get_json()['status'] == 'VERIFIED'
    print(f"  -> PASS: Public verification works without JWT for certificate #{cert_id}.")

    # --- 21. SQL Injection Resistance ---
    print("\n[TEST 21] SQL Injection Resistance on Login & Register...")
    sqli_payload = "' OR '1'='1"
    r_sqli = client.post('/api/auth/login', json={'email': sqli_payload, 'password': 'randompassword'})
    assert r_sqli.status_code in [400, 401], f"Unexpected status: {r_sqli.status_code}"
    print("  -> PASS: SQL Injection attempt safely rejected.")

    print("\n==================================================")
    print("  ALL 21 PHASE 3 SECURITY & AUTH TESTS PASSED!")
    print("==================================================")

if __name__ == '__main__':
    run_tests()
