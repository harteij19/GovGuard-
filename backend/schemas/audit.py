from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AuditLogResponse(BaseModel):
    id: str
    session_id: str | None = None
    action_id: str | None = None
    event_type: str
    actor: str
    details: dict
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


class AuditLogFilter(BaseModel):
    event_type: str | None = None
    session_id: str | None = None
    search: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None
