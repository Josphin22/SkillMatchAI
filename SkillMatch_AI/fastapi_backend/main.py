from fastapi import FastAPI
from routers import upload, matching, ranking

app = FastAPI(title="SkillMatch AI")

app.include_router(upload.router)
app.include_router(matching.router)
app.include_router(ranking.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to SkillMatch AI FastAPI Backend"}
