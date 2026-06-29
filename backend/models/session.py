from __future__ import annotations

from datetime import datetime
from uuid import uuid4

from sqlalchemy import ForeignKey, String, Integer
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base


class Session(Base):
    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(
        String(64), primary_key=True, default=lambda: uuid4().hex
    )
    employee_name: Mapped[str] = mapped_column(String(255), nullable=False)
    employee_role: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="planning", nullable=False)
    plan_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("plans.id"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        default=datetime.utcnow, onupdate=datetime.utcnow
    )
    additional_requests: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    candidate_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    current_step: Mapped[int] = mapped_column(Integer, default=0)
