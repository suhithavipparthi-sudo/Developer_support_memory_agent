from __future__ import annotations

from functools import lru_cache

from app.config import get_settings
from app.services.ai_service import AIService
from app.services.hindsight_service import HindsightService


@lru_cache
def _hindsight() -> HindsightService:
    return HindsightService(get_settings())


@lru_cache
def _ai() -> AIService:
    return AIService(get_settings())


def get_hindsight() -> HindsightService:
    return _hindsight()


def get_ai() -> AIService:
    return _ai()
