from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.models.job import Job
from app.schemas.job import JobCreate
from app.utils.auth import get_current_user

router = APIRouter()

@router.post("/jobs")
def create_job(
    job: JobCreate,
    authorization: str = Header(),
    db: Session = Depends(get_db)
):
    current_user = get_current_user(authorization, db)

    if current_user is None:
        return {
            "message": "Unauthorized"
        }

    new_job = Job(
        title=job.title,
        description=job.description,
        created_by=current_user.id
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return {
        "message": "Job created successfully",
        "job_id": new_job.id
    }

@router.get("/jobs")
def get_my_jobs(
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

    jobs = db.query(Job).filter(
        Job.created_by == current_user.id
    ).all()

    result = []

    for job in jobs:
        result.append({
            "id": job.id,
            "title": job.title,
            "description": job.description
        })

    return {
        "jobs": result
    }

@router.get("/jobs/{job_id}")
def get_job(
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

    return {
        "id": job.id,
        "title": job.title,
        "description": job.description
    }