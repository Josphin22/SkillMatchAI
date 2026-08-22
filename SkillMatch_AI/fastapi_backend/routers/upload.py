from fastapi import APIRouter, UploadFile, File, Form
import shutil
import os
from database import conn, cursor
from services.resume_parser import extract_text
from services.skill_extractor import extract_skills

router = APIRouter()

@router.post("/upload_resume")
async def upload_resume(
    name: str = Form(...),
    email: str = Form(...),
    skills: str = Form(...),
    resume: UploadFile = File(...)
):
    os.makedirs("resumes", exist_ok=True)
    file_path = f"resumes/{resume.filename}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(resume.file, buffer)

    extracted_text = extract_text(file_path)
    extracted_skills = extract_skills(extracted_text)
    
    # Store skills as comma-separated
    combined_skills = list(set([s.strip() for s in skills.split(',')] + extracted_skills))
    skills_str = ", ".join(combined_skills)

    cursor.execute(
        "INSERT INTO candidates(name,email,skills,resume_path,match_score) VALUES (?,?,?,?,?)",
        (name,email,skills_str,file_path,0)
    )
    conn.commit()

    return {"message":"Resume uploaded successfully"}
