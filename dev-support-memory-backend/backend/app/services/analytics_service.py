"""Insights, dashboard and knowledge-base numbers. Everything is computed from data that really exists:
the session ledger (SQL) and the log of Hindsight operations that succeeded. Nothing is estimated."""
from __future__ import annotations

from collections import defaultdict
from datetime import timedelta
from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import MemoryEvent, TroubleshootSession, utcnow
from app.errors import MemoryUnavailable
from app.schemas.response import KnowledgeEntry
from app.services.hindsight_service import HindsightService
from app.services.session_service import log_event
from app.utils.helpers import iso, solution_text, truncate

RETAIN_TYPES = ("retained", "successful", "failed")
REFLECT_QUERY = (
    "Across these troubleshooting sessions, which error patterns and root causes recur, which solutions "
    "worked or did not work, and what does the developer seem to prefer? Only state what the memories support."
)
PREFERENCE_QUERY = "What are this developer's preferred languages, frameworks, tools and ways of receiving fixes?"


def _count(db: Session, *conds) -> int:
    stmt = select(func.count()).select_from(TroubleshootSession)
    for c in conds:
        stmt = stmt.where(c)
    return db.scalar(stmt) or 0


def _count_events(db: Session, types, since=None) -> int:
    q = select(func.count()).select_from(MemoryEvent).where(MemoryEvent.type.in_(types))
    if since is not None:
        q = q.where(MemoryEvent.created_at >= since)
    return db.scalar(q) or 0


def dashboard(db: Session) -> dict:
    week = utcnow() - timedelta(days=7)
    month = utcnow() - timedelta(days=30)
    total = _count(db)
    resolved = _count(db, TroubleshootSession.status == "resolved")
    fp_counts = dict(db.execute(select(TroubleshootSession.fingerprint, func.count()).group_by(TroubleshootSession.fingerprint)).all())
    recurring = sum(1 for n in fp_counts.values() if n > 1)
    recurring_month = db.scalar(
        select(func.count(func.distinct(TroubleshootSession.fingerprint))).where(
            TroubleshootSession.created_at >= month,
            TroubleshootSession.fingerprint.in_([fp for fp, n in fp_counts.items() if n > 1] or [""]),
        )
    ) or 0
    remembered = _count(db, TroubleshootSession.outcome_retained.is_(True), TroubleshootSession.status == "resolved")
    remembered_week = _count(
        db, TroubleshootSession.outcome_retained.is_(True), TroubleshootSession.status == "resolved",
        TroubleshootSession.feedback_at >= week,
    )
    return {
        "totalAnalyzed": total,
        "resolved": resolved,
        "recurring": recurring,
        "solutionsRemembered": remembered,
        "deltas": {
            "totalAnalyzed": f"+{_count(db, TroubleshootSession.created_at >= week)} this week",
            "resolved": f"{round(100 * resolved / total)}% resolution rate" if total else "No sessions yet",
            "recurring": f"{recurring_month} seen this month",
            "solutionsRemembered": f"+{remembered_week} this week",
        },
    }


def knowledge_base(db: Session, language: Optional[str], category: Optional[str], q: Optional[str]) -> list[KnowledgeEntry]:
    stmt = select(TroubleshootSession).where(TroubleshootSession.status == "resolved")
    if language and language.lower() != "all":
        stmt = stmt.where(TroubleshootSession.language == language)

    if category and category.lower() != "all":
        stmt = stmt.where(TroubleshootSession.category == category)
    rows = db.scalars(stmt.order_by(TroubleshootSession.feedback_at.desc())).all()
    groups: dict[str, list[TroubleshootSession]] = defaultdict(list)
    for r in rows:
        groups[r.fingerprint].append(r)
    entries = []
    needle = (q or "").strip().lower()
    for group in groups.values():
        r = group[0]
        entry = KnowledgeEntry(
            id=r.id, title=r.title, category=r.category, language=r.language, root_cause=r.root_cause,
            solution=solution_text(r.steps), times_used=len(group),
        )
        if needle and needle not in f"{entry.title} {entry.root_cause} {entry.solution} {entry.category}".lower():
            continue
        entries.append(entry)
    return sorted(entries, key=lambda e: -e.times_used)


async def insights(db: Session, hs: HindsightService, include_reflection: bool) -> dict:
    now = utcnow()
    total = _count(db)
    resolved = _count(db, TroubleshootSession.status == "resolved")
    failed = _count(db, TroubleshootSession.status == "unresolved")

    cats = db.execute(
        select(TroubleshootSession.category, func.count().label("n")).group_by(TroubleshootSession.category).order_by(func.count().desc()).limit(8)
    ).all()
    langs = db.execute(
        select(TroubleshootSession.language, func.count().label("n")).group_by(TroubleshootSession.language).order_by(func.count().desc())
    ).all()

    # weekly activity from the real event log (last 7 days, oldest first)
    since = (now - timedelta(days=6)).replace(hour=0, minute=0, second=0, microsecond=0)
    events = db.scalars(select(MemoryEvent).where(MemoryEvent.created_at >= since)).all()
    days = [(since + timedelta(days=i)) for i in range(7)]
    weekly = {d.date(): {"label": d.strftime("%a"), "retained": 0, "recalled": 0} for d in days}
    for e in events:
        d = e.created_at.date()
        if d in weekly:
            if e.type in RETAIN_TYPES:
                weekly[d]["retained"] += 1
            elif e.type == "recalled":
                weekly[d]["recalled"] += 1

    # solutions & patterns from the session ledger
    all_rows = db.scalars(select(TroubleshootSession).order_by(TroubleshootSession.created_at.desc())).all()
    by_fp: dict[str, list[TroubleshootSession]] = defaultdict(list)
    for r in all_rows:
        by_fp[r.fingerprint].append(r)
    successful = []
    for fp, group in by_fp.items():
        ok = [r for r in group if r.status == "resolved"]
        if ok:
            successful.append({"id": ok[0].id, "title": truncate(solution_text(ok[0].steps) or ok[0].title, 120),
                               "matches": len(ok), "language": ok[0].language})
    successful.sort(key=lambda s: -s["matches"])
    patterns = []
    for fp, group in by_fp.items():
        if len(group) > 1:
            langs_in = sorted({r.language for r in group})
            n_ok = sum(1 for r in group if r.status == "resolved")
            patterns.append({
                "id": fp, "title": group[0].title, "occurrences": len(group), "languages": langs_in,
                "detail": f"Seen {len(group)} times ({n_ok} resolved). Category: {group[0].category}.",
            })
    patterns.sort(key=lambda p: -p["occurrences"])

    timeline = [
        {"id": str(e.id), "type": e.type, "text": e.text, "time": iso(e.created_at)}
        for e in db.scalars(select(MemoryEvent).order_by(MemoryEvent.created_at.desc(), MemoryEvent.id.desc()).limit(15)).all()
    ]

    # live Hindsight parts: preferences (recall) and optional reflection
    memory_status = "available" if hs.configured else "not_configured"
    memory_message: Optional[str] = None
    preferences: list[dict] = []
    reflection: Optional[dict] = None
    if hs.configured:
        try:
            items = await hs.recall(PREFERENCE_QUERY, limit=4)
            preferences = [{"id": m.id or f"pref-{i}", "label": "Remembered", "value": truncate(m.text.replace("\n", " "), 200)}
                           for i, m in enumerate(items, 1)]
            if include_reflection:
                text = await hs.reflect(REFLECT_QUERY)
                if text:
                    reflection = {"text": text, "generatedAt": iso(utcnow())}
                    log_event(db, "reflected", "Reflected on stored troubleshooting experiences")
                    db.commit()
        except MemoryUnavailable:
            memory_status = "unavailable"
            memory_message = "Hindsight is temporarily unavailable. Memory-derived items (preferences, reflection) are missing."

    return {
        "source": "live",
        "memoryStatus": memory_status,
        "memoryMessage": memory_message,
        "stats": {
            "retained": _count_events(db, RETAIN_TYPES),
            "recalled": _count_events(db, ("recalled",)),
            "successfulSolutions": resolved,
            "failedSolutions": failed,
            "reflections": _count_events(db, ("reflected",)),
        },
        "totals": {"sessions": total, "pending": total - resolved - failed},
        "categories": [{"name": c, "count": n} for c, n in cats],
        "languageSplit": [{"name": l, "count": n} for l, n in langs],
        "weeklyActivity": list(weekly.values()),
        "successfulSolutions": successful[:5],
        "patterns": patterns[:5],
        "preferences": preferences,
        "reflection": reflection,
        "timeline": timeline,
    }
