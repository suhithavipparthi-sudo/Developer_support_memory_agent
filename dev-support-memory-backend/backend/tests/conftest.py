import os

os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("GROQ_API_KEY", "test-groq-key")
os.environ.setdefault("HINDSIGHT_BASE_URL", "http://hindsight.test")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.deps import get_ai, get_hindsight
from app.errors import AIServiceError, MemoryUnavailable
from app.main import create_app
from app.services.ai_service import AIAnalysis, ChatAnswer
from app.services.hindsight_service import MemoryItem


class FakeHindsight:
    configured = True

    def __init__(self):
        self.memories: list[MemoryItem] = []
        self.retained: list[str] = []
        self.recall_queries: list[str] = []
        self.fail_recall = False
        self.fail_retain = False
        self.fail_reflect = False

    async def recall(self, query, limit=8):
        self.recall_queries.append(query)
        if self.fail_recall:
            raise MemoryUnavailable("down")
        return list(self.memories)

    async def retain(self, content, context=""):
        if self.fail_retain:
            raise MemoryUnavailable("down")
        self.retained.append(content)

    async def reflect(self, query):
        if self.fail_reflect:
            raise MemoryUnavailable("down")
        return "Null-reference errors recur in React components."

    async def probe(self):
        if self.fail_recall:
            raise MemoryUnavailable("down")


class FakeAI:
    configured = True

    def __init__(self):
        self.fail: AIServiceError | None = None
        self.use_memory = True
        self.last_memories: list[MemoryItem] = []

    async def analyze(self, req, memories):
        if self.fail:
            raise self.fail
        self.last_memories = memories
        return AIAnalysis(
            summary=f"Summary for {req.message[:30]}", category="Null reference", confidence="medium",
            confirmed_facts=["The error message names an undefined value"],
            root_cause="Likely the list is read before it loads.", explanation="State is undefined on first render.",
            steps=["Initialise state to []", "Show a loading state"],
            code={"language": "jsx", "caption": "Safe default", "snippet": "const [items, setItems] = useState([]);"},
            used_memory=self.use_memory and bool(memories),
        )

    async def chat(self, session, history, message, memories):
        if self.fail:
            raise self.fail
        return ChatAnswer(answer=f"Answer to: {message}", used_memory=bool(memories))

    async def probe(self):
        if self.fail:
            raise self.fail


@pytest.fixture
def ctx():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    hs, ai = FakeHindsight(), FakeAI()

    def _db():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    app = create_app()
    app.dependency_overrides[get_db] = _db
    app.dependency_overrides[get_hindsight] = lambda: hs
    app.dependency_overrides[get_ai] = lambda: ai
    client = TestClient(app)
    return type("Ctx", (), {"client": client, "hs": hs, "ai": ai, "Session": Session})


JAVA = {"language": "Java", "framework": "Spring Boot", "message": "java.lang.NullPointerException at UserService.getProfile", "log": "at UserService.java:42"}
PY = {"language": "Python", "framework": "FastAPI", "message": "ModuleNotFoundError: No module named 'fastapi'", "log": ""}
