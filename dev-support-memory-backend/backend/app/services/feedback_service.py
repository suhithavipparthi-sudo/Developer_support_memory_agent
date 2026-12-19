from __future__ import annotations

from typing import Optional

from sqlalchemy.orm import Session

from app.db import TroubleshootSession, utcnow
from app.errors import MemoryUnavailable
from app.services.hindsight_service import HindsightService
from app.services.session_service import log_event
from app.utils.helpers import memory_text_for_outcome


async def apply_feedback(
    db: Session, hs: HindsightService, row: TroubleshootSession, status: str, comment: Optional[str]
) -> tuple[bool, Optional[str]]:
    """Persist the outcome, then retain it in Hindsight. Returns (memory_retained, message).

    The outcome is always saved in the app database. `memory_retained` is True only if Hindsight
    confirmed the retain call.
    """
    row.status = status
    row.feedback_comment = comment
    row.feedback_at = utcnow()
    row.outcome_retained = False
    db.commit()

    try:
        await hs.retain(
            memory_text_for_outcome(row),
            context="outcome of a troubleshooting suggestion: did the solution work",
        )
    except MemoryUnavailable:
        return False, "Your feedback was saved, but memory is temporarily unavailable so it was not retained for future recall."

    row.outcome_retained = True
    word = "worked" if status == "resolved" else "did not work"
    log_event(db, "successful" if status == "resolved" else "failed",
              f"Solution {word} for: {row.title}", row.developer_id, row.id)
    db.commit()
    return True, None
