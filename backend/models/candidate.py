from __future__ import annotations

from datetime import datetime
from uuid import uuid4
from typing import Any

from sqlalchemy import JSON, String, Integer
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base


class Candidate(Base):
    __tablename__ = "candidates"

    id: Mapped[str] = mapped_column(
        String(64), primary_key=True, default=lambda: uuid4().hex
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False)
    
    # Explainable AI fields
    skill_match_percent: Mapped[int | None] = mapped_column(Integer, nullable=True)
    experience_summary: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    key_strengths: Mapped[Any | None] = mapped_column(JSON, nullable=True)
    missing_skills: Mapped[Any | None] = mapped_column(JSON, nullable=True)
    why_shortlisted: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    risks: Mapped[Any | None] = mapped_column(JSON, nullable=True)
    overall_recommendation: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    additional_requests: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
