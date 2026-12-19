from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import get_hindsight
from app.schemas.response import KnowledgeEntry
from app.services import analytics_service as analytics

router = APIRouter(tags=["insights"])


@router.get("/insights")
async def insights(
    include_reflection: bool = Query(default=False, description="Runs Hindsight reflect (slower, uses an LLM call)"),
    db: Session = Depends(get_db),
    hs=Depends(get_hindsight),
):
    return await analytics.insights(db, hs, include_reflection)


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    return analytics.dashboard(db)


@router.get("/knowledge-base", response_model=list[KnowledgeEntry])
def knowledge_base(
    language: Optional[str] = None, category: Optional[str] = None, q: Optional[str] = Query(default=None, max_length=200),
    db: Session = Depends(get_db),
):
    return analytics.knowledge_base(db, language, category, q)
