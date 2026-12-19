from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import ChatMessage, TroubleshootSession, get_db
from app.deps import get_ai, get_hindsight
from app.errors import AppError, MemoryUnavailable
from app.routes.troubleshoot import UNAVAILABLE_MSG
from app.schemas.error import ChatRequest
from app.schemas.response import ChatResponse, RecalledRef
from app.services.session_service import log_event, map_memories
from app.utils.helpers import iso

router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest, db: Session = Depends(get_db), hs=Depends(get_hindsight), ai=Depends(get_ai)):
    row = db.get(TroubleshootSession, req.session_id)
    if row is None:
        raise AppError("Troubleshooting session not found", 404, "session_not_found")
    if req.developer_id and req.developer_id != row.developer_id:
        raise AppError("This session belongs to a different developer", 403, "forbidden")

    history = db.scalars(
        select(ChatMessage).where(ChatMessage.session_id == row.id).order_by(ChatMessage.id.desc()).limit(10)
    ).all()[::-1]

    memories, memory_status, memory_message = [], "none_found", None
    try:
        memories = await hs.recall(f"{row.language} {row.framework}: {row.title}\nFollow-up: {req.message[:500]}")
    except MemoryUnavailable:
        memory_status, memory_message = "unavailable", UNAVAILABLE_MSG

    answer = await ai.chat(row, history, req.message, memories)
    used = bool(memories) and answer.used_memory
    if memory_status != "unavailable":
        memory_status = "used" if used else ("found_unused" if memories else "none_found")

    similar, _ = map_memories(db, memories, exclude_session_id=row.id) if used else ([], [])
    recalled = [RecalledRef(id=s.id, title=s.title, date=s.date) for s in similar]

    db.add(ChatMessage(session_id=row.id, role="user", content=req.message, recalled=[]))
    db.add(ChatMessage(session_id=row.id, role="assistant", content=answer.answer,
                       recalled=[r.model_dump() for r in recalled]))
    if memories:
        log_event(db, "recalled", f"Recalled {len(memories)} memories for a follow-up on: {row.title}", row.developer_id, row.id)
    db.commit()
    return ChatResponse(content=answer.answer, recalled=recalled, used_memory=used, memory_status=memory_status,
                        memory_message=memory_message)
