from __future__ import annotations

from typing import Any, Optional

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    """Responses are serialised in camelCase to match the React UI shapes."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class CodeExample(CamelModel):
    language: str = ""
    caption: str = ""
    snippet: str


class SimilarError(CamelModel):
    id: str
    title: str
    date: Optional[str] = None
    similarity: Optional[float] = None  # Hindsight recall gives no score; never invented
    status: str  # resolved | unresolved | pending | unknown
    source: str  # "session" (matched to a stored session) | "memory" (Hindsight memory only)
    text: Optional[str] = None


class PreviousSolution(CamelModel):
    id: str
    title: str
    solution: str
    date: Optional[str] = None


class TroubleshootResponse(CamelModel):
    id: str
    summary: str
    root_cause: str
    explanation: str
    steps: list[str]
    code: Optional[CodeExample] = None
    confirmed_facts: list[str] = []
    confidence: str = "low"
    needs_more_info: bool = False
    follow_up_questions: list[str] = []
    similar_errors: list[SimilarError] = []
    previous_solutions: list[PreviousSolution] = []
    used_memory: bool = False
    memory_status: str  # used | found_unused | none_found | unavailable
    memory_message: Optional[str] = None
    memory_retained: bool = False


class SimilarErrorsResponse(CamelModel):
    similar_errors: list[SimilarError]
    previous_solutions: list[PreviousSolution]
    memory_status: str
    memory_message: Optional[str] = None


class HistoryItem(CamelModel):
    id: str
    title: str
    language: str
    framework: str = ""
    date: Optional[str] = None
    status: str
    category: str
    occurrences: int = 1
    root_cause: str = ""
    solution: str = ""


class HistoryDetail(HistoryItem):
    summary: str = ""
    explanation: str = ""
    steps: list[str] = []
    code: Optional[CodeExample] = None
    message: str = ""
    log: str = ""
    feedback_comment: Optional[str] = None
    memory_status: str = "none_found"
    memory_retained: bool = False
    outcome_retained: bool = False
    chat: list[dict[str, Any]] = []


class FeedbackResponse(CamelModel):
    ok: bool
    session_id: str
    status: str
    memory_retained: bool
    memory_message: Optional[str] = None


class RecalledRef(CamelModel):
    id: str
    title: str
    date: Optional[str] = None


class ChatResponse(CamelModel):
    content: str
    recalled: list[RecalledRef] = []
    used_memory: bool = False
    memory_status: str = "none_found"
    memory_message: Optional[str] = None


class KnowledgeEntry(CamelModel):
    id: str
    title: str
    category: str
    language: str
    root_cause: str
    solution: str
    times_used: int = 1
