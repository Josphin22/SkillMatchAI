"""
SkillMatch AI - Phase 5 Resume Processing & NLP AI Verification Test Suite
Tests:
- Test A: Strong Technical Resume
- Test B: Partial-Match Resume
- Test C: No Relevant Skills Resume
- Test D: Empty / Corrupted File Handling
- Test E: PDF Text Extraction
- Test F: DOCX Text & Table Extraction
- Test G: Image-only / Unreadable PDF Rejection
- Test H: Centralized Skill Normalization
- Test I: Education & Experience Extraction
- Test J: Industry Certification Extraction
- Test K: Deterministic & Reproducible Scoring
"""

import os
import io
import json
import unittest
import docx
import PyPDF2
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

from app import create_app
from database.db import get_db
from services.skill_extractor import (
    extract_skills,
    normalize_skill,
    extract_education,
    extract_experience,
    extract_certifications
)
from services.scoring_engine import calculate_resume_score

class TestPhase5ResumeAI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.candidate_email = "phase5_candidate@example.com"
        cls.password = "P4ssword123!"

    def setUp(self):
        with self.app.app_context():
            db = get_db()
            cursor = db.cursor()
            cursor.execute("DELETE FROM users WHERE email = ?", (self.candidate_email,))
            db.commit()

        # Register test candidate
        res = self.client.post('/api/auth/register', json={
            "email": self.candidate_email,
            "password": self.password,
            "role": "candidate",
            "name": "Phase5 Candidate"
        })
        data = json.loads(res.data)
        self.candidate_id = data.get('user_id')
        self.token = data.get('token')
        self.headers = {"Authorization": f"Bearer {self.token}"}

    def _create_sample_pdf(self, text_lines):
        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=letter)
        y = 750
        for line in text_lines:
            c.drawString(50, y, line)
            y -= 25
            if y < 50:
                c.showPage()
                y = 750
        c.save()
        buffer.seek(0)
        return buffer

    def _create_sample_docx(self, paragraphs, table_rows=None):
        doc = docx.Document()
        for p in paragraphs:
            doc.add_paragraph(p)
        if table_rows:
            table = doc.add_table(rows=len(table_rows), cols=len(table_rows[0]))
            for r_idx, row in enumerate(table_rows):
                for c_idx, cell_value in enumerate(row):
                    table.cell(r_idx, c_idx).text = cell_value
        buffer = io.BytesIO()
        doc.save(buffer)
        buffer.seek(0)
        return buffer

    def test_01_strong_technical_resume(self):
        """Test A: Strong technical resume with high target skill coverage"""
        resume_text = """
        Alex Johnson
        alex.johnson@example.com | github.com/alexj | linkedin.com/in/alexj
        
        SUMMARY:
        Full Stack Engineer with 5+ years of experience building high-scale distributed systems.
        Reduced API latency by 45% and scaled services to support 500k active users.
        
        TECHNICAL SKILLS:
        Languages & Frameworks: Python, JavaScript, TypeScript, React, Node.js, FastAPI, Flask, Next.js
        Databases & Cloud: PostgreSQL, Redis, MongoDB, AWS (EC2, S3, Lambda), Docker, Kubernetes, CI/CD
        Architecture: Microservices, System Design, REST APIs, GraphQL
        
        EXPERIENCE:
        Senior Software Engineer | CloudTech Systems | 2021 - Present
        - Designed and deployed Kubernetes microservices on AWS achieving 99.99% uptime.
        - Mentored team of 6 engineers and established CI/CD automated test pipelines.
        
        EDUCATION:
        B.Tech in Computer Science | National Institute of Technology | Graduated 2020
        
        CERTIFICATIONS:
        AWS Certified Solutions Architect - Associate
        Certified Kubernetes Administrator (CKA)
        """
        pdf_file = self._create_sample_pdf(resume_text.split('\n'))
        
        res = self.client.post('/api/resume/upload', data={
            'resume_file': (pdf_file, 'alex_resume.pdf'),
            'candidate_id': str(self.candidate_id),
            'target_skills': 'Python, React, AWS, Docker, PostgreSQL'
        }, content_type='multipart/form-data', headers=self.headers)
        
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)
        
        # Verify extracted skills
        skills = data.get('skills', [])
        self.assertIn("Python", skills)
        self.assertIn("React", skills)
        self.assertIn("AWS", skills)
        self.assertIn("Docker", skills)
        self.assertIn("PostgreSQL", skills)
        
        # Verify matched target skills
        self.assertEqual(len(data.get('missing_skills', [])), 0)
        self.assertEqual(len(data.get('matched_skills', [])), 5)
        
        # Verify score is high (>= 75%)
        self.assertGreaterEqual(data['resume_score'], 75)
        self.assertIn("AWS Certified", str(data.get('certifications', [])))
        self.assertIn("B.Tech", data.get('education', ''))

    def test_02_partial_match_resume_and_skill_gaps(self):
        """Test B: Partial match resume correctly identifies matched and missing skills with suggestions"""
        resume_text = """
        Priya Patel | priya@example.com | github.com/priyadev
        
        PROFESSIONAL SUMMARY:
        Frontend Developer with 3 years of experience specializing in web interfaces.
        
        SKILLS:
        React, JavaScript, HTML5, CSS3, Tailwind CSS, Git
        
        EXPERIENCE:
        Frontend Developer | WebStudio | 2022 - Present
        - Developed responsive single page applications using React and Tailwind CSS.
        
        EDUCATION:
        Bachelor of Engineering in Information Technology | Mumbai University
        """
        docx_file = self._create_sample_docx(resume_text.split('\n'))
        
        res = self.client.post('/api/resume/upload', data={
            'resume_file': (docx_file, 'priya_resume.docx'),
            'candidate_id': str(self.candidate_id),
            'target_skills': 'React, Python, AWS, Docker'
        }, content_type='multipart/form-data', headers=self.headers)
        
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)
        
        # React matched
        self.assertIn("React", data.get('matched_skills', []))
        
        # Python, AWS, Docker missing
        missing = data.get('missing_skills', [])
        self.assertIn("Python", missing)
        self.assertIn("AWS", missing)
        self.assertIn("Docker", missing)
        
        # Improvements must contain targeted advice for missing skills
        improvements = " ".join(data.get('improvements', []))
        self.assertTrue("AWS" in improvements or "cloud" in improvements.lower())

    def test_03_no_relevant_skills_resume(self):
        """Test C: Non-technical resume correctly scores low on technical target skills"""
        resume_text = """
        Gordon Baker | gordon@culinary.example.com
        
        EXPERIENCE:
        Executive Chef | Grand Gourmet Restaurant | 2018 - 2024
        - Managed kitchen staff of 15 chefs and designed seasonal fine dining menus.
        - Maintained food safety standards, supplier inventory, and customer satisfaction.
        
        EDUCATION:
        Diploma in Culinary Arts | International Culinary Academy
        """
        pdf_file = self._create_sample_pdf(resume_text.split('\n'))
        
        res = self.client.post('/api/resume/upload', data={
            'resume_file': (pdf_file, 'chef_resume.pdf'),
            'candidate_id': str(self.candidate_id),
            'target_skills': 'Python, Kubernetes, React, PostgreSQL'
        }, content_type='multipart/form-data', headers=self.headers)
        
        self.assertEqual(res.status_code, 200)
        data = json.loads(res.data)
        
        # 0 matched target skills
        self.assertEqual(len(data.get('matched_skills', [])), 0)
        self.assertEqual(len(data.get('missing_skills', [])), 4)
        
        # Score reflects low technical alignment
        self.assertLessEqual(data['resume_score'], 55)

    def test_04_empty_and_corrupt_file_handling(self):
        """Test D: Empty (0-byte) and invalid files are rejected with 400"""
        # 1. 0-byte file
        empty_file = io.BytesIO(b"")
        res = self.client.post('/api/resume/upload', data={
            'resume_file': (empty_file, 'empty.pdf'),
            'candidate_id': str(self.candidate_id)
        }, content_type='multipart/form-data', headers=self.headers)
        self.assertEqual(res.status_code, 400)
        self.assertIn("empty", json.loads(res.data)['error'].lower())

        # 2. Unsupported extension
        fake_exe = io.BytesIO(b"MZ\x90\x00\x03\x00\x00\x00")
        res_exe = self.client.post('/api/resume/upload', data={
            'resume_file': (fake_exe, 'script.exe'),
            'candidate_id': str(self.candidate_id)
        }, content_type='multipart/form-data', headers=self.headers)
        self.assertEqual(res_exe.status_code, 400)
        self.assertIn("unsupported", json.loads(res_exe.data)['error'].lower())

    def test_05_scanned_image_pdf_rejection(self):
        """Test G: PDF containing no extractable text is rejected with clear error message"""
        # PDF with only whitespace / no glyphs
        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=letter)
        c.drawString(10, 10, " ") # Empty blank page
        c.save()
        buffer.seek(0)

        res = self.client.post('/api/resume/upload', data={
            'resume_file': (buffer, 'scanned_image.pdf'),
            'candidate_id': str(self.candidate_id)
        }, content_type='multipart/form-data', headers=self.headers)
        self.assertEqual(res.status_code, 400)
        self.assertIn("unable to extract readable text", json.loads(res.data)['error'].lower())

    def test_06_skill_normalization_unit(self):
        """Test H: Centralized Skill Normalization verifies canonical mapping without duplication"""
        self.assertEqual(normalize_skill("python 3"), "Python")
        self.assertEqual(normalize_skill("PYTHON"), "Python")
        self.assertEqual(normalize_skill("react.js"), "React")
        self.assertEqual(normalize_skill("reactjs"), "React")
        self.assertEqual(normalize_skill("k8s"), "Kubernetes")
        self.assertEqual(normalize_skill("postgres"), "PostgreSQL")
        self.assertEqual(normalize_skill("golang"), "Go")
        self.assertEqual(normalize_skill(".net core"), ".NET")
        self.assertEqual(normalize_skill("c sharp"), "C#")

        # Test extraction on tricky boundary phrases
        raw_text = "Proficient in Python3, React.js, k8s clusters, and Postgres. Good with Go language."
        skills = extract_skills(raw_text)
        self.assertIn("Python", skills)
        self.assertIn("React", skills)
        self.assertIn("Kubernetes", skills)
        self.assertIn("PostgreSQL", skills)
        self.assertIn("Go", skills)

    def test_07_education_and_experience_extraction_unit(self):
        """Test I: Extraction of degree, institution, and professional duration"""
        edu_text = "Education: Bachelor of Technology in Computer Science, IIT Bombay (2022)"
        edu = extract_education(edu_text)
        self.assertIn("Bachelor", edu)
        self.assertIn("Technology", edu)

        exp_text = "Senior Software Engineer with 6 years of software experience at Microsoft."
        exp = extract_experience(exp_text)
        self.assertIn("Software Engineer", exp)
        self.assertIn("6 Years", exp)

    def test_08_certification_extraction_unit(self):
        """Test J: Extraction of industry certifications stored separately from skills"""
        cert_text = "Certifications: AWS Certified Solutions Architect Associate, Certified Scrum Master"
        certs = extract_certifications(cert_text)
        self.assertTrue(any("AWS Certified" in c for c in certs))
        self.assertTrue(any("Scrum Master" in c for c in certs))

    def test_09_deterministic_scoring(self):
        """Test K: Scoring is completely deterministic and produces identical score on repetition"""
        text = "Experienced Python developer with 4 years building APIs. Skills: Python, SQL, Docker, AWS. linkedin.com/in/test"
        skills = ["Python", "SQL", "Docker", "AWS"]
        targets = ["Python", "Docker", "AWS"]

        score1, _, _, _, _, breakdown1 = calculate_resume_score(skills, text, targets)
        score2, _, _, _, _, breakdown2 = calculate_resume_score(skills, text, targets)

        self.assertEqual(score1, score2)
        self.assertEqual(breakdown1, breakdown2)
        self.assertGreater(score1, 0)

if __name__ == '__main__':
    unittest.main()
