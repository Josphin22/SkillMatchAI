"""
Similarity Engine Service for SkillMatch AI
Exposes semantic text similarity using TF-IDF & Cosine Similarity.
"""

from services.matching_engine import calculate_semantic_similarity

def calculate_similarity(candidate_text: str, job_text: str) -> float:
    """
    Calculates normalized cosine similarity (0.0 to 1.0) between candidate text and job text.
    """
    if not candidate_text or not job_text:
        return 0.0
    score_percentage = calculate_semantic_similarity(candidate_text, job_text)
    return round(score_percentage / 100.0, 2)
