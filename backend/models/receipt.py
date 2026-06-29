from __future__ import annotations

from datetime import datetime

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base


class Receipt(Base):
    __tablename__ = "receipts"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    approval_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("approvals.id"), nullable=False
    )
    action_hash: Mapped[str] = mapped_column(String(256), nullable=False)
    approver: Mapped[str] = mapped_column(String(255), nullable=False)
    signature: Mapped[str] = mapped_column(String(512), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(nullable=False)
    verification_status: Mapped[str] = mapped_column(
        String(50), default="valid", nullable=False
    )
