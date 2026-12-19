from __future__ import annotations


class AppError(Exception):
    """Error that maps directly to an HTTP response: {"error": {"code", "message"}}."""

    def __init__(self, message: str, status_code: int = 500, code: str = "internal_error"):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code


class AIServiceError(AppError):
    def __init__(self, message: str, status_code: int = 502, code: str = "ai_error"):
        super().__init__(message, status_code, code)


class MemoryUnavailable(Exception):
    """Hindsight could not be reached or the operation failed. Never swallowed silently."""
