from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import TroubleshootSession, get_db
from app.deps import get_hindsight
from app.errors import AppError
from app.schemas.feedback import FeedbackRequest
from app.schemas.response import FeedbackResponse
from app.services.feedback_service import apply_feedback

router = APIRouter(tags=["feedback"])


@router.post("/feedback", response_model=FeedbackResponse)
async def feedback(req: FeedbackRequest, db: Session = Depends(get_db), hs=Depends(get_hindsight)):
    row = db.get(TroubleshootSession, req.session_id)
    if row is None:
        raise AppError("Troubleshooting session not found", 404, "session_not_found")
    if req.developer_id and req.developer_id != row.developer_id:
        raise AppError("This session belongs to a different developer", 403, "forbidden")
    retained, message = await apply_feedback(db, hs, row, req.status, req.comment)
    return FeedbackResponse(ok=True, session_id=row.id, status=row.status, memory_retained=retained, memory_message=message)
