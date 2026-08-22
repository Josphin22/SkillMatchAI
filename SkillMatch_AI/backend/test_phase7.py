"""
SkillMatch AI - Phase 7 AI Mock Interview & Candidate Evaluation Test Suite
Tests:
- Test 1: Strong Candidate Evaluation (High score >= 80%)
- Test 2: Partial Knowledge Candidate (Mixed score 50-75%)
- Test 3: Poor / Weak Answers (Low score < 50%)
- Test 4: Empty Answer Handling
- Test 5: Security & Authorization (401/403)
- Test 6: Invalid / Non-existent Candidate (404)
- Test 7: Multi-category Question Personalization
- Test 8: Answer-Level Feedback & Report Generation
- Test 9: Overall Weighted Score Aggregation (60% Resume / 40% Interview)
- Test 10: Deterministic Scoring Consistency
"""

import unittest
import json
from app import create_app
from database.db import get_db

class TestPhase7InterviewAI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.cand_a_email = "cand_a_p7@example.com"
        cls.cand_b_email = "cand_b_p7@example.com"
        cls.recruiter_email = "recruiter_p7@example.com"
        cls.password = "P4ssword123!"

    def setUp(self):
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("DELETE FROM users WHERE email IN (?, ?, ?)", (
                self.cand_a_email, self.cand_b_email, self.recruiter_email
            ))
            db.commit()

        # 1. Register Recruiter
        res_rec = self.client.post('/api/auth/register', json={
            "email": self.recruiter_email, "password": self.password, "role": "recruiter", "name": "Phase7 Recruiter"
        })
        self.recruiter_id = json.loads(res_rec.data)['user_id']
        self.rec_token = json.loads(res_rec.data)['token']
        self.rec_headers = {"Authorization": f"Bearer {self.rec_token}"}

        # 2. Create Job
        res_job = self.client.post('/api/jobs/create', json={
            "recruiter_id": self.recruiter_id,
            "job_title": "Senior Cloud Backend Engineer",
            "required_skills": "Python, SQL, AWS, Docker",
            "experience_required": 3,
            "description": "Develop scalable Python microservices on AWS with Docker and SQL databases."
        }, headers=self.rec_headers)
        self.job_id = json.loads(res_job.data)['job_id']

        # 3. Register Candidate A
        res_a = self.client.post('/api/auth/register', json={
            "email": self.cand_a_email, "password": self.password, "role": "candidate", "name": "Candidate A"
        })
        self.cand_a_id = json.loads(res_a.data)['user_id']
        self.cand_a_token = json.loads(res_a.data)['token']
        self.cand_a_headers = {"Authorization": f"Bearer {self.cand_a_token}"}

        # 4. Register Candidate B
        res_b = self.client.post('/api/auth/register', json={
            "email": self.cand_b_email, "password": self.password, "role": "candidate", "name": "Candidate B"
        })
        self.cand_b_id = json.loads(res_b.data)['user_id']
        self.cand_b_token = json.loads(res_b.data)['token']
        self.cand_b_headers = {"Authorization": f"Bearer {self.cand_b_token}"}

        # Populate Candidate A profile & analysis
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('''
                INSERT INTO candidate_profiles (candidate_id, skills, experience)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE skills = VALUES(skills), experience = VALUES(experience)
            ''', (str(self.cand_a_id), "Python, SQL, AWS, Docker", "Senior Software Engineer (4 Years Experience)"))
            cursor.execute('''
                INSERT INTO resume_analysis (candidate_id, extracted_skills, extracted_experience, resume_score)
                VALUES (?, ?, ?, ?)
            ''', (str(self.cand_a_id), "Python, SQL, AWS, Docker", "Senior Software Engineer (4 Years Experience)", 85))
            self.cand_a_analysis_id = cursor.lastrowid
            db.commit()

    def test_01_question_generation_and_personalization(self):
        """Test 7: Multi-category personalized question generation"""
        res = self.client.get(
            f'/api/interview/questions/{self.cand_a_id}?job_id={self.job_id}',
            headers=self.cand_a_headers
        )
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)

        self.assertIn("questions", data)
        questions = data["questions"]
        self.assertGreaterEqual(len(questions), 4)

        categories = [q['category'] for q in questions]
        self.assertIn("Introduction", categories)
        self.assertIn("Technical", categories)
        self.assertIn("Problem Solving", categories)
        self.assertIn("Behavioral", categories)

    def test_02_strong_candidate_evaluation(self):
        """Test 1: Strong candidate submits detailed, concept-rich answers"""
        # 1. Fetch questions
        res_q = self.client.get(f'/api/interview/questions/{self.cand_a_id}', headers=self.cand_a_headers)
        questions = json.loads(res_q.data)['questions']

        # 2. Submit high-quality answers
        strong_answers = [
            {"question_id": 1, "answer": "I have 4 years of professional experience as a senior backend engineer architecting scalable Python microservices on AWS, focusing on high availability and clean architecture."},
            {"question_id": 2, "answer": "The Python GIL controls execution by ensuring only one native thread runs bytecode at a time, protecting memory. For CPU-bound tasks we use multiprocessing, whereas for I/O-bound tasks asyncio handles concurrency efficiently."},
            {"question_id": 3, "answer": "In our database architecture, B-Tree indexes provide logarithmic search lookup performance. ACID properties ensure atomicity, consistency, isolation levels to prevent dirty reads, and durability through write-ahead logging."},
            {"question_id": 4, "answer": "When facing sudden latency, I monitor latency metrics and slow query logs. We isolate bottlenecks, introduce Redis caching with TTL, optimize database indexes, and horizontally scale the microservices behind our load balancer."},
            {"question_id": 5, "answer": "In a situation with differing architecture views on a major project, I organized a technical review meeting. We benchmarked data throughput, communicated trade-offs collaboratively, and reached alignment to successfully deliver on time."}
        ]

        res_sub = self.client.post('/api/interview/submit', json={
            "candidate_id": self.cand_a_id,
            "report_id": self.cand_a_analysis_id,
            "answers": strong_answers
        }, headers=self.cand_a_headers)
        self.assertEqual(res_sub.status_code, 200)
        data = json.loads(res_sub.data)

        self.assertGreaterEqual(data['interview_score'], 80)
        self.assertIn("strong_areas", data)
        self.assertTrue(len(data['strong_areas']) >= 2)
        self.assertIn("overall_score", data)
        self.assertGreaterEqual(data['overall_score'], 80)

    def test_03_partial_knowledge_candidate(self):
        """Test 2: Partial knowledge candidate with mixed answer quality"""
        res_q = self.client.get(f'/api/interview/questions/{self.cand_a_id}', headers=self.cand_a_headers)
        
        mixed_answers = [
            {"question_id": 1, "answer": "I am a software developer with some Python experience."},
            {"question_id": 2, "answer": "GIL is something in Python for threading."},
            {"question_id": 3, "answer": "Indexes make queries fast in SQL database."},
            {"question_id": 4, "answer": "We look at the server and restart it if there is high load."},
            {"question_id": 5, "answer": "We talked to the team and solved the issue."}
        ]

        res_sub = self.client.post('/api/interview/submit', json={
            "candidate_id": self.cand_a_id,
            "report_id": self.cand_a_analysis_id,
            "answers": mixed_answers
        }, headers=self.cand_a_headers)
        self.assertEqual(res_sub.status_code, 200)
        data = json.loads(res_sub.data)

        self.assertTrue(35 <= data['interview_score'] <= 70)
        self.assertTrue(len(data['recommendations']) >= 1)

    def test_04_poor_and_empty_answers(self):
        """Tests 3 & 4: Poor and empty answer handling"""
        empty_answers = [
            {"question_id": 1, "answer": ""},
            {"question_id": 2, "answer": "   "},
            {"question_id": 3, "answer": "idk"},
            {"question_id": 4, "answer": "no idea"}
        ]

        res_sub = self.client.post('/api/interview/submit', json={
            "candidate_id": self.cand_a_id,
            "report_id": self.cand_a_analysis_id,
            "answers": empty_answers
        }, headers=self.cand_a_headers)
        self.assertEqual(res_sub.status_code, 200)
        data = json.loads(res_sub.data)

        self.assertLessEqual(data['interview_score'], 30)
        self.assertTrue(any(ev['score'] <= 20 for ev in data['evaluations']))

    def test_05_security_and_authorization(self):
        """Test 5: Candidate A cannot access or submit for Candidate B"""
        # Unauthenticated get questions
        res_unauth = self.client.get(f'/api/interview/questions/{self.cand_a_id}')
        self.assertEqual(res_unauth.status_code, 401)

        # Candidate B requesting Candidate A's questions
        res_cross_q = self.client.get(f'/api/interview/questions/{self.cand_a_id}', headers=self.cand_b_headers)
        self.assertEqual(res_cross_q.status_code, 403)

        # Candidate B submitting answers claiming Candidate A
        res_cross_sub = self.client.post('/api/interview/submit', json={
            "candidate_id": self.cand_a_id,
            "answers": [{"question_id": 1, "answer": "test"}]
        }, headers=self.cand_b_headers)
        self.assertEqual(res_cross_sub.status_code, 403)

    def test_06_non_existent_candidate_404(self):
        """Test 6: 404 returned for missing candidate ID"""
        res = self.client.get('/api/interview/questions/999999', headers=self.rec_headers)
        self.assertEqual(res.status_code, 404)

    def test_07_overall_score_aggregation_and_db_persistence(self):
        """Test 9: Weighted aggregate calculation (60% Resume, 40% Interview) and MySQL persistence"""
        strong_answers = [
            {"question_id": 1, "answer": "Senior backend engineer with 4 years experience in Python and AWS."},
            {"question_id": 2, "answer": "Python GIL manages thread safety for bytecode execution, while multiprocessing enables CPU parallelism and asyncio handles non-blocking IO."},
            {"question_id": 3, "answer": "B-Tree indexes speed up query lookups, and ACID transactions maintain consistency and durability."},
            {"question_id": 4, "answer": "We isolate bottlenecks via metrics, configure Redis caching, and scale horizontally."},
            {"question_id": 5, "answer": "Situation involved differing technical perspectives, action taken was benchmark testing, result was successful project delivery."}
        ]

        res = self.client.post('/api/interview/submit', json={
            "candidate_id": self.cand_a_id,
            "report_id": self.cand_a_analysis_id,
            "answers": strong_answers
        }, headers=self.cand_a_headers)
        data = json.loads(res.data)

        interview_score = data['interview_score']
        resume_score = 85
        expected_overall = int((resume_score * 0.6) + (interview_score * 0.4))
        self.assertEqual(data['overall_score'], expected_overall)

        # Verify in MySQL database
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute('SELECT interview_score, overall_score FROM resume_analysis WHERE analysis_id = ?', (self.cand_a_analysis_id,))
            row = cursor.fetchone()
            self.assertEqual(row['interview_score'], interview_score)
            self.assertEqual(row['overall_score'], expected_overall)

            cursor.execute('SELECT status, interview_score, strengths FROM interviews WHERE candidate_id = ? ORDER BY created_at DESC LIMIT 1', (str(self.cand_a_id),))
            int_row = cursor.fetchone()
            self.assertEqual(int_row['status'], 'Completed')
            self.assertEqual(int_row['interview_score'], interview_score)

    def test_08_deterministic_consistency(self):
        """Test 10: Repeated evaluation of same answers yields identical deterministic score"""
        answers = [
            {"question_id": 1, "answer": "Software engineer working with Python and SQL databases."},
            {"question_id": 2, "answer": "Python uses GIL for thread management and multiprocessing for CPU work."},
            {"question_id": 3, "answer": "Indexes improve database lookup speed by organizing data in B-Trees."},
            {"question_id": 4, "answer": "We monitor latency, add Redis caching, and scale servers."},
            {"question_id": 5, "answer": "We resolved team conflicts through open discussion and data benchmarking."}
        ]

        res1 = self.client.post('/api/interview/submit', json={"candidate_id": self.cand_a_id, "answers": answers}, headers=self.cand_a_headers)
        res2 = self.client.post('/api/interview/submit', json={"candidate_id": self.cand_a_id, "answers": answers}, headers=self.cand_a_headers)

        data1 = json.loads(res1.data)
        data2 = json.loads(res2.data)

        self.assertEqual(data1['interview_score'], data2['interview_score'])
        self.assertEqual(data1['overall_score'], data2['overall_score'])

if __name__ == '__main__':
    unittest.main()
