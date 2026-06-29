from datetime import datetime

from pydantic import BaseModel, ConfigDict

from .agent import ActionResponse


class ApprovalResponse(BaseModel):
    id: str
    action_id: str
    session_id: str
    reason: str
    risk_score: int
    required_approver: str
    status: str
    approver: str | None = None
    approved_at: datetime | None = None
    receipt_hash: str | None = None
    created_at: datetime
    action: ActionResponse | None = None
    employee_name: str | None = None

    model_config = ConfigDict(from_attributes=True)


class ApproveRequest(BaseModel):
    approver: str


class RejectRequest(BaseModel):
    reason: str


class ReceiptResponse(BaseModel):
    id: str
    approval_id: str
    action_hash: str
    approver: str
    signature: str
    timestamp: datetime
    verification_status: str

    model_config = ConfigDict(from_attributes=True)
