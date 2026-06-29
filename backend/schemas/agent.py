from datetime import datetime

from pydantic import BaseModel, ConfigDict


class OnboardRequest(BaseModel):
    employee_name: str
    employee_role: str
    additional_requests: str | None = None

    model_config = ConfigDict(from_attributes=True)


class ActionResponse(BaseModel):
    id: str
    tool_name: str
    description: str
    status: str
    risk_score: int
    result: dict | None = None
    order_index: int
    started_at: datetime | None = None
    completed_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class PlanResponse(BaseModel):
    id: str
    actions_hash: str
    signature: str
    status: str
    raw_plan: list
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SessionResponse(BaseModel):
    id: str
    employee_name: str
    employee_role: str
    status: str
    plan: PlanResponse | None = None
    actions: list[ActionResponse] = []
    created_at: datetime
    updated_at: datetime
    current_step: int = 0

    model_config = ConfigDict(from_attributes=True)


class SessionListItem(BaseModel):
    id: str
    employee_name: str
    employee_role: str
    status: str
    created_at: datetime
    action_count: int = 0
    held_count: int = 0

    model_config = ConfigDict(from_attributes=True)
