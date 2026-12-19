from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import get_ai, get_hindsight
from app.errors import AppError, MemoryUnavailable

router = APIRouter(tags=["health"])


@router.get("/health")
async def health(deep: bool = False, db: Session = Depends(get_db), hs=Depends(get_hindsight), ai=Depends(get_ai)):
    """Shallow by default (configuration only). `?deep=true` performs a real round trip to Hindsight and Groq."""
    services: dict = {}
    try:
        db.execute(text("SELECT 1"))
        services["database"] = {"status": "ok"}
    except Exception:
        services["database"] = {"status": "error"}

    services["groq"] = {"status": "configured" if ai.configured else "not_configured"}
    services["hindsight"] = {"status": "configured" if hs.configured else "not_configured"}
    if deep:
        if ai.configured:
            try:
                await ai.probe()
                services["groq"] = {"status": "ok"}
            except AppError as e:
                services["groq"] = {"status": "unavailable", "message": e.message}
        if hs.configured:
            try:
                await hs.probe()
                services["hindsight"] = {"status": "ok"}
            except MemoryUnavailable as e:
                services["hindsight"] = {"status": "unavailable", "message": str(e)}

    bad = any(s["status"] in ("error", "unavailable") for s in services.values())
    return {"status": "degraded" if bad else "ok", "deep": deep, "services": services}
