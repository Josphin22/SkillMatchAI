from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def calculate_match(resume_text, job_description):
    cv = CountVectorizer()
    try:
        vectors = cv.fit_transform([resume_text, job_description]).toarray()
        score = cosine_similarity([vectors[0]], [vectors[1]])[0][0]
        return round(score * 100, 2)
    except ValueError:
        return 0.0

def skill_gap(candidate_skills, job_skills):
    candidate = set(candidate_skills)
    job = set(job_skills)
    
    missing = list(job - candidate)
    
    return missing
