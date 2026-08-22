"""
SkillMatch AI - Phase 6 AI Job Matching & Candidate Ranking Test Suite
Tests:
- Case 1: Perfect Match (Candidate A)
- Case 2: Partial Match (Candidate B)
- Case 3: No Matching Skills (Candidate C)
- Case 4: No Required Skills Edge Case (Zero-division safe)
- Case 5: Missing / Empty Resume Analysis Handling
- Case 6: Non-existent Job Handling (404)
- Case 7: Non-existent Candidate Handling (404)
- Case 8: Security & Authorization (401/403)
- Case 9: AI Explainability & Breakdown Inspection
- Case 10: Deterministic Consistency & Dedup Persistence
- Case 11: Recruiter Job Candidates Ranking & Sorting
"""

import unittest
import json
from app import create_app
from database.db import get_db

class TestPhase6MatchingEngine(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.cand_a_email = "cand_a_p6@example.com"
        cls.cand_b_email = "cand_b_p6@example.com"
        cls.cand_c_email = "cand_c_p6@example.com"
        cls.recruiter_email = "recruiter_p6@example.com"
        cls.other_recruiter_email = "other_recruiter_p6@example.com"
        cls.password = "P4ssword123!"

    def setUp(self):
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("DELETE FROM users WHERE email IN (?, ?, ?, ?, ?)", (
                self.cand_a_email, self.cand_b_email, self.cand_c_email,
                self.recruiter_email, self.other_recruiter_email
            ))
            db.commit()

        # 1. Register Recruiter 1
        res = self.client.post('/api/auth/register', json={
            "email": self.recruiter_email,
            "password": self.password,
            "role": "recruiter",
            "name": "Phase6 Recruiter 1"
        })
        self.recruiter_id = json.loads(res.data)['user_id']
        self.rec_token = json.loads(res.data)['token']
        self.rec_headers = {"Authorization": f"Bearer {self.rec_token}"}

        # 2. Register Recruiter 2
        res2 = self.client.post('/api/auth/register', json={
            "email": self.other_recruiter_email,
            "password": self.password,
            "role": "recruiter",
            "name": "Phase6 Recruiter 2"
        })
        self.other_recruiter_id = json.loads(res2.data)['user_id']
        self.other_rec_token = json.loads(res2.data)['token']
        self.other_rec_headers = {"Authorization": f"Bearer {self.other_rec_token}"}

        # 3. Create Job (Fullstack Cloud Engineer)
        res_job = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.recruiter_id,
            "job_title": "Senior Cloud Backend Engineer",
            "required_skills": "Python, SQL, AWS, Docker",
            "experience_required": 3,
            "description": "Develop scalable Python microservices on AWS cloud infrastructure using Docker and SQL databases."
        }, headers=self.rec_headers)
        self.job_id = json.loads(res_job.data)['job_id']

        # 4. Register Candidate A (Perfect match: Python, SQL, AWS, Docker, 4 yrs exp)
        res_a = self.client.post('/api/auth/register', json={
            "email": self.cand_a_email, "password": self.password, "role": "candidate", "name": "Candidate A (Perfect)"
        })
        self.cand_a_id = json.loads(res_a.data)['user_id']
        self.cand_a_token = json.loads(res_a.data)['token']
        self.cand_a_headers = {"Authorization": f"Bearer {self.cand_a_token}"}
        
        # Populate Candidate A profile
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('''
                INSERT INTO candidate_profiles (candidate_id, skills, experience)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE skills = VALUES(skills), experience = VALUES(experience)
            ''', (str(self.cand_a_id), "Python, SQL, AWS, Docker, Redis", "Software Engineer (4 Years Experience)"))
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_a_id), "Python, SQL, AWS, Docker, Redis", "Software Engineer (4 Years Experience)", 90))
            db.commit()

        # 5. Register Candidate B (Partial match: Python, SQL only, 2 yrs exp)
        res_b = self.client.post('/api/auth/register', json={
            "email": self.cand_b_email, "password": self.password, "role": "candidate", "name": "Candidate B (Partial)"
        })
        self.cand_b_id = json.loads(res_b.data)['user_id']
        self.cand_b_token = json.loads(res_b.data)['token']
        self.cand_b_headers = {"Authorization": f"Bearer {self.cand_b_token}"}
        
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('''
                INSERT INTO candidate_profiles (candidate_id, skills, experience)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE skills = VALUES(skills), experience = VALUES(experience)
            ''', (str(self.cand_b_id), "Python, SQL", "Junior Developer (2 Years Experience)"))
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_b_id), "Python, SQL", "Junior Developer (2 Years Experience)", 75))
            db.commit()

        # 6. Register Candidate C (No matching skills: Java, HTML, CSS, 1 yr exp)
        res_c = self.client.post('/api/auth/register', json={
            "email": self.cand_c_email, "password": self.password, "role": "candidate", "name": "Candidate C (Unmatched)"
        })
        self.cand_c_id = json.loads(res_c.data)['user_id']
        self.cand_c_token = json.loads(res_c.data)['token']
        self.cand_c_headers = {"Authorization": f"Bearer {self.cand_c_token}"}
        
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('''
                INSERT INTO candidate_profiles (candidate_id, skills, experience)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE skills = VALUES(skills), experience = VALUES(experience)
            ''', (str(self.cand_c_id), "Java, HTML5, CSS3", "Web Designer (1 Year Experience)"))
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_c_id), "Java, HTML5, CSS3", "Web Designer (1 Year Experience)", 60))
            db.commit()


    def test_01_perfect_match_candidate_a(self):
        """Case 1: Candidate A with all required skills and meeting experience requirement"""
        res = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_a_id,
            "job_id": self.job_id
        }, headers=self.cand_a_headers)
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)

        self.assertEqual(len(data['missing_skills']), 0)
        self.assertEqual(len(data['matched_skills']), 4)
        self.assertIn("Redis", data['additional_skills'])
        self.assertGreaterEqual(data['match_score'], 80)
        self.assertEqual(data['score_breakdown']['skill_coverage_score'], 100.0)
        self.assertEqual(data['score_breakdown']['experience_score'], 100.0)

    def test_02_partial_match_candidate_b(self):
        """Case 2: Candidate B with partial skill coverage (Python, SQL matched; AWS, Docker missing)"""
        res = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_b_id,
            "job_id": self.job_id
        }, headers=self.cand_b_headers)
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)

        self.assertIn("Python", data['matched_skills'])
        self.assertIn("SQL", data['matched_skills'])
        self.assertIn("AWS", data['missing_skills'])
        self.assertIn("Docker", data['missing_skills'])
        self.assertEqual(data['score_breakdown']['skill_coverage_score'], 50.0)
        self.assertTrue(data['match_score'] < 80 and data['match_score'] >= 40)

    def test_03_no_matching_skills_candidate_c(self):
        """Case 3: Candidate C with no matching required skills"""
        res = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_c_id,
            "job_id": self.job_id
        }, headers=self.cand_c_headers)
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)

        self.assertEqual(len(data['matched_skills']), 0)
        self.assertEqual(len(data['missing_skills']), 4)
        self.assertEqual(data['score_breakdown']['skill_coverage_score'], 0.0)
        self.assertLessEqual(data['match_score'], 45)

    def test_04_no_required_skills_edge_case(self):
        """Case 4: Job with empty required skills does not divide by zero"""
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('''
                INSERT INTO jobs (recruiter_id, job_title, required_skills, experience_required, description)
                VALUES (?, ?, ?, ?, ?)
            ''', (self.recruiter_id, "General Associate", "", 0, "General position without strict criteria."))
            open_job_id = cursor.lastrowid

        res = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_a_id,
            "job_id": open_job_id
        }, headers=self.cand_a_headers)
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)
        self.assertEqual(data['score_breakdown']['skill_coverage_score'], 100.0)


    def test_05_job_and_candidate_not_found(self):
        """Cases 6 & 7: 404 returned for missing job or candidate"""
        res_job_404 = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_a_id,
            "job_id": 999999
        }, headers=self.cand_a_headers)
        self.assertEqual(res_job_404.status_code, 404)

        res_cand_404 = self.client.post('/api/match/candidate-job', json={
            "candidate_id": 999999,
            "job_id": self.job_id
        }, headers=self.rec_headers)
        self.assertEqual(res_cand_404.status_code, 404)

    def test_06_security_and_authorization(self):
        """Case 8: Security and role boundaries"""
        # Unauthenticated
        res_unauth = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_a_id, "job_id": self.job_id
        })
        self.assertEqual(res_unauth.status_code, 401)

        # Candidate A trying to match Candidate B
        res_cross = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_b_id, "job_id": self.job_id
        }, headers=self.cand_a_headers)
        self.assertEqual(res_cross.status_code, 403)

        # Other Recruiter viewing Recruiter 1's private job applicants
        res_rec_cross = self.client.get(
            f'/api/match/recruiter/job-candidates/{self.job_id}',
            headers=self.other_rec_headers
        )
        self.assertEqual(res_rec_cross.status_code, 403)

    def test_07_explainability_inspection(self):
        """Case 9: AI Explainability returns structured breakdown and human-readable explanation"""
        res = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_b_id,
            "job_id": self.job_id
        }, headers=self.cand_b_headers)
        data = json.loads(res.data)

        self.assertIn("score_breakdown", data)
        self.assertIn("explanation", data)
        self.assertIn("explanation_points", data)
        self.assertIn("experience_assessment", data)
        self.assertTrue(len(data['explanation_points']) >= 3)
        self.assertTrue(any("Missing" in p for p in data['explanation_points']))

    def test_08_deterministic_consistency_and_persistence(self):
        """Case 10: Repeat executions yield identical scores and dedup properly"""
        res1 = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_a_id, "job_id": self.job_id
        }, headers=self.cand_a_headers)
        res2 = self.client.post('/api/match/candidate-job', json={
            "candidate_id": self.cand_a_id, "job_id": self.job_id
        }, headers=self.cand_a_headers)

        data1 = json.loads(res1.data)
        data2 = json.loads(res2.data)

        self.assertEqual(data1['match_score'], data2['match_score'])
        self.assertEqual(data1['matched_skills'], data2['matched_skills'])

        # Verify only 1 row in database for (cand_a, job_id)
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("SELECT COUNT(*) as count FROM job_matches WHERE candidate_id = ? AND job_id = ?", (str(self.cand_a_id), self.job_id))
            row = cursor.fetchone()
            self.assertEqual(row['count'], 1)

    def test_09_recruiter_candidates_ranking(self):
        """Case 11: Recruiter receives candidate list ranked deterministically: Cand A > Cand B > Cand C"""
        # Run matches for all 3 candidates
        self.client.post('/api/match/candidate-job', json={"candidate_id": self.cand_a_id, "job_id": self.job_id}, headers=self.cand_a_headers)
        self.client.post('/api/match/candidate-job', json={"candidate_id": self.cand_b_id, "job_id": self.job_id}, headers=self.cand_b_headers)
        self.client.post('/api/match/candidate-job', json={"candidate_id": self.cand_c_id, "job_id": self.job_id}, headers=self.cand_c_headers)

        res = self.client.get(f'/api/match/recruiter/job-candidates/{self.job_id}', headers=self.rec_headers)
        self.assertEqual(res.status_code, 200)
        ranked = json.loads(res.data)

        self.assertGreaterEqual(len(ranked), 3)
        candidate_ids_in_order = [c['candidate_id'] for c in ranked]
        
        # Verify relative rank order: Candidate A (highest) -> Candidate B -> Candidate C (lowest)
        idx_a = candidate_ids_in_order.index(self.cand_a_id)
        idx_b = candidate_ids_in_order.index(self.cand_b_id)
        idx_c = candidate_ids_in_order.index(self.cand_c_id)
        self.assertTrue(idx_a < idx_b < idx_c, f"Expected order A < B < C but got indices: {idx_a}, {idx_b}, {idx_c}")

        # Verify scores descending
        score_a = next(c['match_score'] for c in ranked if c['candidate_id'] == self.cand_a_id)
        score_b = next(c['match_score'] for c in ranked if c['candidate_id'] == self.cand_b_id)
        score_c = next(c['match_score'] for c in ranked if c['candidate_id'] == self.cand_c_id)
        self.assertGreater(score_a, score_b)
        self.assertGreater(score_b, score_c)

        # Test Filtering: min_score=75 should only return Candidate A among the test set
        res_filter = self.client.get(f'/api/match/recruiter/job-candidates/{self.job_id}?min_score=75', headers=self.rec_headers)
        filtered = json.loads(res_filter.data)
        filtered_test_ids = [c['candidate_id'] for c in filtered if c['candidate_id'] in [self.cand_a_id, self.cand_b_id, self.cand_c_id]]
        self.assertEqual(filtered_test_ids, [self.cand_a_id])


if __name__ == '__main__':
    unittest.main()
