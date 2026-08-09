import json
import os
import shutil
import uuid

from fastapi import APIRouter, UploadFile, File, Form, Depends, Header
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.models.resume import Resume
from app.models.job import Job
from app.utils.auth import get_current_user
from app.utils.pdf import extract_text
from app.utils.ai import evaluate_resume

router = APIRouter()


@router.post("/jobs/{job_id}/upload")
def upload_resume(
    job_id: int,
    candidate_name: str = Form(...),
    resume: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    # Check that the job exists
    job = db.query(Job).filter(Job.id == job_id).first()

    if not job:
        return {
            "message": "Job not found"
        }

    # Create uploads folder
    os.makedirs("uploads", exist_ok=True)

    if(resume.content_type != "application/pdf"):
        return {
            "message": "Only PDF files are allowed"
        }
    

    # Save PDF
    # file_path = f"uploads/{resume.filename}"
    file_id = str(uuid.uuid4())
    file_path = f"uploads/{file_id}_{resume.filename}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(resume.file, buffer)

    # Extract text
    resume_text = extract_text(file_path)

    # Create database record
    new_resume = Resume(
        job_id=job_id,
        candidate_name=candidate_name,
        file_path=file_path,
        resume_text=resume_text
    )

    db.add(new_resume)
    db.commit()
    db.refresh(new_resume)

    return {
        "message": "Resume uploaded successfully",
        "resume_id": new_resume.id
    }

@router.get("/test-evaluation")
def test_evaluation():

    job_description = """
    We are looking for a Backend Developer.

    Required skills:
    Python
    FastAPI
    PostgreSQL
    Docker
    REST APIs
    """

    resume_text = """
    John Doe

    Skills:
    Python
    Django
    PostgreSQL
    Docker

    Projects:
    Built a REST API using Django and PostgreSQL.
    """

    result = evaluate_resume(
        resume_text,
        job_description
    )

    return result

@router.post("/resumes/{resume_id}/evaluate")
def evaluate_resume_api(
    resume_id: int,
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(
        Resume.id == resume_id
    ).first()

    if not resume:
        return {
            "message": "Resume not found"
        }

    job = db.query(Job).filter(
        Job.id == resume.job_id
    ).first()

    if not job:
        return {
            "message": "Job not found"
        }

    result = evaluate_resume(
        resume.resume_text,
        job.description
    )

    breakdown = result["breakdown"]

    final_score = (
        breakdown["skill_match"] * 0.40
        + breakdown["experience"] * 0.25
        + breakdown["projects"] * 0.20
        + breakdown["achievements"] * 0.15
    )

    final_score = round(final_score)

    resume.score = final_score

    resume.feedback = json.dumps(result)

    db.commit()
    db.refresh(resume)

    return {
        "message": "Resume evaluated successfully",
        "resume_id": resume.id,
        "score": resume.score,
        "feedback": result
    }

@router.get("/jobs/{job_id}/resumes")
def get_job_resumes(
    job_id: int,
    authorization: str = Header(),
    db: Session = Depends(get_db)
):
    current_user = get_current_user(
        authorization,
        db
    )

    if current_user is None:
        return {
            "message": "Unauthorized"
        }

    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    if not job:
        return {
            "message": "Job not found"
        }

    if job.created_by != current_user.id:
        return {
            "message": "You don't have access to this job"
        }

    resumes = db.query(Resume).filter(
        Resume.job_id == job_id
    ).all()

    result = []

    for resume in resumes:
        result.append({
            "id": resume.id,
            "candidate_name": resume.candidate_name,
            "score": resume.score
        })

    return {
        "job_id": job_id,
        "job_title": job.title,
        "resumes": result
    }

@router.get("/resumes/{resume_id}")
def get_resume(
    resume_id: int,
    authorization: str = Header(),
    db: Session = Depends(get_db)
):
    current_user = get_current_user(
        authorization,
        db
    )

    if current_user is None:
        return {
            "message": "Unauthorized"
        }

    resume = db.query(Resume).filter(
        Resume.id == resume_id
    ).first()

    if not resume:
        return {
            "message": "Resume not found"
        }

    job = db.query(Job).filter(
        Job.id == resume.job_id
    ).first()

    if not job:
        return {
            "message": "Job not found"
        }

    if job.created_by != current_user.id:
        return {
            "message": "You don't have access to this resume"
        }

    feedback = None

    if resume.feedback:
        feedback = json.loads(resume.feedback)

    return {
        "id": resume.id,
        "job_id": resume.job_id,
        "candidate_name": resume.candidate_name,
        "file_path": resume.file_path,
        "resume_text": resume.resume_text,
        "score": resume.score,
        "feedback": feedback
    }