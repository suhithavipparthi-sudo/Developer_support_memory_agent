from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.db import init_db
from app.errors import AppError
from app.routes import chat, feedback, health, history, insights, troubleshoot

settings = get_settings()
logging.basicConfig(level=settings.log_level, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("app")


def _err(status: int, code: str, message: str, **extra) -> JSONResponse:
    return JSONResponse(status_code=status, content={"error": {"code": code, "message": message, **extra}})


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    log.info("Started. Groq configured=%s, Hindsight configured=%s", bool(settings.groq_api_key), bool(settings.hindsight_base_url))
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Developer Support Memory Agent API", version="1.0.0", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False,
        allow_methods=["*"], allow_headers=["*"],
    )

    @app.middleware("http")
    async def limit_body(request: Request, call_next):
        length = request.headers.get("content-length")
        if length and length.isdigit() and int(length) > settings.max_body_bytes:
            return _err(413, "payload_too_large", f"Request body exceeds {settings.max_body_bytes} bytes")
        return await call_next(request)

    @app.exception_handler(AppError)
    async def app_error(_: Request, exc: AppError):
        return _err(exc.status_code, exc.code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def validation_error(_: Request, exc: RequestValidationError):
        details = [{"field": ".".join(str(p) for p in e["loc"] if p != "body"), "message": e["msg"]} for e in exc.errors()]
        return _err(422, "validation_error", "Invalid request", details=details)

    @app.exception_handler(Exception)
    async def unhandled(_: Request, exc: Exception):
        log.exception("Unhandled error: %s", type(exc).__name__)
        return _err(500, "internal_error", "Unexpected server error")

    for module in (health, troubleshoot, history, feedback, chat, insights):
        app.include_router(module.router, prefix="/api")
    return app


app = create_app()
