"""
SkillMatch AI - Phase 4 Integration Verification Test Suite
Tests all endpoints that power the frontend components:
- Auth, Resume Parsing, Job Management, Matching, Candidate Reports,
  Interview Scoring, Applications, Certificates & Public Verification.
"""

import os
import io
import unittest
import json
from app import create_app
from database.db import get_db

class TestPhase4Integration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.candidate_email = "phase4_cand@example.com"
        cls.recruiter_email = "phase4_rec@example.com"
        cls.password = "P4ssword123!"

    def setUp(self):
        # Clean any old test users
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("DELETE FROM users WHERE email IN (?, ?)", (self.candidate_email, self.recruiter_email))
            db.commit()

        # 1. Register Candidate
        res = self.client.post('/api/auth/register', json={
            "email": self.candidate_email,
            "password": self.password,
            "role": "candidate",
            "name": "Phase4 Candidate"
        })
        cand_data = json.loads(res.data)
        self.candidate_id = cand_data.get('user_id')
        self.candidate_token = cand_data.get('token')
        self.cand_headers = {"Authorization": f"Bearer {self.candidate_token}"}

        # 2. Register Recruiter
        res = self.client.post('/api/auth/register', json={
            "email": self.recruiter_email,
            "password": self.password,
            "role": "recruiter",
            "name": "Phase4 Recruiter"
        })
        rec_data = json.loads(res.data)
        self.recruiter_id = rec_data.get('user_id')
        self.recruiter_token = rec_data.get('token')
        self.rec_headers = {"Authorization": f"Bearer {self.recruiter_token}"}

    def test_01_auth_me_endpoint(self):
        """Test GET /api/auth/me returns authenticated user details"""
        res = self.client.get('/api/auth/me', headers=self.cand_headers)
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)
        self.assertEqual(data['user']['email'], self.candidate_email)
        self.assertEqual(data['user']['role'], 'candidate')

    def test_02_recruiter_post_job_and_list(self):
        """Test Recruiter POST /api/jobs/create and Public GET /api/jobs/"""
        res = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.recruiter_id,
            "job_title": "Senior React Engineer",
            "required_skills": "React, TypeScript, Tailwind CSS, Python",
            "experience_required": 4,
            "description": "Build high-performance web applications"
        }, headers=self.rec_headers)
        self.assertEqual(res.status_code, 201)
        data = json.loads(res.data)
        self.assertIn("job_id", data)
        job_id = data["job_id"]

        # Recruiter count
        res_count = self.client.get(f'/api/jobs/recruiter/count?recruiter_id={self.recruiter_id}', headers=self.rec_headers)
        self.assertEqual(res_count.status_code, 200)
        count_data = json.loads(res_count.data)
        self.assertGreaterEqual(count_data.get('count', 0), 1)

        # Public jobs listing
        res_jobs = self.client.get('/api/jobs/')
        self.assertEqual(res_jobs.status_code, 200)
        jobs = json.loads(res_jobs.data)
        self.assertTrue(any(j['job_id'] == job_id for j in jobs))

    def test_03_resume_upload_and_analysis(self):
        """Test Candidate POST /api/resume/upload multipart upload & NLP parsing"""
        resume_content = b"""
        Rohan Sharma
        Email: rohan@example.com
        Skills: React, JavaScript, TypeScript, Tailwind CSS, Python, Node.js
        Experience: 4 years frontend engineer developing responsive web apps.
        Education: B.Tech Computer Science
        """
        data = {
            'resume_file': (io.BytesIO(resume_content), 'resume.txt'),
            'candidate_id': str(self.candidate_id),
            'target_skills': 'React,TypeScript,Python'
        }
        res = self.client.post('/api/resume/upload', data=data, content_type='multipart/form-data', headers=self.cand_headers)
        self.assertEqual(res.status_code, 200)
        resp_data = json.loads(res.data)
        self.assertIn("resume_score", resp_data)
        self.assertIn("skills", resp_data)
        self.assertGreater(resp_data["resume_score"], 0)
        self.assertTrue("react" in [s.lower() for s in resp_data["skills"]])

    def test_04_job_match_and_apply(self):
        """Test Match Candidate to Job and Submit Application"""
        # Create Job
        res_j = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.recruiter_id,
            "job_title": "Fullstack Cloud Engineer",
            "required_skills": "Python, React, AWS",
            "experience_required": 3,
            "description": "Fullstack developer role"
        }, headers=self.rec_headers)
        job_id = json.loads(res_j.data)['job_id']

        # Upload resume to populate profile
        resume_content = b"Skills: Python, React, SQL, AWS. Experience: 3 years. Education: B.E Computer Science"
        self.client.post('/api/resume/upload', data={
            'resume_file': (io.BytesIO(resume_content), 'resume.txt'),
            'candidate_id': str(self.candidate_id),
            'target_skills': 'Python, React, AWS'
        }, content_type='multipart/form-data', headers=self.cand_headers)

        # Match calculation
        res_m = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.candidate_id,
            "job_id": job_id
        }, headers=self.cand_headers)
        self.assertEqual(res_m.status_code, 200)
        match_data = json.loads(res_m.data)
        self.assertIn("match_percentage", match_data)
        self.assertGreaterEqual(match_data["match_percentage"], 50)

        # Apply for job
        res_app = self.client.post('/api/candidate/apply', json={
            "candidate_id": self.candidate_id,
            "job_id": job_id
        }, headers=self.cand_headers)
        self.assertIn(res_app.status_code, [200, 201])

        # Fetch candidate applications
        res_my_apps = self.client.get(f'/api/candidate/applications/{self.candidate_id}', headers=self.cand_headers)
        self.assertEqual(res_my_apps.status_code, 200)
        my_apps = json.loads(res_my_apps.data)
        self.assertTrue(any(a['job_id'] == job_id for a in my_apps))

    def test_05_candidate_stats_and_profile_score(self):
        """Test GET /api/candidate/stats/<id> and GET /api/candidate/profile-score"""
        res_stats = self.client.get(f'/api/candidate/stats/{self.candidate_id}', headers=self.cand_headers)
        self.assertEqual(res_stats.status_code, 200)
        stats = json.loads(res_stats.data)
        self.assertIn("total_applications", stats)

        res_scores = self.client.get(f'/api/candidate/profile-score?candidate_id={self.candidate_id}', headers=self.cand_headers)
        self.assertEqual(res_scores.status_code, 200)
        scores = json.loads(res_scores.data)
        self.assertIn("resume_score", scores)

    def test_06_interview_questions_and_submission(self):
        """Test Mock Interview Questions and Submission Scoring"""
        # Upload resume to generate questions
        resume_content = b"Skills: React, JavaScript. Experience: 2 years."
        res_up = self.client.post('/api/resume/upload', data={
            'resume_file': (io.BytesIO(resume_content), 'resume.txt'),
            'candidate_id': str(self.candidate_id),
            'target_skills': 'React'
        }, content_type='multipart/form-data', headers=self.cand_headers)
        up_data = json.loads(res_up.data)
        analysis_id = up_data.get('id')

        # Get questions
        res_q = self.client.get(f'/api/interview/questions/{self.candidate_id}', headers=self.cand_headers)
        self.assertEqual(res_q.status_code, 200)
        q_data = json.loads(res_q.data)
        self.assertIn("questions", q_data)

        # Submit interview
        res_sub = self.client.post('/api/interview/submit', json={
            "candidate_id": self.candidate_id,
            "report_id": analysis_id,
            "answers": [
                {"question_id": 1, "answer": "I use React hooks like useEffect and useMemo for performance optimization."}
            ]
        }, headers=self.cand_headers)
        self.assertEqual(res_sub.status_code, 200)
        sub_data = json.loads(res_sub.data)
        self.assertIn("interview_score", sub_data)
        self.assertIn("overall_score", sub_data)

    def test_07_certificate_issuance_and_public_verification(self):
        """Test POST /api/certificates/issue and GET /api/certificates/verify/<id>"""
        res_iss = self.client.post('/api/certificates/issue', json={
            "candidate_id": self.candidate_id,
            "company_id": 1,
            "role": "Frontend Specialist",
            "resume_score": 88,
            "interview_score": 90,
            "skill_match_score": 85
        }, headers=self.rec_headers)
        self.assertIn(res_iss.status_code, [200, 201])
        cert_data = json.loads(res_iss.data)
        cert_id = cert_data.get('certificate_id')
        self.assertIsNotNone(cert_id)

        # Candidate list certificates
        res_cand_certs = self.client.get(f'/api/certificates/candidate/{self.candidate_id}', headers=self.cand_headers)
        self.assertEqual(res_cand_certs.status_code, 200)
        certs = json.loads(res_cand_certs.data)
        self.assertTrue(any(c['certificate_id'] == cert_id for c in certs))

        # Public Verification (No Auth header required)
        res_ver = self.client.get(f'/api/certificates/verify/{cert_id}')
        self.assertEqual(res_ver.status_code, 200)
        ver_data = json.loads(res_ver.data)
        self.assertEqual(ver_data['status'], 'VERIFIED')
        self.assertEqual(ver_data['certificate_id'], cert_id)
        self.assertIn("hash", ver_data)

    def test_08_recruiter_candidates_pipeline(self):
        """Test Recruiter pipeline endpoints: /job-candidates/<id> and /all-candidates"""
        # Recruiter creates job
        res_j = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.recruiter_id,
            "job_title": "ML Engineer",
            "required_skills": "Python, Machine Learning",
            "experience_required": 2,
            "description": "ML pipelines"
        }, headers=self.rec_headers)
        job_id = json.loads(res_j.data)['job_id']

        # Candidate uploads resume
        self.client.post('/api/resume/upload', data={
            'resume_file': (io.BytesIO(b"Skills: Python, Machine Learning, TensorFlow"), 'resume.txt'),
            'candidate_id': str(self.candidate_id),
            'target_skills': 'Python, Machine Learning'
        }, content_type='multipart/form-data', headers=self.cand_headers)

        # Match candidate with recruiter job
        self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.candidate_id,
            "job_id": job_id
        }, headers=self.cand_headers)

        # Recruiter gets candidates for job
        res_cand = self.client.get(f'/api/match/recruiter/job-candidates/{job_id}', headers=self.rec_headers)
        self.assertEqual(res_cand.status_code, 200)
        job_candidates = json.loads(res_cand.data)
        self.assertGreaterEqual(len(job_candidates), 1)

        # Recruiter gets all candidates
        res_all = self.client.get('/api/match/recruiter/all-candidates', headers=self.rec_headers)
        self.assertEqual(res_all.status_code, 200)
        all_cand = json.loads(res_all.data)
        self.assertGreaterEqual(len(all_cand), 1)

if __name__ == '__main__':
    unittest.main()
