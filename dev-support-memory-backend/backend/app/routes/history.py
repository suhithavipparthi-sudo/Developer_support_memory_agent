from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import ChatMessage, TroubleshootSession, get_db
from app.errors import AppError
from app.schemas.response import CodeExample, HistoryDetail, HistoryItem
from app.services.session_service import occurrence_counts, to_history_item
from app.utils.helpers import iso, solution_text

router = APIRouter(tags=["history"])


@router.get("/history", response_model=list[HistoryItem])
def history(
    language: Optional[str] = Query(default=None, max_length=50),
    status: Optional[str] = Query(default=None, description="resolved | unresolved | pending"),
    order: str = Query(default="recent", description="recent (default) | oldest"),
    developer_id: Optional[str] = Query(default=None, max_length=100),
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    stmt = select(TroubleshootSession)
    if language and language.lower() != "all":
        stmt = stmt.where(TroubleshootSession.language == language)
    if status and status.lower() != "all":
        if status.lower() not in {"resolved", "unresolved", "pending"}:
            raise AppError("status must be resolved, unresolved or pending", 422, "validation_error")
        stmt = stmt.where(TroubleshootSession.status == status.lower())
    if developer_id:
        stmt = stmt.where(TroubleshootSession.developer_id == developer_id)
    asc = order.lower() in {"oldest", "asc"}
    stmt = stmt.order_by(TroubleshootSession.created_at.asc() if asc else TroubleshootSession.created_at.desc())
    rows = db.scalars(stmt.limit(limit).offset(offset)).all()
    counts = occurrence_counts(db)
    return [to_history_item(r, counts.get(r.fingerprint, 1)) for r in rows]


@router.get("/history/{session_id}", response_model=HistoryDetail)
def history_detail(session_id: str, db: Session = Depends(get_db)):
    row = db.get(TroubleshootSession, session_id)
    if row is None:
        raise AppError("Troubleshooting session not found", 404, "session_not_found")
    base = to_history_item(row, occurrence_counts(db).get(row.fingerprint, 1))
    chat = db.scalars(select(ChatMessage).where(ChatMessage.session_id == row.id).order_by(ChatMessage.id)).all()
    return HistoryDetail(
        **base.model_dump(),
        summary=row.summary, explanation=row.explanation, steps=row.steps,
        code=CodeExample(**row.code) if row.code else None, message=row.message, log=row.log,
        feedback_comment=row.feedback_comment, memory_status=row.memory_status,
        memory_retained=row.memory_retained, outcome_retained=row.outcome_retained,
        chat=[{"role": m.role, "content": m.content, "recalled": m.recalled, "time": iso(m.created_at)} for m in chat],
    )
