from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime

class CandidateBase(BaseModel):
    name: str
    role: str
    email: Optional[str] = None
    status: str = "pending"
    skill_match_percent: Optional[int] = None
    experience_summary: Optional[str] = None
    key_strengths: Optional[List[str]] = None
    missing_skills: Optional[List[str]] = None
    why_shortlisted: Optional[str] = None
    risks: Optional[List[str]] = None
    overall_recommendation: Optional[str] = None
    additional_requests: Optional[str] = None

class CandidateCreate(CandidateBase):
    pass

class CandidateResponse(CandidateBase):
    id: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
