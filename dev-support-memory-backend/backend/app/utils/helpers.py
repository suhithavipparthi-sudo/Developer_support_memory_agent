from __future__ import annotations

import hashlib
import re
import uuid
from datetime import datetime, timezone
from typing import Iterable, Optional

CATEGORIES = [
    "Null reference", "Environment", "Networking", "Build & config", "Data validation",
    "Rendering", "Memory management", "Syntax", "Dependency", "Runtime logic", "Other",
]

SESSION_ID_RE = re.compile(r"\bts-[0-9a-f]{12}\b")


def new_session_id() -> str:
    return f"ts-{uuid.uuid4().hex[:12]}"


def iso(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()


def truncate(text: str, limit: int) -> str:
    text = text or ""
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def make_title(message: str) -> str:
    for line in (message or "").splitlines():
        if line.strip():
            return truncate(line.strip(), 200)
    return "Untitled error"


def fingerprint(language: str, message: str) -> str:
    """Stable key for 'the same error again'. Numbers, hex, quoted values and paths are normalised."""
    first = next((l for l in (message or "").splitlines() if l.strip()), "")
    s = first.lower()
    s = re.sub(r"0x[0-9a-f]+", "#", s)
    s = re.sub(r"(['\"`]).*?\1", "?", s)
    s = re.sub(r"(/[\w.\-]+)+|([a-z]:\\[\w.\\\-]+)", "<path>", s)
    s = re.sub(r"\d+", "#", s)
    s = re.sub(r"\s+", " ", s).strip()[:160]
    return hashlib.sha1(f"{language.lower()}|{s}".encode()).hexdigest()[:16]


def normalize_category(value: str) -> str:
    for c in CATEGORIES:
        if (value or "").strip().lower() == c.lower():
            return c
    return "Other"


def redact(text: str, secrets: Iterable[str]) -> str:
    for s in secrets:
        if s and s in text:
            text = text.replace(s, "***")
    return text


def solution_text(steps: list) -> str:
    return " ".join(f"{i}. {s}" for i, s in enumerate(steps or [], 1))


def memory_text_for_session(row) -> str:
    """Natural-language text given to Hindsight on retain. The session id is included so recalled
    facts can be linked back to the session row when Hindsight preserves it."""
    return (
        f"Troubleshooting session {row.id}. Developer {row.developer_id} hit a {row.language} error"
        f"{' in ' + row.framework if row.framework else ''}.\n"
        f"Error: {truncate(row.message, 1500)}\n"
        f"Category: {row.category}.\n"
        f"Suggested root cause (not yet confirmed): {truncate(row.root_cause, 600)}\n"
        f"Suggested solution: {truncate(solution_text(row.steps), 1200)}\n"
        f"Outcome: pending feedback. It is not yet known whether this solution worked."
    )


def memory_text_for_outcome(row) -> str:
    worked = row.status == "resolved"
    verdict = "WORKED and resolved the error" if worked else "DID NOT WORK; the error remained unresolved"
    comment = f"\nDeveloper comment: {truncate(row.feedback_comment, 500)}" if row.feedback_comment else ""
    return (
        f"Outcome for troubleshooting session {row.id}: the suggested solution {verdict}.\n"
        f"Developer {row.developer_id}, {row.language}{' / ' + row.framework if row.framework else ''} error: "
        f"{truncate(row.title, 300)}\n"
        f"Root cause suggested: {truncate(row.root_cause, 600)}\n"
        f"Solution tried: {truncate(solution_text(row.steps), 1200)}{comment}"
    )
