from __future__ import annotations

from typing import Optional

from pydantic import AliasChoices, BaseModel, ConfigDict, Field, field_validator

_WORKED = {"worked", "resolved", "success", "successful", "yes"}
_FAILED = {"didnt_work", "didn't_work", "did_not_work", "not_resolved", "unresolved", "failed", "failure", "no"}


class FeedbackRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, str_strip_whitespace=True)

    session_id: str = Field(min_length=1, max_length=32, validation_alias=AliasChoices("session_id", "sessionId", "analysisId"))
    developer_id: Optional[str] = Field(default=None, max_length=100, validation_alias=AliasChoices("developer_id", "developerId"))
    status: str = Field(validation_alias=AliasChoices("status", "outcome"))
    comment: Optional[str] = Field(default=None, max_length=1000)

    @field_validator("status")
    @classmethod
    def _normalise(cls, v: str) -> str:
        key = v.strip().lower().replace(" ", "_").replace("-", "_")
        if key in _WORKED:
            return "resolved"
        if key in _FAILED:
            return "unresolved"
        raise ValueError("status must be 'worked' or 'didnt_work' (aliases: resolved, not_resolved)")
