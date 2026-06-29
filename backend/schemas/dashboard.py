from datetime import datetime

from pydantic import BaseModel


class MetricsResponse(BaseModel):
    running_agents: int
    pending_approvals: int
    completed_actions: int
    held_actions: int
    total_sessions: int
    approved_actions: int
    rejected_actions: int
    avg_risk_score: float


class ActivityItem(BaseModel):
    id: str
    event_type: str
    description: str
    timestamp: datetime
    status: str
    session_id: str | None = None


class ActivityResponse(BaseModel):
    items: list[ActivityItem]
