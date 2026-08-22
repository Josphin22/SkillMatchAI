# test_phase10.py
"""
SkillMatch AI - Phase 10 Comprehensive End-to-End System Test Suite
"""

import unittest
import json
import os
import io
import jwt
from app import create_app
from database.db import get_db
from utils.auth_decorators import JWT_SECRET

class TestPhase10E2EWorkflow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.cand_email = "cand_p10@example.com"
        cls.recruiter_a_email = "rec_a_p10@example.com"
        cls.recruiter_b_email = "rec_b_p10@example.com"
        cls.password = "P4ssword123!"

    def setUp(self):
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            
            # Prune leftover database entries to avoid collisions
            try:
                cursor.execute("DELETE FROM candidate_profiles WHERE candidate_id = 'fast_aoc9nvcly'")
                cursor.execute("DELETE FROM candidate_profiles WHERE candidate_id NOT REGEXP '^[0-9]+$'")
            except Exception:
                pass

            user_ids = []
            for email in [self.cand_email, self.recruiter_a_email, self.recruiter_b_email]:
                cursor.execute("SELECT user_id FROM users WHERE email = ?", (email,))
                user_row = cursor.fetchone()
                if user_row:
                    user_ids.append(str(user_row['user_id']))

            for uid in user_ids:
                cursor.execute("DELETE FROM candidate_profiles WHERE candidate_id = ?", (uid,))
                cursor.execute("DELETE FROM resume_analysis WHERE candidate_id = ?", (uid,))
                cursor.execute("DELETE FROM job_matches WHERE candidate_id = ?", (uid,))
                cursor.execute("DELETE FROM applications WHERE candidate_id = ?", (uid,))
                cursor.execute("DELETE FROM notifications WHERE user_id = ?", (uid,))
                cursor.execute("DELETE FROM companies WHERE recruiter_id = ?", (uid,))
                cursor.execute("DELETE FROM resumes WHERE candidate_id = ?", (uid,))
                cursor.execute("DELETE FROM interviews WHERE candidate_id = ?", (uid,))
                cursor.execute("DELETE FROM certificates WHERE candidate_id = ?", (uid,))
                cursor.execute("DELETE FROM interview_questions WHERE candidate_id = ?", (uid,))

            cursor.execute("DELETE FROM users WHERE email IN (?, ?, ?)", (
                self.cand_email, self.recruiter_a_email, self.recruiter_b_email
            ))
            db.commit()

        # Register Recruiter A
        res_a = self.client.post('/api/auth/register', json={
            "email": self.recruiter_a_email, "password": self.password, "role": "recruiter", "name": "Recruiter P10-A"
        })
        self.rec_a_id = json.loads(res_a.data)['user_id']
        self.rec_a_token = json.loads(res_a.data)['token']
        self.rec_a_headers = {"Authorization": f"Bearer {self.rec_a_token}"}

        # Register Recruiter B
        res_b = self.client.post('/api/auth/register', json={
            "email": self.recruiter_b_email, "password": self.password, "role": "recruiter", "name": "Recruiter P10-B"
        })
        self.rec_b_id = json.loads(res_b.data)['user_id']
        self.rec_b_token = json.loads(res_b.data)['token']
        self.rec_b_headers = {"Authorization": f"Bearer {self.rec_b_token}"}

        # Register Candidate
        res_cand = self.client.post('/api/auth/register', json={
            "email": self.cand_email, "password": self.password, "role": "candidate", "name": "Candidate P10"
        })
        self.cand_id = json.loads(res_cand.data)['user_id']
        self.cand_token = json.loads(res_cand.data)['token']
        self.cand_headers = {"Authorization": f"Bearer {self.cand_token}"}

        # Create Job A (owned by Recruiter A)
        res_job_a = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.rec_a_id,
            "job_title": "Python System Architect",
            "required_skills": "Python, Flask, MySQL, Docker",
            "experience_required": 5,
            "description": "Design secure Flask system backends."
        }, headers=self.rec_a_headers)
        self.job_a_id = json.loads(res_job_a.data)['job_id']

        # Create Job B (owned by Recruiter B)
        res_job_b = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.rec_b_id,
            "job_title": "Node.js Developer",
            "required_skills": "NodeJS, MongoDB, AWS",
            "experience_required": 3,
            "description": "Maintain Node.js APIs."
        }, headers=self.rec_b_headers)
        self.job_b_id = json.loads(res_job_b.data)['job_id']

        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("INSERT INTO companies (recruiter_id, company_name) VALUES (?, ?)", (str(self.rec_a_id), "SkillMatch Corp"))
            cursor.execute("INSERT INTO companies (recruiter_id, company_name) VALUES (?, ?)", (str(self.rec_b_id), "DevShop B"))
            db.commit()

    def test_01_auth_validation_rules(self):
        """1. Authentication Testing: Login credentials, duplicate check, invalid input handling"""
        # Login successful
        res_login = self.client.post('/api/auth/login', json={
            "email": self.cand_email, "password": self.password, "role": "candidate"
        })
        self.assertEqual(res_login.status_code, 200)
        self.assertIn("token", json.loads(res_login.data))

        # Login invalid password -> 401
        res_bad_pw = self.client.post('/api/auth/login', json={
            "email": self.cand_email, "password": "WrongPassword", "role": "candidate"
        })
        self.assertEqual(res_bad_pw.status_code, 401)

        # Login invalid email -> 400
        res_bad_email = self.client.post('/api/auth/login', json={
            "email": "not-an-email", "password": self.password, "role": "candidate"
        })
        self.assertEqual(res_bad_email.status_code, 400)

        # Duplicate registration check -> 409
        res_dup = self.client.post('/api/auth/register', json={
            "email": self.cand_email, "password": self.password, "role": "candidate", "name": "Duplicate User"
        })
        self.assertEqual(res_dup.status_code, 409)

    def test_02_authorization_boundaries(self):
        """2. Authorization Testing: Enforce candidate and recruiter boundary checks"""
        # Candidate cannot create jobs -> 403
        res_job_fail = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.rec_a_id, "job_title": "Hacker Role", "required_skills": "None", "experience_required": 1
        }, headers=self.cand_headers)
        self.assertEqual(res_job_fail.status_code, 403)

        # Candidate cannot update application status -> 403
        res_status_fail = self.client.patch('/api/jobs/applications/1/status', json={"status": "Under Review"}, headers=self.cand_headers)
        self.assertEqual(res_status_fail.status_code, 403)

        # Recruiter B cannot see Recruiter A's application stats or job candidates -> 403 (enforces vacancy boundaries)
        res_bad_view = self.client.get(f'/api/match/recruiter/job-candidates/{self.job_a_id}', headers=self.rec_b_headers)
        self.assertEqual(res_bad_view.status_code, 403)
        
    def test_03_full_end_to_end_workflow(self):
        """3. End-to-End candidate journey matching, applying, reviewing, interview and certificate verification"""
        # 1. Resume Ingestion: Upload resume PDF safely
        resume_content = (
            "Name: Candidate P10\n"
            "Email: cand_p10@example.com\n"
            "Skills: Python, Flask, Docker, MySQL, Git, AWS\n"
            "Experience: Python System Architect with 6 years experience designing secure systems in Flask and MySQL.\n"
        )
        
        data = {
            'resume_file': (io.BytesIO(resume_content.encode('utf-8')), 'resume_p10.txt'),
            'candidate_id': str(self.cand_id),
            'target_skills': 'Python, Flask, Docker, MySQL'
        }
        res_upload = self.client.post('/api/resume/upload', data=data, content_type='multipart/form-data', headers=self.cand_headers)
        self.assertEqual(res_upload.status_code, 200)
        upload_data = json.loads(res_upload.data)
        self.assertGreater(upload_data["resume_score"], 0)
        self.assertIn("Python", upload_data["skills"])

        # 2. Match & Apply
        res_apply = self.client.post('/api/candidate/apply', json={
            "job_id": self.job_a_id,
            "candidate_id": self.cand_id
        }, headers=self.cand_headers)
        self.assertEqual(res_apply.status_code, 201)
        apply_data = json.loads(res_apply.data)
        self.assertEqual(apply_data["status"], "Applied")
        self.assertGreater(apply_data["match_score"], 0)
        app_id = apply_data["application_id"]

        # Duplicate apply returns 409
        res_dup_apply = self.client.post('/api/candidate/apply', json={
            "job_id": self.job_a_id,
            "candidate_id": self.cand_id
        }, headers=self.cand_headers)
        self.assertEqual(res_dup_apply.status_code, 409)

        # 3. Recruiter Pipeline Reviews: Applied -> Under Review
        res_review = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Under Review"}, headers=self.rec_a_headers)
        self.assertEqual(res_review.status_code, 200)

        # Invalid transition: Under Review -> Interview (illegal skip) -> 400
        res_bad_transition = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Interview"}, headers=self.rec_a_headers)
        self.assertEqual(res_bad_transition.status_code, 400)

        # Recruiter transitions: Under Review -> Shortlisted -> Interview
        res_shortlist = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Shortlisted"}, headers=self.rec_a_headers)
        self.assertEqual(res_shortlist.status_code, 200)
        res_interview = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Interview"}, headers=self.rec_a_headers)
        self.assertEqual(res_interview.status_code, 200)

        # 4. AI Interview Connection
        # Retrieve generated questions
        res_questions = self.client.get(f'/api/interview/questions/{self.cand_id}', headers=self.cand_headers)
        self.assertEqual(res_questions.status_code, 200)
        q_data = json.loads(res_questions.data)
        self.assertGreater(len(q_data["questions"]), 0)

        # Submit Interview answers
        answers_payload = {
            "candidate_id": self.cand_id,
            "job_id": self.job_a_id,
            "answers": [
                {"question_id": q_data["questions"][0]["id"], "answer": "I use Flask blueprints, handle errors globally with custom error handlers, and connect to MySQL safely."}
            ]
        }
        res_submit = self.client.post('/api/interview/submit', json=answers_payload, headers=self.cand_headers)
        self.assertEqual(res_submit.status_code, 200)
        submit_data = json.loads(res_submit.data)
        self.assertGreater(submit_data["interview_score"], 0)

        # 5. Hiring Selection
        res_select = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Selected"}, headers=self.rec_a_headers)
        self.assertEqual(res_select.status_code, 200)

        # 6. Certificate Issuance
        res_cert = self.client.post('/api/certificates/issue', json={"candidate_id": self.cand_id}, headers=self.rec_a_headers)
        self.assertIn(res_cert.status_code, [200, 201])
        cert_data = json.loads(res_cert.data)
        cert_id = cert_data["certificate_id"]

        # 7. Certificate Verification Page
        res_verify = self.client.get(f'/api/certificates/verify/{cert_id}')
        self.assertEqual(res_verify.status_code, 200)
        verify_data = json.loads(res_verify.data)
        self.assertEqual(verify_data["status"], "VERIFIED")
        self.assertEqual(verify_data["candidate"], "Candidate P10")

        # Invalid certificate ID -> 404
        res_verify_fail = self.client.get('/api/certificates/verify/INVALID-ID-999')
        self.assertEqual(res_verify_fail.status_code, 404)

        # Check candidate notifications
        res_cand_notifs = self.client.get('/api/notifications/', headers=self.cand_headers)
        self.assertEqual(res_cand_notifs.status_code, 200)
        notifs = json.loads(res_cand_notifs.data)
        self.assertGreater(len(notifs), 0)

        # Mark all read
        res_read_all = self.client.patch('/api/notifications/read-all', headers=self.cand_headers)
        self.assertEqual(res_read_all.status_code, 200)

if __name__ == "__main__":
    unittest.main()
