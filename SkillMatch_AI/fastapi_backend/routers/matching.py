from fastapi import APIRouter, Form
from database import cursor, conn
from services.matcher import calculate_match, skill_gap
from services.resume_parser import extract_text

router = APIRouter()

@router.post("/match")
async def match_candidate(
    candidate_id: int = Form(...),
    job_description: str = Form(...)
):
    cursor.execute("SELECT resume_path FROM candidates WHERE id=?", (candidate_id,))
    row = cursor.fetchone()
    if not row:
        return {"error": "Candidate not found"}
        
    resume_path = row[0]
    resume_text = extract_text(resume_path)
    
    score = calculate_match(resume_text, job_description)
    
    cursor.execute("UPDATE candidates SET match_score=? WHERE id=?", (score, candidate_id))
    conn.commit()
    
    return {"candidate_id": candidate_id, "match_score": score}

@router.post("/skill_gap")
async def get_skill_gap(
    candidate_skills: str = Form(...),
    job_skills: str = Form(...)
):
    candidate_list = [s.strip() for s in candidate_skills.split(",")]
    job_list = [s.strip() for s in job_skills.split(",")]
    
    missing = skill_gap(candidate_list, job_list)
    return {"missing_skills": missing}
