

from matcher import calculate_match
from candidate_extractor import extract_candidate_info
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pathlib import Path
from uuid import uuid4
import fitz
import re

from database import SessionLocal
from models import Candidate

router = APIRouter()

# Folder to store uploaded resumes
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


# Resume matching request model
class MatchRequest(BaseModel):
    required_skills: list[str]
    candidate_skills: list[str]


# Upload resume, extract details and save candidate in PostgreSQL
@router.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    content = await file.read()

    if not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    try:
        pdf = fitz.open(stream=content, filetype="pdf")

        extracted_text = ""

        for page in pdf:
            extracted_text += page.get_text()

        pdf.close()

        candidate_info = extract_candidate_info(extracted_text)

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Could not read this PDF"
        )

    # Generate unique resume ID
    resume_id = str(uuid4())

    # Make a safe original filename
    original_filename = re.sub(
        r"[^A-Za-z0-9._ -]",
        "_",
        Path(file.filename).name
    )

    # Save original PDF
    file_path = UPLOAD_DIR / f"{resume_id}.pdf"
    file_path.write_bytes(content)

    # Extract candidate fields
    candidate_name = candidate_info.get("name")
    candidate_email = candidate_info.get("email")
    candidate_phone = candidate_info.get("phone")
    candidate_skills = candidate_info.get("skills", [])

    # Open database session
    db: Session = SessionLocal()

    try:
        new_candidate = Candidate(
            name=candidate_name,
            email=candidate_email,
            phone=candidate_phone,
            resume_filename=original_filename,
            resume_id=resume_id,
            extracted_text=extracted_text,
            skills=candidate_skills
        )

        db.add(new_candidate)
        db.commit()
        db.refresh(new_candidate)

        return {
            "message": "Resume uploaded and candidate saved successfully",
            "candidate_id": new_candidate.id,
            "resume_id": new_candidate.resume_id,
            "filename": new_candidate.resume_filename,
            "extracted_text": new_candidate.extracted_text,
            "candidate_info": candidate_info
        }

    except Exception:
        db.rollback()
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Could not save candidate in database"
        )

    finally:
        db.close()


# Get all candidates from PostgreSQL
@router.get("/candidates")
def get_candidates():

    db: Session = SessionLocal()

    try:
        candidates = db.query(Candidate).order_by(
            Candidate.id.desc()
        ).all()

        return [
            {
                "id": candidate.id,
                "name": candidate.name,
                "email": candidate.email,
                "phone": candidate.phone,
                "resume_filename": candidate.resume_filename,
                "resume_id": candidate.resume_id,
                "skills": candidate.skills,
                "extracted_text": candidate.extracted_text,
                "status": candidate.status
            }
            for candidate in candidates
        ]

    finally:
        db.close()


# View resume in browser
@router.get("/view-resume/{resume_id}")
def view_resume(resume_id: str):

    file_path = UPLOAD_DIR / f"{resume_id}.pdf"

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Resume not found"
        )

    db: Session = SessionLocal()

    try:
        candidate = db.query(Candidate).filter(
            Candidate.resume_id == resume_id
        ).first()

        if candidate is None:
            raise HTTPException(
                status_code=404,
                detail="Candidate not found"
            )

        return FileResponse(
            path=file_path,
            media_type="application/pdf",
            headers={
                "Content-Disposition":
                f'inline; filename="{candidate.resume_filename}"'
            }
        )

    finally:
        db.close()


# Download resume
@router.get("/download-resume/{resume_id}")
def download_resume(resume_id: str):

    file_path = UPLOAD_DIR / f"{resume_id}.pdf"

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Resume not found"
        )

    db: Session = SessionLocal()

    try:
        candidate = db.query(Candidate).filter(
            Candidate.resume_id == resume_id
        ).first()

        if candidate is None:
            raise HTTPException(
                status_code=404,
                detail="Candidate not found"
            )

        return FileResponse(
            path=file_path,
            media_type="application/pdf",
            filename=candidate.resume_filename
        )

    finally:
        db.close()


# Match candidate skills with job requirements
@router.post("/match-resume")
def match_resume(data: MatchRequest):

    result = calculate_match(
        data.required_skills,
        data.candidate_skills
    )

    return result

@router.put("/candidates/{candidate_id}/status")
def update_candidate_status(
    candidate_id: int,
    status: str
):
    allowed_statuses = ["Pending", "Shortlisted", "Rejected"]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid candidate status"
        )

    db = SessionLocal()

    try:
        candidate = db.query(Candidate).filter(
            Candidate.id == candidate_id
        ).first()

        if candidate is None:
            raise HTTPException(
                status_code=404,
                detail="Candidate not found"
            )

        candidate.status = status

        db.commit()
        db.refresh(candidate)

        return {
            "message": "Candidate status updated successfully",
            "candidate_id": candidate.id,
            "status": candidate.status
        }

    finally:
        db.close()
