from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache

from dotenv import load_dotenv

load_dotenv()


def _int(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, default))
    except ValueError:
        return default


def _float(name: str, default: float) -> float:
    try:
        return float(os.getenv(name, default))
    except ValueError:
        return default


def _list(name: str, default: str) -> list[str]:
    return [x.strip() for x in os.getenv(name, default).split(",") if x.strip()]


@dataclass(frozen=True)
class Settings:
    groq_api_key: str
    groq_model: str
    groq_timeout: float
    groq_max_tokens: int
    hindsight_api_key: str
    hindsight_base_url: str
    hindsight_bank_id: str
    hindsight_budget: str
    hindsight_timeout: float
    database_url: str
    cors_origins: list[str]
    max_body_bytes: int
    max_message_chars: int
    max_log_chars: int
    log_level: str

    @property
    def secrets(self) -> list[str]:
        return [s for s in (self.groq_api_key, self.hindsight_api_key) if s]


@lru_cache
def get_settings() -> Settings:
    return Settings(
        groq_api_key=os.getenv("GROQ_API_KEY", ""),
        groq_model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
        groq_timeout=_float("GROQ_TIMEOUT_SECONDS", 45),
        groq_max_tokens=_int("GROQ_MAX_TOKENS", 4096),
        hindsight_api_key=os.getenv("HINDSIGHT_API_KEY", ""),
        hindsight_base_url=os.getenv("HINDSIGHT_BASE_URL", "").rstrip("/"),
        hindsight_bank_id=os.getenv("HINDSIGHT_BANK_ID", "developer_support"),
        hindsight_budget=os.getenv("HINDSIGHT_BUDGET", "mid"),
        hindsight_timeout=_float("HINDSIGHT_TIMEOUT_SECONDS", 30),
        database_url=os.getenv("DATABASE_URL", "sqlite:///./dev_support.db"),
        cors_origins=_list("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"),
        max_body_bytes=_int("MAX_BODY_BYTES", 100_000),
        max_message_chars=_int("MAX_MESSAGE_CHARS", 2000),
        max_log_chars=_int("MAX_LOG_CHARS", 20000),
        log_level=os.getenv("LOG_LEVEL", "INFO"),
    )
