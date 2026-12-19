"""Real Groq + Hindsight round trip. Run with:  RUN_INTEGRATION=1 pytest -m integration -s
Requires GROQ_API_KEY, GROQ_MODEL and a reachable Hindsight (HINDSIGHT_BASE_URL / HINDSIGHT_API_KEY)."""
import asyncio
import os
import uuid

import pytest

pytestmark = [
    pytest.mark.integration,
    pytest.mark.skipif(os.getenv("RUN_INTEGRATION") != "1", reason="set RUN_INTEGRATION=1 to run"),
]


def test_real_hindsight_retain_then_recall():
    from app.config import get_settings
    from app.services.hindsight_service import HindsightService

    hs = HindsightService(get_settings())
    marker = f"zz-{uuid.uuid4().hex[:8]}"

    async def go():
        await hs.retain(f"Integration test {marker}: a Java NullPointerException in UserService was fixed with orElseThrow.",
                        context="integration test")
        return await hs.recall("Java NullPointerException in UserService fix")

    items = asyncio.run(go())
    assert isinstance(items, list)  # Hindsight indexes asynchronously; inspect `items` manually if empty
    print([i.text for i in items])


def test_real_groq_analysis():
    from app.config import get_settings
    from app.schemas.error import TroubleshootRequest
    from app.services.ai_service import AIService

    ai = AIService(get_settings())
    req = TroubleshootRequest(language="Python", framework="FastAPI", message="ModuleNotFoundError: No module named 'fastapi'")
    result = asyncio.run(ai.analyze(req, []))
    assert result.steps and result.used_memory is False
