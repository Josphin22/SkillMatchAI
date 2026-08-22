from fastapi import APIRouter
from database import cursor

router = APIRouter()

@router.get("/rank_candidates")
def rank_candidates():
    cursor.execute("SELECT * FROM candidates ORDER BY match_score DESC")
    data = cursor.fetchall()
    
    # Optional: format into dict if you want cleaner JSON
    ranked = []
    for row in data:
        ranked.append({
            "id": row[0],
            "name": row[1],
            "email": row[2],
            "skills": row[3],
            "resume_path": row[4],
            "match_score": row[5]
        })
        
    return {"ranked_candidates": ranked}
