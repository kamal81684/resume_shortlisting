from fastapi import FastAPI

from app.config.database import Base, engine
from app.models import *
from app.routes.auth import router as auth_router
from app.routes.job import router as job_router
from app.routes.resume import router as resume_router
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(job_router)
app.include_router(resume_router)


@app.get("/")
def home():
    return {
        "message": "AI Resume Shortlisting API is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }