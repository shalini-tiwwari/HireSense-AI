
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy import JSON
from datetime import datetime

from database import Base


# Candidate Table
class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=True)
    email = Column(String(150), nullable=True)
    phone = Column(String(20), nullable=True)

    resume_filename = Column(String(255))
    resume_id = Column(String(100), unique=True, nullable=True)

    extracted_text = Column(Text, nullable=True)
    skills = Column(JSON, default=list)

    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(30), default="Pending")


# Job Table
class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(150), nullable=False)
    company = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)
    required_skills = Column(JSON, default=list)

    experience = Column(String(100), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
