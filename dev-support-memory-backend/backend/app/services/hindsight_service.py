"""Hindsight memory integration.

Uses only the documented hindsight-client API (https://hindsight.vectorize.io/sdks/python):

    Hindsight(base_url=..., api_key=...)            # api_key optional (bearer token)
    client.retain(bank_id=, content=, context=)      # store
    client.recall(bank_id=, query=, budget=)         # -> result.results[i].text / .type
    client.reflect(bank_id=, query=, budget=)        # -> result.text

The sync client runs in a worker thread so the event loop is never blocked. Every failure is raised
as MemoryUnavailable; callers must never pretend memory was used or retained after it is raised.
"""
from __future__ import annotations

import asyncio
import logging
import time
from dataclasses import dataclass
from typing import Any, Optional

from app.config import Settings
from app.errors import MemoryUnavailable
from app.utils.helpers import redact, truncate

log = logging.getLogger("hindsight")


@dataclass
class MemoryItem:
    id: Optional[str]
    text: str
    type: Optional[str] = None
    date: Optional[str] = None


def _attr(obj: Any, name: str) -> Any:
    if obj is None:
        return None
    if isinstance(obj, dict):
        return obj.get(name)
    return getattr(obj, name, None)


class HindsightService:
    def __init__(self, settings: Settings, client: Any = None):
        self.s = settings
        self._client = client
        self._bank_ready = False
        self.last_ok_at: Optional[float] = None
        self.last_error: Optional[str] = None

    @property
    def configured(self) -> bool:
        return self._client is not None or bool(self.s.hindsight_base_url)

    def _get_client(self) -> Any:
        if self._client is None:
            if not self.s.hindsight_base_url:
                raise MemoryUnavailable("HINDSIGHT_BASE_URL is not configured")
            try:
                from hindsight_client import Hindsight
            except ImportError as e:  # pragma: no cover
                raise MemoryUnavailable("hindsight-client is not installed") from e
            kwargs: dict[str, Any] = {"base_url": self.s.hindsight_base_url}
            if self.s.hindsight_api_key:
                kwargs["api_key"] = self.s.hindsight_api_key
            self._client = Hindsight(**kwargs)
        return self._client

    async def _run(self, fn, *args, **kwargs):
        try:
            result = await asyncio.wait_for(asyncio.to_thread(fn, *args, **kwargs), self.s.hindsight_timeout)
        except asyncio.TimeoutError as e:
            self.last_error = "timeout"
            raise MemoryUnavailable("Hindsight request timed out") from e
        except MemoryUnavailable:
            raise
        except Exception as e:
            detail = redact(truncate(str(e), 200), self.s.secrets)
            self.last_error = f"{type(e).__name__}: {detail}"
            log.warning("Hindsight call failed: %s", self.last_error)
            raise MemoryUnavailable(f"Hindsight request failed ({type(e).__name__})") from e
        self.last_ok_at = time.time()
        self.last_error = None
        return result

    async def _ensure_bank(self, client: Any) -> None:
        """Create the bank once if the client exposes create_bank. 'Already exists' is not an error."""
        if self._bank_ready:
            return
        create = getattr(client, "create_bank", None)
        if create is not None:
            try:
                await asyncio.wait_for(
                    asyncio.to_thread(create, bank_id=self.s.hindsight_bank_id), self.s.hindsight_timeout
                )
            except Exception as e:  # likely already exists; retain/recall will surface real problems
                log.info("create_bank skipped: %s", type(e).__name__)
        self._bank_ready = True

    # ------------------------------------------------------------------ operations

    async def retain(self, content: str, context: str = "") -> None:
        client = self._get_client()
        await self._ensure_bank(client)
        kwargs: dict[str, Any] = {"bank_id": self.s.hindsight_bank_id, "content": content}
        if context:
            kwargs["context"] = context
        await self._run(client.retain, **kwargs)

    async def recall(self, query: str, limit: int = 8) -> list[MemoryItem]:
        client = self._get_client()
        await self._ensure_bank(client)
        res = await self._run(
            client.recall, bank_id=self.s.hindsight_bank_id, query=query, budget=self.s.hindsight_budget
        )
        items = _attr(res, "results")
        if items is None:
            items = res if isinstance(res, (list, tuple)) else []
        out: list[MemoryItem] = []
        for r in list(items)[:limit]:
            text = _attr(r, "text") or (r if isinstance(r, str) else "")
            if not text:
                continue
            date = _attr(r, "occurred_start") or _attr(r, "mentioned_at") or _attr(r, "created_at")
            out.append(MemoryItem(
                id=str(_attr(r, "id")) if _attr(r, "id") is not None else None,
                text=str(text),
                type=_attr(r, "type") or _attr(r, "fact_type"),
                date=str(date) if date else None,
            ))
        return out

    async def reflect(self, query: str) -> str:
        client = self._get_client()
        await self._ensure_bank(client)
        res = await self._run(
            client.reflect, bank_id=self.s.hindsight_bank_id, query=query, budget=self.s.hindsight_budget
        )
        return str(_attr(res, "text") or "").strip()

    async def probe(self) -> None:
        """Real round-trip used by GET /api/health?deep=true."""
        await self.recall("health check", limit=1)
