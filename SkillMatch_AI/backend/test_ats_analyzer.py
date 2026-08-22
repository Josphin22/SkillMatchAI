"""
Comprehensive Validation & Accuracy Evaluation Test Suite for SkillMatch AI ATS Resume Analyzer
Tests:
1. Text extraction & tolerant section detection
2. Boundary-safe canonical skill extraction without hallucination
3. Experience metric detection (%, $, latency, scale)
4. Deterministic ATS scoring & 7 category scores
5. Problem detection with HIGH/MEDIUM/LOW priority
6. Determinism & consistency testing (identical input -> identical score)
7. Job-specific matching (TF-IDF + Cosine similarity, skill coverage)
8. Accuracy evaluation against 9 distinct resume archetypes
"""

import sys
import os
import unittest
import json
import docx

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from services.resume_parser import clean_extracted_text, detect_resume_sections
from services.skill_extractor import (
    extract_skills,
    extract_skills_categorized,
    extract_contact_info,
    extract_experience_detailed,
    extract_education_detailed,
    extract_certifications_detailed,
    extract_structured_resume,
    normalize_skill
)
from services.scoring_engine import (
    calculate_ats_scores,
    detect_resume_problems,
    identify_resume_strengths,
    calculate_ats_evaluation,
    calculate_resume_score,
    ATS_SCORING_WEIGHTS
)
from services.matching_engine import calculate_candidate_job_match, match_skills, calculate_semantic_similarity

# ---------------------------------------------------------
# Test Resume Datasets (9 Archetypes)
# ---------------------------------------------------------
RESUMES = {
    "excellent_fullstack": """
Alex Morgan
Email: alex.morgan@example.com | Phone: +1-555-0199 | LinkedIn: linkedin.com/in/alexmorgan | GitHub: github.com/alexmorgan

PROFESSIONAL SUMMARY
Senior Full Stack Engineer with 6+ years of experience architecting scalable distributed web applications using Python, Flask, React, and AWS. Spearheaded cloud microservices supporting 2M+ active users with 99.99% uptime.

TECHNICAL SKILLS
- Programming Languages: Python, JavaScript, TypeScript, SQL, Go
- Frameworks & Libraries: React, Next.js, Flask, FastAPI, Node.js, Express.js, Tailwind CSS
- Databases & Caching: PostgreSQL, Redis, MongoDB, MySQL
- Cloud & DevOps: AWS (EC2, S3, Lambda), Docker, Kubernetes, CI/CD, Git, Linux
- AI & Data: Machine Learning, Scikit-Learn, Pandas

WORK EXPERIENCE
Senior Software Engineer | CloudTech Solutions (2021 - Present)
- Architected and deployed a Flask-based microservice architecture reducing API response latency by 35% across 10M daily requests.
- Engineered modern React and TypeScript frontend interfaces, improving page load speeds by 45% and boosting user retention by 20%.
- Automated CI/CD deployment pipelines using GitHub Actions and Docker, cutting deployment cycles from 4 hours to 15 minutes.
- Optimized PostgreSQL database queries and Redis caching layers, saving $40k annually in cloud infrastructure costs.

Software Engineer | WebInnovators Inc (2018 - 2021)
- Developed RESTful APIs using Python and Django supporting 500k active mobile users.
- Collaborated in an Agile/Scrum team of 8 engineers delivering 12 major product features on time.

EDUCATION
Bachelor of Technology in Computer Science & Engineering | Stanford University (2014 - 2018)
- CGPA: 3.9/4.0

CERTIFICATIONS
- AWS Certified Solutions Architect
- Certified Kubernetes Administrator (CKA)
""",

    "average_developer": """
John Smith
Email: john.smith@testmail.com | Phone: 9876543210

Summary:
Web developer with 2 years experience in building web apps with Python and JavaScript.

Skills:
Python, JavaScript, React, SQL, Git, HTML, CSS

Experience:
Web Developer at Acme Corp (2022 - Present)
- Worked on company website using React and JavaScript.
- Built backend endpoints using Python and Flask.
- Fixed bugs and participated in sprint meetings.

Education:
B.Tech in Information Technology from City College (Graduated 2022)
""",

    "poor_resume": """
Bob
I know coding and computer stuff.
Worked on some small python programs and basic html websites.
Call me at 12345
""",

    "missing_target_skills": """
Emily Davis
Email: emily.davis@example.com | Phone: +1-555-1234 | GitHub: github.com/emilyd

Professional Summary:
Frontend Specialist with 3 years experience in React, Vue.js, JavaScript, and CSS3.

Skills:
React, Vue.js, JavaScript, TypeScript, HTML5, CSS3, Tailwind CSS, Webpack, Git

Experience:
Frontend Developer at DesignHub (2021 - 2024)
- Built interactive UI components with React and Tailwind CSS, increasing user engagement by 25%.
- Maintained component library across 4 client web applications.

Education:
B.Sc in Computer Science, State University (2021)
""",

    "poor_formatting": """
MICHAEL BROWN MICHAEL.BROWN@MAIL.COM 555-0987
SUMMARY: HIGHLY MOTIVATED DEVELOPER LOOKING FOR CHALLENGING ROLES IN SOFTWARE INDUSTRY WHERE I CAN USE MY SKILLS TO CONTRIBUTE TO COMPANY GROWTH AND LEARN NEW TECHNOLOGIES.
WORK EXPERIENCE: WORKED AT ABC CORP FROM 2020 TO 2023 AS SOFTWARE ENGINEER WHERE I WORKED ON VARIOUS PROJECTS INCLUDING DATABASE MANAGEMENT AND APPLICATION DEVELOPMENT AND BUG FIXING AND TESTING AND CLIENT COMMUNICATION.
SKILLS: JAVA, C++, C, PYTHON, SQL, HTML, CSS, JAVASCRIPT, PHP, BOOTSTRAP, JQUERY
EDUCATION: BACHELOR OF ENGINEERING IN COMPUTER SCIENCE 2020
""",

    "fresher_no_experience": """
Samantha Reed
Email: samantha.reed@university.edu | Phone: +1-555-4321 | Portfolio: samantha-reed.dev | GitHub: github.com/samanthareed

Professional Objective:
Recent Computer Science graduate seeking an entry-level Software Development Engineer role. Proficient in Python, Java, Data Structures, and SQL with hands-on academic project experience.

Technical Skills:
- Languages: Python, Java, C++, SQL
- Frameworks: Flask, React
- Tools: Git, Linux, Docker
- Core: Data Structures, Algorithms, Object Oriented Programming

Academic Projects:
SkillMatch Portal | Flask, React, SQLite
- Developed a full-stack career platform utilizing Flask REST APIs and React, achieving 98% test coverage with PyTest.
- Integrated automated skill parsing for 200+ mock student resumes.

AI Image Classifier | Python, PyTorch, Scikit-Learn
- Built a CNN model in PyTorch classifying 10,000 images with 94.2% test accuracy.

Education:
Bachelor of Science in Computer Science | National Institute of Technology (2020 - 2024)
- GPA: 3.8/4.0
""",

    "senior_strong_experience": """
David Chen
Email: d.chen@enterprise.org | Phone: +1-555-7788 | LinkedIn: linkedin.com/in/davidchen-lead | GitHub: github.com/dchen-lead

Executive Summary:
Principal Software Architect and Tech Lead with 10+ years of experience leading engineering teams, designing cloud-native architectures, and scaling enterprise systems to 50M+ users.

Core Competencies:
System Design, Microservices, Python, Go, Java, AWS, Kubernetes, PostgreSQL, Kafka, Redis, CI/CD, Terraform, Docker

Professional Experience:
Principal Architect | Enterprise Scale Inc (2019 - Present)
- Led an engineering organization of 24 developers across 3 teams building distributed event-driven systems.
- Re-architected monolithic backend into Go and Python microservices on AWS EKS, reducing cloud costs by $350k annually while improving throughput by 300%.
- Achieved 99.999% platform availability across 50M monthly active enterprise transactions.
- Decreased p99 API latency from 850ms to 45ms through distributed Redis caching and PostgreSQL query optimizations.

Senior Lead Developer | FinTech Global (2014 - 2019)
- Spearheaded financial transaction processing engine handling $2B+ in annual payments.
- Mentored 15 junior and mid-level engineers, fostering best practices in Unit Testing, CI/CD, and System Design.

Education:
Master of Science in Computer Science | MIT (2012 - 2014)
Bachelor of Science in Computer Engineering | UC Berkeley (2008 - 2012)

Certifications:
- AWS Certified Solutions Architect Professional
- Google Cloud Certified Professional Cloud Architect
""",

    "job_specific_python_backend": """
Rachel Green
Email: rachel.green@devmail.io | Phone: +1-555-6655 | GitHub: github.com/rachelgreen

Summary:
Backend Python Engineer specializing in high-performance API design with FastAPI, Flask, PostgreSQL, Docker, and AWS.

Skills:
Python, FastAPI, Flask, PostgreSQL, Redis, Docker, AWS, Git, Unit Testing, CI/CD

Experience:
Backend Developer | DataStream (2021 - Present)
- Built 20+ asynchronous REST APIs using FastAPI and PostgreSQL, processing 5M daily queries.
- Containerized development and staging environments with Docker and Docker Compose.

Education:
B.Tech in Computer Science (2021)
""",

    "unrelated_sales_resume": """
Marcus Vance
Email: marcus.vance@salespro.com | Phone: +1-555-9911

Summary:
Senior Sales Representative with 5 years experience in B2B enterprise sales, territory management, and client negotiations.

Key Skills:
Lead Generation, Cold Calling, B2B Sales, CRM, Salesforce, Negotiation, Customer Relations

Experience:
Senior Sales Account Executive | Global Sales Corp (2019 - Present)
- Generated $1.2M in new client revenue exceeding annual sales quota by 140%.
- Managed pipeline of 80+ enterprise client accounts with 95% retention rate.

Education:
Bachelor of Business Administration (BBA) in Marketing | State Business School (2019)
"""
}

class TestSkillMatchATSAnalyzer(unittest.TestCase):

    def setUp(self):
        self.target_job_fullstack = {
            "job_id": 101,
            "job_title": "Senior Full Stack Python/React Engineer",
            "required_skills": "Python, React, AWS, Docker, PostgreSQL, TypeScript",
            "experience_required": 4,
            "description": "Looking for a Senior Full Stack Engineer to architect cloud applications with Python, Flask, React, and AWS."
        }

    # ---------------------------------------------------------
    # 1. Section Detection Tests
    # ---------------------------------------------------------
    def test_section_detection(self):
        text = RESUMES["excellent_fullstack"]
        sections_res = detect_resume_sections(text)
        detected = sections_res["detected_sections"]
        
        self.assertIn("summary", detected)
        self.assertIn("skills", detected)
        self.assertIn("experience", detected)
        self.assertIn("education", detected)
        self.assertIn("certifications", detected)

    # ---------------------------------------------------------
    # 2. Canonical Skill Extraction & Boundary-Safety (No False Positives)
    # ---------------------------------------------------------
    def test_skill_extraction_canonical(self):
        text = RESUMES["excellent_fullstack"]
        skills = extract_skills(text)
        
        self.assertIn("Python", skills)
        self.assertIn("React", skills)
        self.assertIn("AWS", skills)
        self.assertIn("Docker", skills)
        self.assertIn("PostgreSQL", skills)
        self.assertIn("Go", skills)

    def test_no_false_positive_short_skills(self):
        # A text containing the letter 'c' in words like 'car' or 'company' shouldn't falsely detect 'C' unless isolated
        plain_text = "I drive a car to the company every day. No programming mentioned."
        skills = extract_skills(plain_text)
        self.assertNotIn("C", skills)
        self.assertNotIn("Go", skills)
        self.assertNotIn("R", skills)

    def test_skill_normalization(self):
        self.assertEqual(normalize_skill("python 3"), "Python")
        self.assertEqual(normalize_skill("react.js"), "React")
        self.assertEqual(normalize_skill("k8s"), "Kubernetes")
        self.assertEqual(normalize_skill("amazon web services"), "AWS")
        self.assertEqual(normalize_skill("postgres"), "PostgreSQL")

    # ---------------------------------------------------------
    # 3. Contact & Entity Extraction
    # ---------------------------------------------------------
    def test_contact_extraction(self):
        text = RESUMES["excellent_fullstack"]
        contact = extract_contact_info(text)
        self.assertEqual(contact["email"], "alex.morgan@example.com")
        self.assertTrue(bool(contact["phone"]))
        self.assertTrue("github.com" in contact["github"])

    # ---------------------------------------------------------
    # 4. Experience & Quantifiable Metric Detection
    # ---------------------------------------------------------
    def test_experience_metric_detection(self):
        text = RESUMES["excellent_fullstack"]
        exp_entries = extract_experience_detailed(text)
        self.assertTrue(len(exp_entries) >= 1)
        
        # Check that metrics were detected (35%, 45%, 10M, $40k, etc.)
        all_metrics = []
        for e in exp_entries:
            all_metrics.extend(e["metrics_found"])
        self.assertTrue(len(all_metrics) >= 2, f"Expected at least 2 metrics, found {len(all_metrics)}: {all_metrics}")

    # ---------------------------------------------------------
    # 5. Deterministic ATS Scoring & Category Breakdown
    # ---------------------------------------------------------
    def test_ats_scoring_weights_sum_to_one(self):
        total_weight = sum(ATS_SCORING_WEIGHTS.values())
        self.assertAlmostEqual(total_weight, 1.0, places=4)

    def test_excellent_resume_scores_high(self):
        text = RESUMES["excellent_fullstack"]
        (
            overall_score,
            strengths,
            improvements,
            missing,
            matched,
            category_scores,
            structured_data,
            problems
        ) = calculate_ats_evaluation(text=text)

        self.assertGreaterEqual(overall_score, 85, f"Excellent resume should score >= 85, got {overall_score}")
        self.assertIn("formatting", category_scores)
        self.assertIn("structure", category_scores)
        self.assertIn("skills", category_scores)
        self.assertIn("experience", category_scores)
        self.assertIn("education", category_scores)
        self.assertIn("completeness", category_scores)
        self.assertIn("readability", category_scores)
        self.assertTrue(len(strengths) >= 2)

    def test_poor_resume_scores_low(self):
        text = RESUMES["poor_resume"]
        overall_score, _, _, _, _, _, _, problems = calculate_ats_evaluation(text=text)
        self.assertLess(overall_score, 50, f"Poor resume should score < 50, got {overall_score}")
        self.assertTrue(any(p["priority"] == "HIGH" for p in problems))

    # ---------------------------------------------------------
    # 6. Score Determinism & Consistency Test
    # ---------------------------------------------------------
    def test_score_determinism_consistency(self):
        """The exact same resume must produce the exact same score across multiple executions."""
        text = RESUMES["senior_strong_experience"]
        
        score1, _, _, _, _, cat1, _, _ = calculate_ats_evaluation(text=text)
        score2, _, _, _, _, cat2, _, _ = calculate_ats_evaluation(text=text)
        score3, _, _, _, _, cat3, _, _ = calculate_ats_evaluation(text=text)

        self.assertEqual(score1, score2)
        self.assertEqual(score2, score3)
        self.assertEqual(cat1, cat2)
        self.assertEqual(cat2, cat3)

    # ---------------------------------------------------------
    # 7. Problem Detection & Prioritization
    # ---------------------------------------------------------
    def test_problem_detection_missing_skills(self):
        text = RESUMES["missing_target_skills"]
        target_skills = ["AWS", "Docker", "Python"]
        
        (
            overall_score,
            strengths,
            improvements,
            missing,
            matched,
            category_scores,
            structured_data,
            problems
        ) = calculate_ats_evaluation(text=text, target_skills=target_skills)

        self.assertIn("AWS", missing)
        self.assertIn("Docker", missing)
        self.assertIn("Python", missing)
        
        missing_skill_issue = [p for p in problems if p["id"] == "missing-target-skills"]
        self.assertTrue(len(missing_skill_issue) > 0)
        self.assertEqual(missing_skill_issue[0]["priority"], "HIGH")

    # ---------------------------------------------------------
    # 8. Job-Specific Matching Engine Tests
    # ---------------------------------------------------------
    def test_job_match_fullstack_vs_excellent(self):
        cand_data = {
            "skills": extract_skills(RESUMES["excellent_fullstack"]),
            "experience": "6+ years",
            "text": RESUMES["excellent_fullstack"]
        }
        match_res = calculate_candidate_job_match(cand_data, self.target_job_fullstack)
        
        self.assertGreaterEqual(match_res["match_score"], 80)
        self.assertIn("Python", match_res["matched_skills"])
        self.assertIn("React", match_res["matched_skills"])
        self.assertIn("AWS", match_res["matched_skills"])

    def test_job_match_unrelated_sales_resume(self):
        cand_data = {
            "skills": extract_skills(RESUMES["unrelated_sales_resume"]),
            "experience": "5 years B2B Sales",
            "text": RESUMES["unrelated_sales_resume"]
        }
        match_res = calculate_candidate_job_match(cand_data, self.target_job_fullstack)
        self.assertLess(match_res["match_score"], 40, f"Unrelated sales resume should score low, got {match_res['match_score']}")
        self.assertTrue(len(match_res["missing_skills"]) >= 4)


def run_evaluation_benchmark():
    """Runs a full benchmark across all 9 resume archetypes and prints a detailed accuracy report."""
    print("=" * 70)
    print("SKILLMATCH AI — ATS RESUME ANALYZER BENCHMARK & ACCURACY EVALUATION")
    print("=" * 70)

    target_skills = ["Python", "React", "AWS", "Docker", "PostgreSQL", "TypeScript"]

    for name, resume_text in RESUMES.items():
        (
            overall_score,
            strengths,
            improvements,
            missing,
            matched,
            category_scores,
            structured_data,
            problems
        ) = calculate_ats_evaluation(text=resume_text, target_skills=target_skills)

        skills_found = structured_data.get("skills", {}).get("all", [])
        sections_found = structured_data.get("detected_sections", [])
        high_issues = [p for p in problems if p["priority"] == "HIGH"]

        print(f"\n[RESUME ARCHETYPE]: {name.upper()}")
        print(f"  • Overall ATS Score:     {overall_score}/100")
        print(f"  • Category Breakdown:    {category_scores}")
        print(f"  • Detected Sections:     {sections_found}")
        print(f"  • Extracted Skills ({len(skills_found)}): {skills_found[:6]}...")
        print(f"  • High-Priority Issues:  {len(high_issues)} detected")
        print(f"  • Evidence Strengths:    {len(strengths)} identified")

    print("\n" + "=" * 70)
    print("BENCHMARK COMPLETED SUCCESSFULLY.")
    print("=" * 70)


if __name__ == "__main__":
    run_evaluation_benchmark()
    unittest.main()
