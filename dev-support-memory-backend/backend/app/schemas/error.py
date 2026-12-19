from __future__ import annotations

from typing import Optional

from pydantic import AliasChoices, BaseModel, ConfigDict, Field, field_validator

from app.config import get_settings

_S = get_settings()


class _Req(BaseModel):
    model_config = ConfigDict(populate_by_name=True, str_strip_whitespace=True)


class TroubleshootRequest(_Req):
    language: str = Field(min_length=1, max_length=50)
    framework: str = Field(default="", max_length=100)
    message: str = Field(min_length=1, max_length=_S.max_message_chars)
    log: str = Field(default="", max_length=_S.max_log_chars)
    developer_id: str = Field(
        default="default-developer", min_length=1, max_length=100,
        validation_alias=AliasChoices("developer_id", "developerId"),
    )

    @field_validator("framework", "log", mode="before")
    @classmethod
    def _none_to_empty(cls, v):
        return "" if v is None else v


class ChatRequest(_Req):
    session_id: str = Field(min_length=1, max_length=32, validation_alias=AliasChoices("session_id", "sessionId", "analysisId"))
    developer_id: Optional[str] = Field(default=None, max_length=100, validation_alias=AliasChoices("developer_id", "developerId"))
    message: str = Field(min_length=1, max_length=_S.max_message_chars)
    # The frontend sends `history`; the backend keeps its own copy per session, so this is ignored.
    history: Optional[list] = Field(default=None, exclude=True)
