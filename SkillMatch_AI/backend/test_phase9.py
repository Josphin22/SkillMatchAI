# test_phase9.py
"""
SkillMatch AI - Phase 9 Application Tracking & Notifications Test Suite
"""

import unittest
import json
from app import create_app
from database.db import get_db

class TestPhase9HiringFunnel(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.cand_email = "cand_p9@example.com"
        cls.recruiter_a_email = "rec_a_p9@example.com"
        cls.recruiter_b_email = "rec_b_p9@example.com"
        cls.password = "P4ssword123!"

    def setUp(self):
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            
            # Proactively remove non-numeric candidate_profiles that cause MySQL implicit conversion errors
            try:
                cursor.execute("DELETE FROM candidate_profiles WHERE candidate_id = 'fast_aoc9nvcly'")
                cursor.execute("DELETE FROM candidate_profiles WHERE candidate_id NOT REGEXP '^[0-9]+$'")
            except Exception:
                pass
            
            # Safe clean up using fetched user IDs as strings (avoids implicit type conversion errors)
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

            cursor.execute("DELETE FROM users WHERE email IN (?, ?, ?)", (
                self.cand_email, self.recruiter_a_email, self.recruiter_b_email
            ))
            db.commit()

        # 1. Register Recruiter A
        res_a = self.client.post('/api/auth/register', json={
            "email": self.recruiter_a_email, "password": self.password, "role": "recruiter", "name": "Recruiter A"
        })
        self.rec_a_id = json.loads(res_a.data)['user_id']
        self.rec_a_token = json.loads(res_a.data)['token']
        self.rec_a_headers = {"Authorization": f"Bearer {self.rec_a_token}"}

        # 2. Register Recruiter B
        res_b = self.client.post('/api/auth/register', json={
            "email": self.recruiter_b_email, "password": self.password, "role": "recruiter", "name": "Recruiter B"
        })
        self.rec_b_id = json.loads(res_b.data)['user_id']
        self.rec_b_token = json.loads(res_b.data)['token']
        self.rec_b_headers = {"Authorization": f"Bearer {self.rec_b_token}"}

        # 3. Register Candidate
        res_cand = self.client.post('/api/auth/register', json={
            "email": self.cand_email, "password": self.password, "role": "candidate", "name": "Candidate P9"
        })
        self.cand_id = json.loads(res_cand.data)['user_id']
        self.cand_token = json.loads(res_cand.data)['token']
        self.cand_headers = {"Authorization": f"Bearer {self.cand_token}"}

        # 4. Create Job A (owned by Recruiter A)
        res_job_a = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.rec_a_id,
            "job_title": "Senior Go Developer",
            "required_skills": "Go, Docker, Kubernetes",
            "experience_required": 4,
            "description": "Develop systems in Go and containerize with Docker."
        }, headers=self.rec_a_headers)
        self.job_a_id = json.loads(res_job_a.data)['job_id']

        # 5. Create Job B (owned by Recruiter B)
        res_job_b = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.rec_b_id,
            "job_title": "React Frontend Architect",
            "required_skills": "JavaScript, React, CSS3",
            "experience_required": 5,
            "description": "Design premium layouts in React and CSS."
        }, headers=self.rec_b_headers)
        self.job_b_id = json.loads(res_job_b.data)['job_id']

        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("INSERT INTO companies (recruiter_id, company_name) VALUES (?, ?)", (str(self.rec_a_id), "Company A"))
            cursor.execute("INSERT INTO companies (recruiter_id, company_name) VALUES (?, ?)", (str(self.rec_b_id), "Company B"))
            db.commit()

    def test_01_eligibility_block_no_resume(self):
        """Test 3: Block Certificate/Application on missing resume profile data (400)"""
        res = self.client.post('/api/candidate/apply', json={
            "job_id": self.job_a_id,
            "candidate_id": self.cand_id
        }, headers=self.cand_headers)
        
        self.assertEqual(res.status_code, 400)
        data = json.loads(res.data)
        self.assertIn("error", data)
        self.assertIn("missing", data["error"].lower())

    def test_02_successful_apply_and_matching(self):
        """Test 4, 5, 6, 13, 14: Apply flow, Match calculations, Duplicate block 409, and Notifications"""
        # 1. Setup candidate profile scores & resume analysis in DB
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            # Update the profile since it is auto-created during registration
            cursor.execute('''
                UPDATE candidate_profiles 
                SET skills = ?, experience = ? 
                WHERE candidate_id = ?
            ''', ("Go, Docker, SQL", "Go Backend Engineer", str(self.cand_id)))
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_id), "Go, Docker, SQL", "Go Backend Engineer", 80))
            db.commit()

        # 2. Apply successfully
        res = self.client.post('/api/candidate/apply', json={
            "job_id": self.job_a_id,
            "candidate_id": self.cand_id
        }, headers=self.cand_headers)
        
        self.assertEqual(res.status_code, 201)
        data = json.loads(res.data)
        self.assertEqual(data["status"], "Applied")
        self.assertGreater(data["match_score"], 0)
        app_id = data["application_id"]

        # 3. Duplicate protection check (409 Conflict)
        res_dup = self.client.post('/api/candidate/apply', json={
            "job_id": self.job_a_id,
            "candidate_id": self.cand_id
        }, headers=self.cand_headers)
        self.assertEqual(res_dup.status_code, 409)

        # 4. Check stats endpoint (Selected = 0, total = 1, pending = 1)
        res_stats = self.client.get(f'/api/candidate/stats/{self.cand_id}', headers=self.cand_headers)
        self.assertEqual(res_stats.status_code, 200)
        stats = json.loads(res_stats.data)
        self.assertEqual(stats["total_applications"], 1)
        self.assertEqual(stats["pending"], 1)
        self.assertEqual(stats["shortlisted"], 0)
        self.assertEqual(stats["selected"], 0)

        # 5. Check candidate list applications returns match_score and interview_status
        res_list = self.client.get(f'/api/candidate/applications/{self.cand_id}', headers=self.cand_headers)
        self.assertEqual(res_list.status_code, 200)
        apps = json.loads(res_list.data)
        self.assertEqual(len(apps), 1)
        self.assertGreater(apps[0]["match_score"], 0)
        self.assertEqual(apps[0]["interview_status"], "None")

        # 6. Check Recruiter A receives a notification
        res_notif = self.client.get('/api/notifications/', headers=self.rec_a_headers)
        self.assertEqual(res_notif.status_code, 200)
        notifs = json.loads(res_notif.data)
        self.assertEqual(len(notifs), 1)
        self.assertIn("applied for 'Senior Go Developer'", notifs[0]["message"])

    def test_03_recruiter_workflow_and_transitions(self):
        """Test 7, 8, 9, 20: Recruiter dashboard list, scope controls, and transition validations"""
        # Setup candidate profile and active application first
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('''
                UPDATE candidate_profiles 
                SET skills = ?, experience = ? 
                WHERE candidate_id = ?
            ''', ("Go, Docker", "Go Developer", str(self.cand_id)))
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_id), "Go, Docker", "Go Developer", 80))
            db.commit()

        # Candidate applies
        res_app = self.client.post('/api/candidate/apply', json={
            "job_id": self.job_a_id,
            "candidate_id": self.cand_id
        }, headers=self.cand_headers)
        app_id = json.loads(res_app.data)["application_id"]

        # Recruiter B tries to view applications (scope check, should be 0 because B doesn't own Job A)
        res_b_apps = self.client.get('/api/jobs/recruiter/applications', headers=self.rec_b_headers)
        self.assertEqual(res_b_apps.status_code, 200)
        self.assertEqual(len(json.loads(res_b_apps.data)), 0)

        # Recruiter A views applications (should see Candidate's application)
        res_a_apps = self.client.get('/api/jobs/recruiter/applications', headers=self.rec_a_headers)
        self.assertEqual(res_a_apps.status_code, 200)
        apps_a = json.loads(res_a_apps.data)
        self.assertEqual(len(apps_a), 1)
        self.assertEqual(apps_a[0]["candidate_name"], "Candidate P9")

        # Recruiter B tries to update status for Recruiter A's application -> 403
        res_bad_status = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Under Review"}, headers=self.rec_b_headers)
        self.assertEqual(res_bad_status.status_code, 403)

        # Recruiter A updates status: Applied -> Under Review
        res_review = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Under Review"}, headers=self.rec_a_headers)
        self.assertEqual(res_review.status_code, 200)

        # Recruiter A tries invalid transition: Under Review -> Interview (skipping Shortlisted) -> 400
        res_skip = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Interview"}, headers=self.rec_a_headers)
        self.assertEqual(res_skip.status_code, 400)

        # Recruiter A updates status: Under Review -> Shortlisted -> 200
        res_short = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Shortlisted"}, headers=self.rec_a_headers)
        self.assertEqual(res_short.status_code, 200)

        # Recruiter A updates status: Shortlisted -> Interview -> 200
        res_int = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Interview"}, headers=self.rec_a_headers)
        self.assertEqual(res_int.status_code, 200)
        self.assertEqual(json.loads(res_int.data)["interview_status"], "Scheduled")

        # Recruiter A updates status: Interview -> Selected -> 200
        res_sel = self.client.patch(f'/api/jobs/applications/{app_id}/status', json={"status": "Selected"}, headers=self.rec_a_headers)
        self.assertEqual(res_sel.status_code, 200)

        # Verify candidate received notifications for state transitions
        res_cand_notif = self.client.get('/api/notifications/', headers=self.cand_headers)
        self.assertEqual(res_cand_notif.status_code, 200)
        notifs = json.loads(res_cand_notif.data)
        # Notifications: Submitted, Under Review, Shortlisted, Interview, Selected (5 notifications)
        self.assertEqual(len(notifs), 5)
        self.assertEqual(notifs[0]["is_read"], False)

        # Test mark single read
        notif_id = notifs[0]["notification_id"]
        res_read = self.client.patch(f'/api/notifications/{notif_id}/read', headers=self.cand_headers)
        self.assertEqual(res_read.status_code, 200)

        # Test mark all read
        res_all_read = self.client.patch('/api/notifications/read-all', headers=self.cand_headers)
        self.assertEqual(res_all_read.status_code, 200)

        # Verify all are read
        res_notif_2 = self.client.get('/api/notifications/', headers=self.cand_headers)
        unread_count = len([n for n in json.loads(res_notif_2.data) if not n["is_read"]])
        self.assertEqual(unread_count, 0)

if __name__ == "__main__":
    unittest.main()
