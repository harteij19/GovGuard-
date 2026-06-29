from pydantic import BaseModel, ConfigDict


class SettingsResponse(BaseModel):
    demo_mode: bool
    model_name: str
    risk_threshold: int
    auto_approve: bool
    theme: str

    model_config = ConfigDict(protected_namespaces=())


class SettingsUpdate(BaseModel):
    demo_mode: bool | None = None
    model_name: str | None = None
    risk_threshold: int | None = None
    auto_approve: bool | None = None
    theme: str | None = None

    model_config = ConfigDict(protected_namespaces=())
