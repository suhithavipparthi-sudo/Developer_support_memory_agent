from __future__ import annotations

from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import MemoryEvent, TroubleshootSession
from app.schemas.response import HistoryItem, PreviousSolution, SimilarError
from app.services.hindsight_service import MemoryItem
from app.utils.helpers import SESSION_ID_RE, iso, solution_text, truncate


def log_event(db: Session, type_: str, text: str, developer_id: str = "", session_id: Optional[str] = None) -> None:
    db.add(MemoryEvent(type=type_, text=text, developer_id=developer_id, session_id=session_id))


def occurrence_counts(db: Session) -> dict[str, int]:
    rows = db.execute(
        select(TroubleshootSession.fingerprint, func.count()).group_by(TroubleshootSession.fingerprint)
    ).all()
    return {fp: n for fp, n in rows}


def to_history_item(row: TroubleshootSession, occurrences: int = 1) -> HistoryItem:
    return HistoryItem(
        id=row.id, title=row.title, language=row.language, framework=row.framework or "",
        date=iso(row.created_at), status=row.status, category=row.category, occurrences=occurrences,
        root_cause=row.root_cause or "",
        solution=solution_text(row.steps) if row.status == "resolved" else "",
    )


def map_memories(
    db: Session, memories: list[MemoryItem], exclude_session_id: Optional[str] = None
) -> tuple[list[SimilarError], list[PreviousSolution]]:
    """Turn recalled Hindsight memories into UI items.

    If a recalled fact still contains one of our session ids it is linked to the stored session (title,
    date, real resolution status). Otherwise it is shown as a memory-only item with status 'unknown'.
    No similarity score is produced because Hindsight does not return one.
    """
    similar: list[SimilarError] = []
    previous: list[PreviousSolution] = []
    seen: set[str] = set()
    for m in memories:
        row = None
        for sid in SESSION_ID_RE.findall(m.text):
            row = db.get(TroubleshootSession, sid)
            if row:
                break
        if row is not None:
            if row.id in seen or row.id == exclude_session_id:
                continue
            seen.add(row.id)
            similar.append(SimilarError(
                id=row.id, title=row.title, date=iso(row.created_at), status=row.status, source="session", text=m.text
            ))
            if row.status == "resolved":
                previous.append(PreviousSolution(
                    id=row.id, title=row.title, solution=solution_text(row.steps), date=iso(row.feedback_at or row.created_at)
                ))
        else:
            key = m.id or m.text[:60]
            if key in seen:
                continue
            seen.add(key)
            similar.append(SimilarError(
                id=str(key), title=truncate(m.text.replace("\n", " "), 140), date=m.date, status="unknown",
                source="memory", text=m.text,
            ))
    return similar[:6], previous[:4]
