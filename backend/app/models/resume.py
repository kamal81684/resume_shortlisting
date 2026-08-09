from sqlalchemy import Column, Integer, Text, String, ForeignKey

from app.config.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)

    job_id = Column(
        Integer,
        ForeignKey("jobs.id"),
        nullable=False
    )

    candidate_name = Column(
        String(200),
        nullable=False
    )

    file_path = Column(
        String(500),
        nullable=False
    )

    resume_text = Column(
        Text,
        nullable=False
    )

    score = Column(Integer)

    feedback = Column(Text)