# test_phase8.py
"""
SkillMatch AI - Phase 8 Certificate System Test Suite
Tests:
- Test 1: Successful Certificate Issuance by Recruiter
- Test 2: Restrict Candidate Self-Issuance / Unauthorized Roles (403)
- Test 3: Block Certificate Issuance on Missing Evaluation Data (400)
- Test 4: Prevent Duplicate Certificate Generation (409 Conflict)
- Test 5: Verify Active Certificate and Tamper-Proof Cryptographic Hash (200, status=VERIFIED)
- Test 6: Detect Database Tampering / Mismatched Verification Hash (200, status=INVALID CERTIFICATE)
- Test 7: Download Path Traversal Defenses (400 Bad Request)
- Test 8: Public Verification Not Found Handling (404)
"""

import unittest
import json
import re
import os
import hashlib
from app import create_app
from database.db import get_db

class TestPhase8Certificates(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.cand_email = "cand_p8@example.com"
        cls.recruiter_email = "recruiter_p8@example.com"
        cls.unauth_email = "unauth_p8@example.com"
        cls.password = "P4ssword123!"

    def setUp(self):
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            # Clean up test users
            cursor.execute("DELETE FROM users WHERE email IN (?, ?, ?)", (
                self.cand_email, self.recruiter_email, self.unauth_email
            ))
            cursor.execute("DELETE FROM certificates WHERE candidate_id IN (SELECT user_id FROM users WHERE email = ?)", (self.cand_email,))
            db.commit()

        # 1. Register Recruiter
        res_rec = self.client.post('/api/auth/register', json={
            "email": self.recruiter_email, "password": self.password, "role": "recruiter", "name": "Phase8 Recruiter"
        })
        self.recruiter_id = json.loads(res_rec.data)['user_id']
        self.rec_token = json.loads(res_rec.data)['token']
        self.rec_headers = {"Authorization": f"Bearer {self.rec_token}"}

        # 2. Register Candidate
        res_cand = self.client.post('/api/auth/register', json={
            "email": self.cand_email, "password": self.password, "role": "candidate", "name": "Phase8 Candidate"
        })
        self.cand_id = json.loads(res_cand.data)['user_id']
        self.cand_token = json.loads(res_cand.data)['token']
        self.cand_headers = {"Authorization": f"Bearer {self.cand_token}"}

        # 3. Create Job
        res_job = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.recruiter_id,
            "job_title": "Senior Staff Rust Developer",
            "required_skills": "Rust, Actix, WebAssembly",
            "experience_required": 5,
            "description": "Develop high performance backend systems in Rust."
        }, headers=self.rec_headers)
        self.job_id = json.loads(res_job.data)['job_id']

        # Populate company for recruiter
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('''
                INSERT INTO companies (recruiter_id, company_name)
                VALUES (?, ?)
            ''', (str(self.recruiter_id), "Rustaceous Solutions Inc"))
            
            # Setup recruiter relationship to candidate in job_matches & applications
            cursor.execute('''
                INSERT INTO applications (candidate_id, job_id, company, job_role, status)
                VALUES (?, ?, ?, ?, ?)
            ''', (str(self.cand_id), self.job_id, "Rustaceous Solutions Inc", "Senior Staff Rust Developer", "Pending"))
            db.commit()

    def test_01_missing_evaluation_data(self):
        """Test 3: Block Certificate Issuance on Missing Evaluation Data (400)"""
        # When no scores are in DB, issuing certificate should fail
        res = self.client.post('/api/certificates/issue', json={
            "candidate_id": self.cand_id,
            "company_id": 1
        }, headers=self.rec_headers)
        
        self.assertEqual(res.status_code, 400)
        data = json.loads(res.data)
        self.assertIn("error", data)
        self.assertIn("missing", data["error"].lower())

    def test_02_restrict_candidate_self_issuance(self):
        """Test 2: Restrict Candidate Self-Issuance / Unauthorized Roles (403)"""
        res = self.client.post('/api/certificates/issue', json={
            "candidate_id": self.cand_id,
            "company_id": 1
        }, headers=self.cand_headers)
        
        # Candidate cannot issue certificates arbitrarily
        self.assertEqual(res.status_code, 403)
        data = json.loads(res.data)
        self.assertIn("error", data)

    def test_03_successful_issuance_and_verification(self):
        """Test 1, 5, and 7: Successful Recruiter Issuance, Verification & Download Traversal Check"""
        # Populate scores in DB
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            # 1. Resume Score
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_id), "Rust, Actix, WebAssembly", "5 Years experience in Rust", 90))
            
            # 2. Interview Score
            cursor.execute('''
                INSERT INTO interviews (candidate_id, job_id, status, interview_score, evaluation_data)
                VALUES (?, ?, ?, ?, ?)
            ''', (str(self.cand_id), self.job_id, "Completed", 85, "{}"))
            
            # 3. Match Score
            cursor.execute('''
                INSERT INTO job_matches (candidate_id, job_id, matched_skills, missing_skills, similarity_score, match_score)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (str(self.cand_id), self.job_id, "Rust, Actix", "WebAssembly", 0.8, 80))
            db.commit()

        # Issue Certificate
        res = self.client.post('/api/certificates/issue', json={
            "candidate_id": self.cand_id,
            "company_id": 1
        }, headers=self.rec_headers)
        
        self.assertEqual(res.status_code, 201)
        data = json.loads(res.data)
        self.assertEqual(data["status"], "success")
        self.assertIn("certificate_id", data)
        self.assertIn("pdf_path", data)
        
        cert_id = data["certificate_id"]
        
        # Expected aggregate score calculation:
        # (0.4 * 90) + (0.3 * 85) + (0.3 * 80) = 36 + 25.5 + 24 = 85.5 -> round = 86
        self.assertEqual(data["aggregate_score"], 86)

        # Test 4: Prevent Duplicate Certificate Generation
        res_dup = self.client.post('/api/certificates/issue', json={
            "candidate_id": self.cand_id,
            "company_id": 1
        }, headers=self.rec_headers)
        self.assertEqual(res_dup.status_code, 409)
        self.assertIn("error", json.loads(res_dup.data))

        # Test 5: Verify Active Certificate
        res_ver = self.client.get(f'/api/certificates/verify/{cert_id}')
        self.assertEqual(res_ver.status_code, 200)
        ver_data = json.loads(res_ver.data)
        self.assertEqual(ver_data["status"], "VERIFIED")
        self.assertEqual(ver_data["certificate_id"], cert_id)
        self.assertEqual(ver_data["scores"]["overall"], 86)
        self.assertEqual(ver_data["scores"]["resume"], 90)
        self.assertEqual(ver_data["scores"]["interview"], 85)
        self.assertEqual(ver_data["scores"]["skill"], 80)

        # Test 7: Download Path Traversal Defenses - using suffix dot characters
        res_trav = self.client.get(f'/api/certificates/download/{cert_id}..')
        self.assertEqual(res_trav.status_code, 400)
        self.assertIn("error", json.loads(res_trav.data))
        
        res_ok_down = self.client.get(f'/api/certificates/download/{cert_id}')
        self.assertEqual(res_ok_down.status_code, 200)

    def test_04_detect_tampering(self):
        """Test 6: Detect Database Tampering / Mismatched Verification Hash"""
        # Create a certificate
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            # 1. Resume Score
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_id), "Rust", "5 Years", 90))
            # 2. Interview Score
            cursor.execute('''
                INSERT INTO interviews (candidate_id, job_id, status, interview_score, evaluation_data)
                VALUES (?, ?, ?, ?, ?)
            ''', (str(self.cand_id), self.job_id, "Completed", 85, "{}"))
            # 3. Match Score
            cursor.execute('''
                INSERT INTO job_matches (candidate_id, job_id, matched_skills, missing_skills, similarity_score, match_score)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (str(self.cand_id), self.job_id, "Rust", "", 0.8, 80))
            db.commit()

        # Issue Certificate
        res = self.client.post('/api/certificates/issue', json={
            "candidate_id": self.cand_id,
            "company_id": 1
        }, headers=self.rec_headers)
        self.assertEqual(res.status_code, 201)
        cert_id = json.loads(res.data)["certificate_id"]

        # Tamper with the database score!
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("UPDATE certificates SET final_score = 99 WHERE certificate_id = ?", (cert_id,))
            db.commit()

        # Verify should now return INVALID
        res_ver = self.client.get(f'/api/certificates/verify/{cert_id}')
        self.assertEqual(res_ver.status_code, 200)
        ver_data = json.loads(res_ver.data)
        self.assertEqual(ver_data["status"], "INVALID CERTIFICATE")
        self.assertIn("error", ver_data)
        self.assertIn("tamper", ver_data["error"].lower())

    def test_05_public_verification_not_found(self):
        """Test 8: Public Verification Not Found Handling (404)"""
        res = self.client.get('/api/certificates/verify/SMAI-2026-NONEXIST')
        self.assertEqual(res.status_code, 404)
        ver_data = json.loads(res.data)
        self.assertEqual(ver_data["status"], "NOT_FOUND")

if __name__ == "__main__":
    unittest.main()
