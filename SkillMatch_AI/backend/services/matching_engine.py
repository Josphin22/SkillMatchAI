"""
AI Matching & Candidate Ranking Engine for SkillMatch AI
Calculates deterministic, explainable match scores using:
1. Canonical Skill Coverage (50% weight)
2. TF-IDF & Cosine Semantic Similarity (30% weight)
3. Experience Alignment (20% weight)
Provides relevant resume evidence and job-specific gap closure recommendations.
"""

import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from services.skill_extractor import normalize_skill
from services.scoring_engine import SKILL_SUGGESTION_MAP

# Configurable Deterministic Scoring Weights (Sum = 1.00)
WEIGHT_SKILLS = 0.50
WEIGHT_SEMANTIC = 0.30
WEIGHT_EXPERIENCE = 0.20

def parse_skills_input(skills_input) -> list:
    """
    Parses and canonicalizes skills from either a string or a list.
    """
    if not skills_input:
        return []
    if isinstance(skills_input, str):
        raw_list = [s.strip() for s in skills_input.replace('\n', ',').split(',') if s.strip()]
    elif isinstance(skills_input, (list, set, tuple)):
        raw_list = [str(s).strip() for s in skills_input if str(s).strip()]
    else:
        raw_list = []

    normalized_list = []
    for s in raw_list:
        norm = normalize_skill(s)
        if norm and norm not in normalized_list:
            normalized_list.append(norm)
    return normalized_list

def calculate_semantic_similarity(candidate_text: str, job_text: str) -> float:
    """
    Calculates semantic similarity using Job Keyword Recall, TF-IDF cosine similarity,
    and Sørensen-Dice token overlap for robust domain and skill alignment.
    Returns percentage in range [0.0, 100.0].
    """
    clean_cand = (candidate_text or "").strip().lower()
    clean_job = (job_text or "").strip().lower()

    if not clean_cand or not clean_job:
        return 0.0

    try:
        # 1. TF-IDF Cosine Similarity
        vectorizer = TfidfVectorizer(
            stop_words='english',
            ngram_range=(1, 2),
            sublinear_tf=True
        )
        vectors = vectorizer.fit_transform([clean_cand, clean_job])
        tfidf_sim = float(cosine_similarity(vectors[0], vectors[1])[0][0])
        
        # 2. Content Token Overlap & Job Keyword Recall
        cand_tokens = set(re.findall(r'\b[a-zA-Z0-9_+#.]{2,}\b', clean_cand))
        job_tokens = set(re.findall(r'\b[a-zA-Z0-9_+#.]{2,}\b', clean_job))
        
        # Filter English stop words from tokens
        stop_words = {'the', 'and', 'with', 'for', 'using', 'from', 'this', 'that', 'years', 'experience', 'looking', 'developer', 'engineer', 'role'}
        cand_tokens = cand_tokens - stop_words
        job_tokens = job_tokens - stop_words

        if cand_tokens and job_tokens:
            intersection = cand_tokens.intersection(job_tokens)
            job_recall = len(intersection) / len(job_tokens)
            dice_sim = (2.0 * len(intersection)) / (len(cand_tokens) + len(job_tokens))
        else:
            job_recall = 0.0
            dice_sim = 0.0

        # Weighted semantic blend (Job recall heavily rewarded for matching relevant context)
        sim_blend = (0.50 * job_recall) + (0.30 * min(1.0, tfidf_sim * 2.0)) + (0.20 * min(1.0, dice_sim * 2.5))
        sim_blend = max(0.0, min(1.0, sim_blend))
        
        return round(float(sim_blend * 100.0), 1)
    except Exception as e:
        print(f"Semantic similarity calculation warning: {e}")
        return 0.0

def match_skills(candidate_skills: list, required_skills: list) -> tuple:
    """
    Compares normalized candidate skills vs job required skills.
    Returns: (matched_skills, missing_skills, additional_skills, skill_coverage_score)
    """
    cand_norm = parse_skills_input(candidate_skills)
    req_norm = parse_skills_input(required_skills)

    cand_set = set(cand_norm)
    req_set = set(req_norm)

    matched = [s for s in req_norm if s in cand_set]
    missing = [s for s in req_norm if s not in cand_set]
    additional = [s for s in cand_norm if s not in req_set]

    if not req_norm:
        skill_coverage_score = 100.0
    else:
        coverage_ratio = len(matched) / len(req_norm)
        skill_coverage_score = round(coverage_ratio * 100.0, 1)

    return matched, missing, additional, skill_coverage_score

def extract_years_from_text(text: str):
    """
    Extracts numerical years of experience from experience string.
    """
    if not text:
        return None
    match = re.search(r'\b(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)\b', str(text).lower())
    if match:
        try:
            return float(match.group(1))
        except ValueError:
            pass
    return None

def match_experience(candidate_experience_str: str, job_required_years: int) -> tuple:
    """
    Evaluates candidate experience against job requirements.
    Returns: (experience_score, status_explanation, extracted_years)
    """
    job_req = 0
    try:
        job_req = int(job_required_years) if job_required_years is not None else 0
    except (ValueError, TypeError):
        job_req = 0

    cand_years = extract_years_from_text(candidate_experience_str)

    if job_req == 0:
        if cand_years is not None:
            return 100.0, f"Entry level role. Candidate has {int(cand_years) if cand_years.is_integer() else cand_years} years of experience.", cand_years
        return 100.0, "Entry level position requirement met.", cand_years

    if cand_years is not None:
        if cand_years >= job_req:
            score = 100.0
            status = f"Meets required experience ({int(cand_years) if cand_years.is_integer() else cand_years} years vs {job_req} years required)"
        else:
            ratio = cand_years / job_req
            score = round(ratio * 100.0, 1)
            status = f"Below required experience ({int(cand_years) if cand_years.is_integer() else cand_years} years vs {job_req} years required)"
        return min(100.0, score), status, cand_years

    exp_lower = (candidate_experience_str or "").lower()
    if any(k in exp_lower for k in ["senior", "lead", "architect", "manager"]):
        return 85.0, "Senior professional tenure detected.", None
    elif any(k in exp_lower for k in ["experience", "developer", "engineer"]):
        return 75.0, "Professional experience detected (unspecified duration).", None
    elif "fresher" in exp_lower or "entry" in exp_lower:
        return 40.0, f"Entry level candidate for {job_req}-year experience role.", None
        
    return 60.0, "Experience could not be definitively calculated.", None

def find_relevant_resume_evidence(candidate_text: str, matched_skills: list, job_title: str) -> list:
    """
    Finds specific lines or bullet points in the resume that demonstrate evidence of matching requirements.
    """
    evidence = []
    if not candidate_text or not matched_skills:
        return evidence

    lines = [l.strip() for l in candidate_text.split('\n') if len(l.strip()) > 20]
    
    for line in lines:
        line_lower = line.lower()
        matched_in_line = [s for s in matched_skills if re.search(rf'\b{re.escape(s.lower())}\b', line_lower)]
        if matched_in_line:
            clean_evidence = line.lstrip('-•* \t')
            if clean_evidence not in evidence and len(clean_evidence) < 160:
                evidence.append(clean_evidence)
                if len(evidence) >= 4:
                    break
    return evidence

def calculate_candidate_job_match(candidate_data: dict, job_data: dict) -> dict:
    """
    Main matching pipeline:
    Computes Skill Coverage (50%), TF-IDF Similarity (30%), Experience Alignment (20%).
    Returns complete explainable match result.
    """
    cand_skills_raw = candidate_data.get('skills') or []
    cand_exp_raw = candidate_data.get('experience') or ""
    cand_text = candidate_data.get('text') or " ".join(cand_skills_raw) + " " + cand_exp_raw

    job_title = job_data.get('job_title') or "Software Engineer"
    job_skills_raw = job_data.get('required_skills') or []
    job_exp_req = job_data.get('experience_required') or 0
    job_desc = job_data.get('description') or ""
    job_full_text = f"{job_title} {job_desc} {' '.join(parse_skills_input(job_skills_raw))}"

    # 1. Skill Matching (50%)
    matched_skills, missing_skills, additional_skills, skill_score = match_skills(
        candidate_skills=cand_skills_raw,
        required_skills=job_skills_raw
    )

    # 2. Semantic TF-IDF & Cosine Similarity (30%)
    semantic_score = calculate_semantic_similarity(
        candidate_text=cand_text,
        job_text=job_full_text
    )

    # 3. Experience Matching (20%)
    exp_score, exp_status, cand_years = match_experience(
        candidate_experience_str=cand_exp_raw,
        job_required_years=job_exp_req
    )

    # 4. Final Weighted Match Score (0 - 100)
    final_score = int(round(
        (WEIGHT_SKILLS * skill_score) +
        (WEIGHT_SEMANTIC * semantic_score) +
        (WEIGHT_EXPERIENCE * exp_score)
    ))
    final_score = max(0, min(100, final_score))

    # 5. Extract Relevant Resume Evidence
    relevant_evidence = find_relevant_resume_evidence(cand_text, matched_skills, job_title)

    # 6. Formulate Job-Specific Recommendations
    recommendations = []
    for ms in missing_skills[:3]:
        sug = SKILL_SUGGESTION_MAP.get(ms, f"Gain practical experience with {ms} and incorporate truthful examples into your resume.")
        recommendations.append(sug)
        
    if exp_score < 70:
        recommendations.append(f"Highlight any relevant project experience or internships to demonstrate readiness for a {job_exp_req}-year experience role.")

    # 7. Formulate Human-Explainable Analysis Summary
    explanation_points = []
    req_count = len(parse_skills_input(job_skills_raw))
    if req_count > 0:
        explanation_points.append(
            f"Matched {len(matched_skills)} of {req_count} required skills ({skill_score}% skill coverage)."
        )
    else:
        explanation_points.append("Open skill profile requirement.")

    if missing_skills:
        explanation_points.append(
            f"Missing key requirements: {', '.join(missing_skills[:3])}."
        )

    if semantic_score >= 60:
        explanation_points.append(
            f"Strong semantic alignment with role description ({semantic_score}% similarity)."
        )
    elif semantic_score >= 30:
        explanation_points.append(
            f"Moderate contextual alignment with job profile ({semantic_score}% similarity)."
        )
    else:
        explanation_points.append(
            f"Limited overlap with specific domain descriptions ({semantic_score}% similarity)."
        )

    explanation_points.append(f"Experience: {exp_status}")

    if additional_skills:
        explanation_points.append(
            f"Additional relevant competencies: {', '.join(additional_skills[:4])}."
        )

    return {
        "match_score": final_score,
        "similarity_score": round(final_score / 100.0, 2),
        "score_breakdown": {
            "skill_coverage_score": skill_score,
            "semantic_similarity_score": semantic_score,
            "experience_score": exp_score,
            "weights": {
                "skills": WEIGHT_SKILLS,
                "semantic": WEIGHT_SEMANTIC,
                "experience": WEIGHT_EXPERIENCE
            }
        },
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "additional_skills": additional_skills,
        "experience_assessment": exp_status,
        "candidate_experience_years": cand_years,
        "relevant_evidence": relevant_evidence,
        "recommendations": recommendations,
        "explanation": " ".join(explanation_points),
        "explanation_points": explanation_points
    }
