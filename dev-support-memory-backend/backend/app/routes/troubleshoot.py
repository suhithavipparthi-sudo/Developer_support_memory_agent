from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db import TroubleshootSession, get_db
from app.deps import get_ai, get_hindsight
from app.errors import MemoryUnavailable
from app.schemas.error import TroubleshootRequest
from app.schemas.response import CodeExample, SimilarErrorsResponse, TroubleshootResponse
from app.services.session_service import log_event, map_memories
from app.utils.helpers import fingerprint, make_title, memory_text_for_session, new_session_id

log = logging.getLogger("troubleshoot")
router = APIRouter(tags=["troubleshoot"])

UNAVAILABLE_MSG = "Memory is temporarily unavailable, so this answer does not use past experience."


def recall_query(language: str, framework: str, message: str, log_text: str = "") -> str:
    q = f"{language} error{' in ' + framework if framework else ''}: {message[:500]}"
    if log_text:
        q += "\n" + log_text[:300]
    return q


@router.post("/troubleshoot", response_model=TroubleshootResponse)
async def troubleshoot(
    req: TroubleshootRequest, db: Session = Depends(get_db), hs=Depends(get_hindsight), ai=Depends(get_ai)
):
    # 1-3. recall relevant memories (never fake it if Hindsight is down)
    memories, memory_message = [], None
    memory_status = "none_found"
    try:
        memories = await hs.recall(recall_query(req.language, req.framework, req.message, req.log))
    except MemoryUnavailable:
        memory_status, memory_message = "unavailable", UNAVAILABLE_MSG

    # 4-5. generate recommendations (raises AIServiceError -> 429/503/504/502)
    analysis = await ai.analyze(req, memories)
    used = bool(memories) and analysis.used_memory
    if memory_status != "unavailable":
        memory_status = "used" if used else ("found_unused" if memories else "none_found")

    # persist the session in the app ledger
    row = TroubleshootSession(
        id=new_session_id(), developer_id=req.developer_id, language=req.language, framework=req.framework,
        message=req.message, log=req.log, title=make_title(req.message),
        fingerprint=fingerprint(req.language, req.message), category=analysis.category, summary=analysis.summary,
        root_cause=analysis.root_cause, explanation=analysis.explanation, steps=analysis.steps,
        code=analysis.code.model_dump() if analysis.code else None, confidence=analysis.confidence,
        needs_more_info=analysis.needs_more_info, used_memory=used, memory_status=memory_status, status="pending",
    )
    db.add(row)
    if memories:
        log_event(db, "recalled", f"Recalled {len(memories)} related memories for: {row.title}", req.developer_id, row.id)
    db.commit()

    # 7. retain the experience in Hindsight with status "pending feedback"
    retained = False
    try:
        await hs.retain(memory_text_for_session(row), context="troubleshooting session: error, suggested root cause and solution")
        retained = True
        row.memory_retained = True
        log_event(db, "retained", f"Retained new error: {row.title}", req.developer_id, row.id)
        db.commit()
    except MemoryUnavailable:
        if memory_status != "unavailable":
            memory_message = "This session could not be saved to memory. Memory is temporarily unavailable."
        else:
            memory_message = UNAVAILABLE_MSG + " This session was not saved to memory."

    similar, previous = map_memories(db, memories, exclude_session_id=row.id)
    return TroubleshootResponse(
        id=row.id, summary=row.summary, root_cause=row.root_cause, explanation=row.explanation, steps=row.steps,
        code=CodeExample(**row.code) if row.code else None, confirmed_facts=analysis.confirmed_facts,
        confidence=row.confidence, needs_more_info=row.needs_more_info,
        follow_up_questions=analysis.follow_up_questions, similar_errors=similar, previous_solutions=previous,
        used_memory=used, memory_status=memory_status, memory_message=memory_message, memory_retained=retained,
    )


@router.get("/similar-errors", response_model=SimilarErrorsResponse)
async def similar_errors(
    message: str = Query(min_length=1, max_length=2000),
    language: str = Query(default="", max_length=50),
    framework: str = Query(default="", max_length=100),
    db: Session = Depends(get_db),
    hs=Depends(get_hindsight),
):
    try:
        memories = await hs.recall(recall_query(language, framework, message))
    except MemoryUnavailable:
        return SimilarErrorsResponse(similar_errors=[], previous_solutions=[], memory_status="unavailable",
                                     memory_message=UNAVAILABLE_MSG)
    similar, previous = map_memories(db, memories)
    if memories:
        log_event(db, "recalled", f"Recalled {len(memories)} related memories (similar-error lookup)")
        db.commit()
    return SimilarErrorsResponse(similar_errors=similar, previous_solutions=previous,
                                 memory_status="found" if memories else "none_found")
