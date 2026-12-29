


from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session

from resume import router as resume_router
from matcher import calculate_match
from semantic_matcher import calculate_semantic_similarity
from database import SessionLocal
from models import Job as JobModel


# Initialize FastAPI
app = FastAPI()

# Include resume APIs
app.include_router(resume_router)


# Enable frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Database connection
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to HireSense Ai"
    }


# Backend test API
@app.get("/test")
def test():
    return {
        "status": "Backend is working!"
    }


# Job request structure
class Job(BaseModel):
    title: str
    company: str
    description: str
    required_skills: List[str]
    experience: str


# Candidate matching request structure
class MatchRequest(BaseModel):
    candidate_skills: List[str]
    resume_text: str = ""


# Create and save a job in PostgreSQL
@app.post("/jobs")
def create_job(
    job: Job,
    db: Session = Depends(get_db)
):

    job_data = JobModel(
        title=job.title,
        company=job.company,
        description=job.description,
        required_skills=job.required_skills,
        experience=job.experience
    )

    db.add(job_data)
    db.commit()
    db.refresh(job_data)

    return {
        "message": "Job created successfully",
        "job": {
            "id": job_data.id,
            "title": job_data.title,
            "company": job_data.company,
            "description": job_data.description,
            "required_skills": job_data.required_skills,
            "experience": job_data.experience
        }
    }


# Get all jobs from PostgreSQL
@app.get("/jobs")
def get_jobs(
    db: Session = Depends(get_db)
):

    jobs = db.query(JobModel).all()

    return [
        {
            "id": job.id,
            "title": job.title,
            "company": job.company,
            "description": job.description,
            "required_skills": job.required_skills,
            "experience": job.experience
        }
        for job in jobs
    ]


# Update existing job
@app.put("/jobs/{job_id}")
def update_job(
    job_id: int,
    job: Job,
    db: Session = Depends(get_db)
):

    job_data = db.query(JobModel).filter(
        JobModel.id == job_id
    ).first()

    if job_data is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    job_data.title = job.title
    job_data.company = job.company
    job_data.description = job.description
    job_data.required_skills = job.required_skills
    job_data.experience = job.experience

    db.commit()
    db.refresh(job_data)

    return {
        "message": "Job updated successfully",
        "job": {
            "id": job_data.id,
            "title": job_data.title,
            "company": job_data.company,
            "description": job_data.description,
            "required_skills": job_data.required_skills,
            "experience": job_data.experience
        }
    }

# Delete existing job
@app.delete("/jobs/{job_id}")
def delete_job(
    job_id: int,
    db: Session = Depends(get_db)
):

    job_data = db.query(JobModel).filter(
        JobModel.id == job_id
    ).first()

    if job_data is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    db.delete(job_data)
    db.commit()

    return {
        "message": "Job deleted successfully"
    }


# AI-powered candidate matching
@app.post("/match/{job_id}")
def match_candidate(
    job_id: int,
    request: MatchRequest,
    db: Session = Depends(get_db)
):

    # Find job in PostgreSQL
    job = db.query(JobModel).filter(
        JobModel.id == job_id
    ).first()

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    # 1. Keyword skill matching
    result = calculate_match(
        job.required_skills,
        request.candidate_skills
    )

    # 2. Prepare job description for AI
    job_text = (
        (job.description or "") + " " +
        " ".join(job.required_skills or []) + " " +
        (job.experience or "")
    )

    # 3. Prepare resume text
    resume_text = request.resume_text

    if not resume_text:
        resume_text = " ".join(
            request.candidate_skills
        )

    # 4. Semantic AI matching
    semantic_score = calculate_semantic_similarity(
        job_text,
        resume_text
    )

    # 5. Calculate combined score
    keyword_score = result["match_score"]

    final_score = (
        keyword_score * 0.70 +
        semantic_score * 0.30
    )

    # 6. Return complete result
    return {
        "job_id": job_id,
        "job_title": job.title,

        "keyword_match_score": keyword_score,

        "semantic_match_score": semantic_score,

        "match_score": round(final_score, 2),

        "matched_skills": result["matched_skills"],

        "missing_skills": result["missing_skills"]
    }
