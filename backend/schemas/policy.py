from pydantic import BaseModel


class PolicyAction(BaseModel):
    name: str
    display_name: str
    risk_score: int
    category: str


class PolicyResponse(BaseModel):
    allowed_actions: list[PolicyAction]
    restricted_actions: list[PolicyAction]
    risk_threshold: int
    require_approval_above: int
    auto_approve_below: int
