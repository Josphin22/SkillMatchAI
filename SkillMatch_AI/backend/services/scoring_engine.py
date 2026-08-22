"""
Transparent & Deterministic ATS Compatibility Scoring Engine for SkillMatch AI
Calculates reproducible overall and category ATS scores based on defined resume-quality criteria.
Detects prioritized resume problems (HIGH/MEDIUM/LOW) and evidence-backed strengths.
"""

import re
from services.skill_extractor import (
    extract_structured_resume,
    normalize_skill,
    ACTION_VERBS,
    METRIC_PATTERNS
)

# ---------------------------------------------------------
# 1. Centralized Configurable Scoring Weights (Sum = 1.00)
# ---------------------------------------------------------
ATS_SCORING_WEIGHTS = {
    "formatting": 0.10,    # Layout hygiene, typography, bullet structure
    "structure": 0.15,     # Standard ATS section presence & organization
    "skills": 0.25,        # Technical skill density, coverage & breadth
    "experience": 0.20,    # Role clarity, action verbs, quantifiable metrics
    "education": 0.10,     # Academic degree, institution, field verification
    "completeness": 0.10,  # Contact completeness, word count balance, links
    "readability": 0.10    # Sentence length, action orientation, scannability
}

# Targeted improvement advice per missing skill
SKILL_SUGGESTION_MAP = {
    "AWS": "Acquire practical experience with AWS cloud architecture, EC2, S3, and serverless Lambda deployments.",
    "Azure": "Develop proficiency in Microsoft Azure cloud services and enterprise infrastructure.",
    "GCP": "Explore Google Cloud Platform (GCP) compute and storage solutions.",
    "Docker": "Build hands-on expertise with Docker containerization, Dockerfiles, and multi-container orchestration.",
    "Kubernetes": "Learn container orchestration and cluster management with Kubernetes (k8s).",
    "Terraform": "Incorporate Infrastructure as Code (IaC) practices using Terraform.",
    "CI/CD": "Implement automated CI/CD deployment pipelines using GitHub Actions, GitLab CI, or Jenkins.",
    "TypeScript": "Transition JavaScript projects to TypeScript for type safety and maintainability.",
    "React": "Strengthen modern React fundamentals, state management, hooks, and component modularity.",
    "Next.js": "Gain experience with Server-Side Rendering (SSR) and static generation using Next.js.",
    "Vue.js": "Build reactive frontend interfaces with Vue.js and Pinia/Vuex state management.",
    "Node.js": "Develop high-throughput asynchronous backend services using Node.js and Express.",
    "Python": "Deepen Python backend development, OOP, and asynchronous programming techniques.",
    "Django": "Build full-featured web applications and REST APIs using Django and Django Rest Framework.",
    "Flask": "Create lightweight microservices and RESTful endpoints using Flask.",
    "FastAPI": "Develop high-performance asynchronous REST APIs using FastAPI and Pydantic.",
    "Spring Boot": "Build enterprise-grade Java microservices with Spring Boot and Spring Data.",
    "PostgreSQL": "Master advanced relational database schema design, indexing, and complex queries in PostgreSQL.",
    "MySQL": "Optimize relational queries, transactions, and indexing in MySQL.",
    "MongoDB": "Gain hands-on experience with NoSQL document data modeling in MongoDB.",
    "Redis": "Implement caching layers and pub/sub message brokers using Redis.",
    "GraphQL": "Design flexible, strongly typed API schemas using GraphQL and Apollo.",
    "Microservices": "Study distributed systems patterns, service discovery, and microservice architectures.",
    "System Design": "Enhance system design skills, high-availability architecture, and scalability principles.",
    "Machine Learning": "Build predictive models and data pipelines using Scikit-Learn and Machine Learning algorithms.",
    "Deep Learning": "Explore deep neural networks, CNNs, and Transformers using PyTorch or TensorFlow.",
    "NLP": "Implement Natural Language Processing pipelines and text classification using spaCy or HuggingFace.",
    "Git": "Adopt professional Git workflows, branching strategies, and pull request collaboration.",
    "Linux": "Familiarize yourself with Linux system administration, shell scripting, and server configuration.",
    "Unit Testing": "Incorporate comprehensive unit and integration testing suites with automated test frameworks."
}

def calculate_ats_scores(structured_data: dict, raw_text: str, target_skills: list = None) -> dict:
    """
    Computes deterministic, reproducible category scores (0-100 each) and overall ATS score (0-100).
    """
    text_lower = raw_text.lower()
    contact = structured_data.get("contact", {})
    sections = structured_data.get("detected_sections", [])
    skills_data = structured_data.get("skills", {})
    all_skills = skills_data.get("all", [])
    experience = structured_data.get("experience", [])
    education = structured_data.get("education", [])
    projects = structured_data.get("projects", [])
    certifications = structured_data.get("certifications", [])
    word_count = structured_data.get("raw_word_count", len(raw_text.split()))

    # ---------------------------------------------------------
    # 1. Formatting Score (0-100)
    # ---------------------------------------------------------
    formatting_score = 100
    
    # Penalty for excessive non-alphanumeric noise
    symbol_ratio = len(re.findall(r'[^a-zA-Z0-9\s.,;:\-\(\)\/\\#\+\']', raw_text)) / max(len(raw_text), 1)
    if symbol_ratio > 0.04:
        formatting_score -= 20
    elif symbol_ratio > 0.02:
        formatting_score -= 10

    # Check for long unbroken walls of text (paragraphs > 100 words without breaks)
    paragraphs = raw_text.split('\n\n')
    overly_long_p = [p for p in paragraphs if len(p.split()) > 120]
    if len(overly_long_p) >= 2:
        formatting_score -= 15
    elif len(overly_long_p) == 1:
        formatting_score -= 8

    # Reward bullet point structure
    bullet_count = len(re.findall(r'^\s*[-•*●]\s+', raw_text, re.MULTILINE))
    if bullet_count >= 5:
        formatting_score += 5
    elif bullet_count == 0:
        formatting_score -= 15

    if word_count < 60:
        formatting_score = min(formatting_score, 25)

    formatting_score = max(10, min(100, formatting_score))

    # ---------------------------------------------------------
    # 2. Structure Score (0-100)
    # ---------------------------------------------------------
    structure_score = 0
    if "skills" in sections:
        structure_score += 25
    elif len(all_skills) >= 4:
        structure_score += 15

    if "experience" in sections:
        structure_score += 25
    elif len(experience) > 0 and experience[0].get("company") != "Professional Experience":
        structure_score += 15

    if "education" in sections:
        structure_score += 20
    elif len(education) > 0:
        structure_score += 15

    if "summary" in sections or (bool(structured_data.get("summary")) and len(structured_data.get("summary")) > 30):
        structure_score += 15

    if "projects" in sections or len(projects) > 0 or "certifications" in sections or len(certifications) > 0:
        structure_score += 15

    if not sections and word_count < 60:
        structure_score = 10

    structure_score = max(10, min(100, structure_score))

    # ---------------------------------------------------------
    # 3. Skills & Keywords Score (0-100)
    # ---------------------------------------------------------
    matched_target = []
    missing_target = []
    
    if target_skills and len(target_skills) > 0:
        normalized_targets = []
        for ts in target_skills:
            nts = normalize_skill(ts)
            if nts and nts not in normalized_targets:
                normalized_targets.append(nts)

        user_skills_set = set(all_skills)
        for ts in normalized_targets:
            if ts in user_skills_set:
                matched_target.append(ts)
            else:
                missing_target.append(ts)

        coverage = len(matched_target) / max(len(normalized_targets), 1)
        skills_score = int(coverage * 100)
    else:
        # General skill density & diversity across categories
        cat_count = len(skills_data.get("by_category", {}))
        skill_count = len(all_skills)
        
        if skill_count >= 10 and cat_count >= 3:
            skills_score = 95
        elif skill_count >= 7:
            skills_score = 85
        elif skill_count >= 4:
            skills_score = 70
        elif skill_count >= 2:
            skills_score = 40
        elif skill_count == 1:
            skills_score = 25
        else:
            skills_score = 10

    skills_score = max(10, min(100, skills_score))

    # ---------------------------------------------------------
    # 4. Experience & Impact Score (0-100)
    # ---------------------------------------------------------
    experience_score = 0
    total_metrics = []
    for exp in experience:
        total_metrics.extend(exp.get("metrics_found", []))

    if len(experience) > 0 and experience[0].get("company") != "Professional Experience":
        experience_score += 40
        
        # Check action verbs
        verbs_found = sum(1 for v in ACTION_VERBS if re.search(rf'\b{v}\b', text_lower))
        if verbs_found >= 4:
            experience_score += 20
        elif verbs_found >= 2:
            experience_score += 12
        elif verbs_found >= 1:
            experience_score += 6

        # Check quantifiable metrics (%, $, scale, ms, numbers)
        metric_count = len(total_metrics)
        if metric_count >= 3:
            experience_score += 40
        elif metric_count >= 1:
            experience_score += 25
        else:
            experience_score += 10
    elif len(projects) >= 2:
        experience_score = 65
    elif len(projects) >= 1:
        experience_score = 45
    elif word_count < 60:
        experience_score = 10
    else:
        experience_score = 20

    experience_score = max(10, min(100, experience_score))

    # ---------------------------------------------------------
    # 5. Education & Credentials Score (0-100)
    # ---------------------------------------------------------
    education_score = 0
    if len(education) > 0:
        education_score += 70
        first_edu = education[0]
        if first_edu.get("graduation_year"):
            education_score += 15
        if first_edu.get("cgpa"):
            education_score += 15
    elif re.search(r'\b(?:b\.?tech|b\.?e\.?|master|bachelor|mca|ph\.?d|degree|university|college)\b', text_lower):
        education_score = 65
    else:
        education_score = 10

    if len(certifications) > 0:
        education_score = min(100, education_score + 10)

    education_score = max(10, min(100, education_score))

    # ---------------------------------------------------------
    # 6. Completeness Score (0-100)
    # ---------------------------------------------------------
    completeness_score = 0
    if contact.get("name"):
        completeness_score += 20
    if contact.get("email"):
        completeness_score += 20
    if contact.get("phone"):
        completeness_score += 20
    if contact.get("linkedin") or contact.get("github") or contact.get("portfolio"):
        completeness_score += 20

    # Word count balance (optimal: 300 - 900 words)
    if 300 <= word_count <= 900:
        completeness_score += 20
    elif 150 <= word_count < 300 or 900 < word_count <= 1400:
        completeness_score += 12
    elif word_count < 60:
        completeness_score = min(completeness_score, 15)
    else:
        completeness_score += 5

    completeness_score = max(10, min(100, completeness_score))

    # ---------------------------------------------------------
    # 7. Readability Score (0-100)
    # ---------------------------------------------------------
    readability_score = 85
    lines = [l.strip() for l in raw_text.split('\n') if l.strip()]
    
    # Check average bullet / line length
    if lines:
        avg_line_words = sum(len(l.split()) for l in lines) / len(lines)
        if 8 <= avg_line_words <= 25:
            readability_score += 10
        elif avg_line_words > 40:
            readability_score -= 15
            
    # Check casing hygiene (ALL CAPS penalty)
    uppercase_ratio = sum(1 for c in raw_text if c.isupper()) / max(len(raw_text), 1)
    if uppercase_ratio > 0.30:
        readability_score -= 20

    if word_count < 60:
        readability_score = min(readability_score, 30)

    readability_score = max(10, min(100, readability_score))

    # ---------------------------------------------------------
    # 8. Overall Weighted ATS Score (Deterministic Sum)
    # ---------------------------------------------------------
    overall_score = round(
        (formatting_score * ATS_SCORING_WEIGHTS["formatting"]) +
        (structure_score * ATS_SCORING_WEIGHTS["structure"]) +
        (skills_score * ATS_SCORING_WEIGHTS["skills"]) +
        (experience_score * ATS_SCORING_WEIGHTS["experience"]) +
        (education_score * ATS_SCORING_WEIGHTS["education"]) +
        (completeness_score * ATS_SCORING_WEIGHTS["completeness"]) +
        (readability_score * ATS_SCORING_WEIGHTS["readability"])
    )
    overall_score = max(10, min(100, int(overall_score)))

    category_scores = {
        "formatting": formatting_score,
        "structure": structure_score,
        "skills": skills_score,
        "experience": experience_score,
        "education": education_score,
        "completeness": completeness_score,
        "readability": readability_score
    }

    return {
        "overall_score": overall_score,
        "category_scores": category_scores,
        "matched_target_skills": matched_target,
        "missing_target_skills": missing_target,
        "weights": ATS_SCORING_WEIGHTS
    }

def detect_resume_problems(structured_data: dict, category_scores: dict, target_skills: list = None, missing_target_skills: list = None) -> list:
    """
    Identifies concrete, actionable issues with priority rankings (HIGH / MEDIUM / LOW).
    Every issue includes: id, priority, category, problem, why_it_matters, and how_to_improve.
    """
    problems = []
    contact = structured_data.get("contact", {})
    sections = structured_data.get("detected_sections", [])
    skills_data = structured_data.get("skills", {})
    all_skills = skills_data.get("all", [])
    experience = structured_data.get("experience", [])
    education = structured_data.get("education", [])
    projects = structured_data.get("projects", [])
    word_count = structured_data.get("raw_word_count", 0)

    # 1. Contact Info Issues
    if not contact.get("email"):
        problems.append({
            "id": "missing-email",
            "priority": "HIGH",
            "category": "Contact Information",
            "problem": "No valid email address detected in the header.",
            "why_it_matters": "ATS parsers require an email to create or index your candidate profile.",
            "how_to_improve": "Add a standard email address (e.g., name@domain.com) prominently at the top of your resume."
        })

    if not contact.get("phone"):
        problems.append({
            "id": "missing-phone",
            "priority": "HIGH",
            "category": "Contact Information",
            "problem": "No contact telephone number detected.",
            "why_it_matters": "Recruiters and automated scheduling systems need a direct phone number for phone screens.",
            "how_to_improve": "Include a reachable phone number formatted with standard country/area codes in the header."
        })

    if not contact.get("linkedin") and not contact.get("github") and not contact.get("portfolio"):
        problems.append({
            "id": "missing-links",
            "priority": "MEDIUM",
            "category": "Credibility & Presence",
            "problem": "No professional links (LinkedIn, GitHub, Portfolio) detected.",
            "why_it_matters": "Recruiters and technical hiring managers inspect code repositories and professional networks to verify expertise.",
            "how_to_improve": "Add verified hyperlinks to your LinkedIn profile, GitHub repositories, or live portfolio site."
        })

    # 2. Section Structure Issues
    if "summary" not in sections and not structured_data.get("summary"):
        problems.append({
            "id": "missing-summary",
            "priority": "MEDIUM",
            "category": "Resume Structure",
            "problem": "Professional summary or career objective is missing.",
            "why_it_matters": "A concise 2-3 sentence summary immediately frames your target role, years of experience, and top competencies.",
            "how_to_improve": "Add a 'Professional Summary' section highlighting your primary engineering domain and key achievements."
        })

    if len(education) == 0 and "education" not in sections:
        problems.append({
            "id": "missing-education",
            "priority": "HIGH",
            "category": "Education",
            "problem": "No education or degree information was recognized.",
            "why_it_matters": "Most ATS filters check for minimum educational requirements (e.g., Bachelor's degree or equivalent).",
            "how_to_improve": "Include an 'Education' section stating your degree, major/field of study, institution, and graduation year."
        })

    if len(all_skills) < 4:
        problems.append({
            "id": "low-skill-density",
            "priority": "HIGH",
            "category": "Skills & Keywords",
            "problem": "Very few technical skills detected in the resume.",
            "why_it_matters": "ATS systems match candidate resumes against job descriptions based on recognized skill keywords.",
            "how_to_improve": "Add a dedicated 'Technical Skills' section categorizing your programming languages, frameworks, databases, and tools."
        })

    # 3. Experience & Quantifiable Impact Issues
    if len(experience) == 0:
        if len(projects) == 0:
            problems.append({
                "id": "missing-experience",
                "priority": "HIGH",
                "category": "Work Experience",
                "problem": "No professional experience or project section detected.",
                "why_it_matters": "Demonstrated practical experience is the primary evaluation criteria for technical roles.",
                "how_to_improve": "Add your employment history, internships, or detailed technical projects with responsibilities and tech stack."
            })
    else:
        # Check metrics in experience
        total_metrics = []
        for exp in experience:
            total_metrics.extend(exp.get("metrics_found", []))

        if len(total_metrics) == 0:
            problems.append({
                "id": "no-metrics",
                "priority": "HIGH",
                "category": "Experience Impact",
                "problem": "Experience bullets list responsibilities but lack quantifiable metrics or business results.",
                "why_it_matters": "Top candidates stand out by demonstrating measurable impact (e.g., performance boosts, percentages, user scale).",
                "how_to_improve": "Enhance bullet points with truthful metrics (e.g., 'Optimized database queries, reducing response times by 35%')."
            })
        elif len(total_metrics) < 2:
            problems.append({
                "id": "few-metrics",
                "priority": "MEDIUM",
                "category": "Experience Impact",
                "problem": "Limited quantifiable achievements found across experience bullets.",
                "why_it_matters": "More metric-backed bullets provide solid evidence of your technical contributions.",
                "how_to_improve": "Include additional data points such as team size, API traffic, speedups, or test coverage figures."
            })

    # 4. Target Job Missing Skills (if job comparison active)
    if missing_target_skills and len(missing_target_skills) > 0:
        top_missing = missing_target_skills[:3]
        problems.append({
            "id": "missing-target-skills",
            "priority": "HIGH",
            "category": "Job Keyword Alignment",
            "problem": f"Selected job requires key skills not found in your resume: {', '.join(top_missing)}.",
            "why_it_matters": "ATS screening filters may drop candidates lacking required technical keywords specified by the job posting.",
            "how_to_improve": f"If you possess truthful experience with {', '.join(top_missing)}, add them to your skills or project descriptions."
        })

    # 5. Formatting & Readability Issues
    if category_scores.get("formatting", 100) < 70:
        problems.append({
            "id": "formatting-hygiene",
            "priority": "LOW",
            "category": "Formatting & ATS Layout",
            "problem": "Potential ATS parsing friction detected (complex layout, dense paragraphs, or excessive symbols).",
            "why_it_matters": "Standard ATS parsers perform best with single-column layouts, clear headings, and standard bullet points.",
            "how_to_improve": "Use clean bullet points, avoid nested tables or multi-column text boxes, and stick to standard section headings."
        })

    if word_count < 200:
        problems.append({
            "id": "short-resume",
            "priority": "MEDIUM",
            "category": "Content Depth",
            "problem": f"Resume is very brief ({word_count} words).",
            "why_it_matters": "Short resumes may lack sufficient context and technical keywords to score competitively.",
            "how_to_improve": "Elaborate on your project architectures, technical challenges solved, and key responsibilities (aim for 400-700 words)."
        })

    return problems

def identify_resume_strengths(structured_data: dict, category_scores: dict, matched_target_skills: list = None) -> list:
    """
    Identifies evidence-backed strengths grounded strictly in the candidate's resume content.
    """
    strengths = []
    all_skills = structured_data.get("skills", {}).get("all", [])
    by_category = structured_data.get("skills", {}).get("by_category", {})
    experience = structured_data.get("experience", [])
    education = structured_data.get("education", [])
    projects = structured_data.get("projects", [])
    certifications = structured_data.get("certifications", [])

    # 1. Skills Strengths
    if matched_target_skills and len(matched_target_skills) >= 3:
        strengths.append(f"Strong Target Alignment: Matched key required skills ({', '.join(matched_target_skills[:4])})")
    elif len(all_skills) >= 8:
        strengths.append(f"High Skill Density: {len(all_skills)} verified technical skills identified across {len(by_category)} categories")
    elif len(all_skills) >= 4:
        strengths.append(f"Solid Technical Foundation: Recognized competencies in {', '.join(all_skills[:4])}")

    # 2. Experience & Metrics Strengths
    total_metrics = []
    for exp in experience:
        total_metrics.extend(exp.get("metrics_found", []))

    if len(total_metrics) >= 3:
        strengths.append(f"Quantifiable Business Impact: {len(total_metrics)} measurable outcomes/metrics detected across work history")
    elif len(total_metrics) >= 1:
        strengths.append("Results-Oriented: Contains data-driven achievement metrics in project/role descriptions")

    if len(experience) >= 2:
        strengths.append(f"Progressive Career History: Demonstrated tenure across multiple engineering roles")

    # 3. Education & Credentials Strengths
    if len(education) > 0:
        first_edu = education[0]
        deg = first_edu.get("degree", "Degree")
        inst = first_edu.get("institution", "University")
        strengths.append(f"Verified Academic Credentials: {deg} from {inst[:40]}")

    if len(certifications) > 0:
        certs_str = ", ".join([c.get("name", "Certified") for c in certifications[:2]])
        strengths.append(f"Industry Certified: Professional credentials detected ({certs_str})")

    # 4. Projects Strengths
    if len(projects) >= 2:
        strengths.append(f"Practical Application: {len(projects)} distinct technical projects demonstrating hands-on implementation")

    # 5. Structure & Layout
    if category_scores.get("structure", 0) >= 85:
        strengths.append("ATS-Friendly Structure: Clear, standardized section headers recognized by parsing engines")

    if not strengths:
        strengths.append("Foundational Technical Profile: Clear resume structure ready for targeted optimization")

    return strengths

def calculate_ats_evaluation(text: str = "", target_skills: list = None):
    """
    Complete ATS Evaluation Pipeline:
    Extracts structured resume data, computes 7 category scores + overall ATS score,
    diagnoses prioritized problems (HIGH, MEDIUM, LOW), and produces evidence-backed strengths.
    Returns: (overall_score, strengths, improvements, missing_target, matched_target, category_scores, structured_data, problems)
    """
    structured_data = extract_structured_resume(text)
    
    # Calculate deterministic ATS scores
    scores_res = calculate_ats_scores(structured_data, text, target_skills)
    overall_score = scores_res["overall_score"]
    category_scores = scores_res["category_scores"]
    matched_target = scores_res["matched_target_skills"]
    missing_target = scores_res["missing_target_skills"]

    # Detect concrete problems & strengths
    problems = detect_resume_problems(structured_data, category_scores, target_skills, missing_target)
    strengths = identify_resume_strengths(structured_data, category_scores, matched_target)

    # Compile actionable personalized recommendations
    improvements = []
    for p in problems:
        improvements.append(p["how_to_improve"])
        
    for missing_skill in missing_target[:3]:
        sug = SKILL_SUGGESTION_MAP.get(missing_skill, f"Gain practical exposure and portfolio projects utilizing {missing_skill}.")
        if sug not in improvements:
            improvements.append(sug)

    return overall_score, strengths, improvements, missing_target, matched_target, category_scores, structured_data, problems

def calculate_resume_score(skills: list = None, text: str = "", target_skills: list = None, certifications: list = None):
    """
    Standard evaluation pipeline for backwards compatibility (returns 6-tuple):
    Returns: (overall_score, strengths, improvements, missing_target, matched_target, category_scores)
    """
    overall_score, strengths, improvements, missing_target, matched_target, category_scores, _, _ = calculate_ats_evaluation(
        text=text,
        target_skills=target_skills
    )
    return overall_score, strengths, improvements, missing_target, matched_target, category_scores

def calculate_overall_score(resume_score: int, interview_score: int) -> int:
    """
    Calculates weighted overall talent score (60% Resume, 40% Interview).
    """
    return int((resume_score * 0.6) + (interview_score * 0.4))
