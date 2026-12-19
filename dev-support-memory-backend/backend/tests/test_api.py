from app.errors import AIServiceError
from app.services.hindsight_service import MemoryItem
from tests.conftest import JAVA, PY


def submit(c, payload):
    r = c.client.post("/api/troubleshoot", json=payload)
    assert r.status_code == 200, r.text
    return r.json()


# 1 & 2 ---------------------------------------------------------------------------------------------
def test_submit_java_error_returns_structured_response(ctx):
    body = submit(ctx, JAVA)
    assert body["id"].startswith("ts-")
    assert body["steps"] and body["rootCause"] and body["summary"]
    assert body["memoryStatus"] == "none_found" and body["usedMemory"] is False
    assert body["memoryRetained"] is True
    assert len(ctx.hs.retained) == 1
    assert "pending feedback" in ctx.hs.retained[0]
    assert body["id"] in ctx.hs.retained[0]


def test_submit_python_error(ctx):
    body = submit(ctx, PY)
    assert body["code"]["snippet"]


def test_camel_and_snake_developer_id_accepted(ctx):
    assert ctx.client.post("/api/troubleshoot", json={**PY, "developerId": "dev-7"}).status_code == 200
    assert ctx.client.post("/api/troubleshoot", json={**PY, "developer_id": "dev-8"}).status_code == 200


# 3 & 4 ---------------------------------------------------------------------------------------------
def test_same_error_again_recalls_previous_experience(ctx):
    first = submit(ctx, JAVA)
    ctx.client.post("/api/feedback", json={"sessionId": first["id"], "status": "worked"})
    ctx.hs.memories = [MemoryItem(id="m1", text=f"Session {first['id']}: NPE fixed with orElseThrow", type="experience")]
    second = submit(ctx, JAVA)
    assert second["usedMemory"] is True and second["memoryStatus"] == "used"
    assert second["similarErrors"][0]["id"] == first["id"]
    assert second["similarErrors"][0]["source"] == "session"
    assert second["previousSolutions"][0]["id"] == first["id"]
    assert ctx.ai.last_memories  # recalled memories were passed to the AI


def test_unmatched_memory_is_shown_as_memory_only(ctx):
    ctx.hs.memories = [MemoryItem(id="m9", text="Developer prefers Maven")]
    body = submit(ctx, JAVA)
    assert body["similarErrors"][0]["source"] == "memory"
    assert body["similarErrors"][0]["status"] == "unknown"
    assert body["similarErrors"][0]["similarity"] is None
    assert body["previousSolutions"] == []


# 5, 6, 7 -------------------------------------------------------------------------------------------
def test_feedback_worked_is_retained(ctx):
    sid = submit(ctx, JAVA)["id"]
    r = ctx.client.post("/api/feedback", json={"sessionId": sid, "status": "worked", "comment": "fixed"})
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "resolved" and body["memoryRetained"] is True
    assert "WORKED" in ctx.hs.retained[-1]


def test_feedback_failed_is_retained_and_frontend_aliases_work(ctx):
    sid = submit(ctx, JAVA)["id"]
    r = ctx.client.post("/api/feedback", json={"analysisId": sid, "outcome": "not_resolved"})
    assert r.json()["status"] == "unresolved"
    assert "DID NOT WORK" in ctx.hs.retained[-1]


def test_feedback_unknown_session_404(ctx):
    r = ctx.client.post("/api/feedback", json={"sessionId": "ts-000000000000", "status": "worked"})
    assert r.status_code == 404 and r.json()["error"]["code"] == "session_not_found"


def test_feedback_wrong_developer_403(ctx):
    sid = submit(ctx, {**JAVA, "developerId": "alice"})["id"]
    r = ctx.client.post("/api/feedback", json={"sessionId": sid, "developerId": "bob", "status": "worked"})
    assert r.status_code == 403


def test_feedback_invalid_status_422(ctx):
    sid = submit(ctx, JAVA)["id"]
    assert ctx.client.post("/api/feedback", json={"sessionId": sid, "status": "maybe"}).status_code == 422


# 8 Groq unavailable --------------------------------------------------------------------------------
def test_groq_unavailable_returns_503_and_stores_nothing(ctx):
    ctx.ai.fail = AIServiceError("down", 503, "ai_unavailable")
    r = ctx.client.post("/api/troubleshoot", json=JAVA)
    assert r.status_code == 503 and r.json()["error"]["code"] == "ai_unavailable"
    assert ctx.hs.retained == []
    assert ctx.client.get("/api/history").json() == []


def test_groq_rate_limit_is_429(ctx):
    ctx.ai.fail = AIServiceError("slow down", 429, "ai_rate_limited")
    assert ctx.client.post("/api/troubleshoot", json=JAVA).status_code == 429


# 9 Hindsight unavailable ---------------------------------------------------------------------------
def test_hindsight_down_is_reported_honestly(ctx):
    ctx.hs.fail_recall = True
    ctx.hs.fail_retain = True
    body = submit(ctx, JAVA)
    assert body["memoryStatus"] == "unavailable"
    assert body["usedMemory"] is False and body["memoryRetained"] is False
    assert "unavailable" in body["memoryMessage"].lower()
    # session still exists in the app ledger, but no memory event was logged
    assert len(ctx.client.get("/api/history").json()) == 1
    ins = ctx.client.get("/api/insights").json()
    assert ins["stats"]["retained"] == 0 and ins["stats"]["recalled"] == 0


def test_feedback_when_hindsight_down_saves_outcome_but_not_memory(ctx):
    sid = submit(ctx, JAVA)["id"]
    ctx.hs.fail_retain = True
    body = ctx.client.post("/api/feedback", json={"sessionId": sid, "status": "worked"}).json()
    assert body["ok"] and body["status"] == "resolved"
    assert body["memoryRetained"] is False and "not retained" in body["memoryMessage"]


# 10 Invalid requests -------------------------------------------------------------------------------
def test_invalid_requests(ctx):
    c = ctx.client
    assert c.post("/api/troubleshoot", json={"language": "Java"}).status_code == 422
    assert c.post("/api/troubleshoot", json={**JAVA, "message": "   "}).status_code == 422
    assert c.post("/api/troubleshoot", json={**JAVA, "message": "x" * 5000}).status_code == 422
    r = c.post("/api/troubleshoot", json={**JAVA, "log": "x" * 30000})
    assert r.status_code == 422 and r.json()["error"]["code"] == "validation_error"
    assert c.post("/api/troubleshoot", content=b"x" * 200_000, headers={"content-type": "application/json"}).status_code == 413
    assert c.post("/api/chat", json={"sessionId": "nope", "message": "hi"}).status_code == 404


# history / chat / insights -------------------------------------------------------------------------
def test_history_filters_and_order(ctx):
    a = submit(ctx, JAVA)["id"]
    submit(ctx, PY)
    ctx.client.post("/api/feedback", json={"sessionId": a, "status": "worked"})
    c = ctx.client
    assert len(c.get("/api/history").json()) == 2
    assert c.get("/api/history").json()[0]["language"] == "Python"  # recent first
    assert c.get("/api/history?order=oldest").json()[0]["language"] == "Java"
    assert [h["id"] for h in c.get("/api/history?status=resolved").json()] == [a]
    assert [h["language"] for h in c.get("/api/history?language=Python").json()] == ["Python"]
    assert c.get("/api/history?status=bogus").status_code == 422
    detail = c.get(f"/api/history/{a}").json()
    assert detail["steps"] and detail["status"] == "resolved"


def test_recurring_occurrences_counted(ctx):
    submit(ctx, JAVA)
    submit(ctx, {**JAVA, "message": "java.lang.NullPointerException at UserService.getProfile"})
    assert ctx.client.get("/api/history").json()[0]["occurrences"] == 2


def test_chat_keeps_session_context_and_uses_memory_only_when_present(ctx):
    sid = submit(ctx, JAVA)["id"]
    r = ctx.client.post("/api/chat", json={"analysisId": sid, "message": "Why again?", "history": []})
    assert r.status_code == 200 and r.json()["usedMemory"] is False and r.json()["recalled"] == []
    ctx.hs.memories = [MemoryItem(id="m1", text=f"{sid} earlier fix worked")]
    r2 = ctx.client.post("/api/chat", json={"sessionId": sid, "message": "And before?"}).json()
    assert r2["usedMemory"] is True
    assert len(ctx.client.get(f"/api/history/{sid}").json()["chat"]) == 4


def test_chat_survives_hindsight_outage(ctx):
    sid = submit(ctx, JAVA)["id"]
    ctx.hs.fail_recall = True
    body = ctx.client.post("/api/chat", json={"sessionId": sid, "message": "help"}).json()
    assert body["memoryStatus"] == "unavailable" and body["usedMemory"] is False


def test_insights_use_real_counts_only(ctx):
    empty = ctx.client.get("/api/insights").json()
    assert empty["stats"]["retained"] == 0 and empty["categories"] == [] and empty["source"] == "live"
    a = submit(ctx, JAVA)["id"]
    ctx.client.post("/api/feedback", json={"sessionId": a, "status": "worked"})
    b = submit(ctx, PY)["id"]
    ctx.client.post("/api/feedback", json={"sessionId": b, "status": "didnt_work"})
    ins = ctx.client.get("/api/insights").json()
    assert ins["stats"]["retained"] == 4  # 2 sessions + 2 outcomes
    assert ins["stats"]["successfulSolutions"] == 1 and ins["stats"]["failedSolutions"] == 1
    assert {e["type"] for e in ins["timeline"]} >= {"retained", "successful", "failed"}
    assert ins["reflection"] is None


def test_reflection_only_on_request_and_failure_is_reported(ctx):
    r = ctx.client.get("/api/insights?include_reflection=true").json()
    assert r["reflection"]["text"] and r["stats"]["reflections"] == 1
    ctx.hs.fail_recall = True
    down = ctx.client.get("/api/insights?include_reflection=true").json()
    assert down["memoryStatus"] == "unavailable" and down["reflection"] is None


def test_dashboard_and_knowledge_base(ctx):
    a = submit(ctx, JAVA)["id"]
    ctx.client.post("/api/feedback", json={"sessionId": a, "status": "worked"})
    submit(ctx, PY)
    d = ctx.client.get("/api/dashboard").json()
    assert d["totalAnalyzed"] == 2 and d["resolved"] == 1 and d["solutionsRemembered"] == 1
    kb = ctx.client.get("/api/knowledge-base").json()
    assert len(kb) == 1 and kb[0]["language"] == "Java" and kb[0]["timesUsed"] == 1
    assert ctx.client.get("/api/knowledge-base?q=zzz").json() == []


def test_health_shallow_and_deep(ctx):
    assert ctx.client.get("/api/health").json()["status"] == "ok"
    ctx.hs.fail_recall = True
    deep = ctx.client.get("/api/health?deep=true").json()
    assert deep["status"] == "degraded" and deep["services"]["hindsight"]["status"] == "unavailable"


def test_cors_allows_vite_origin(ctx):
    r = ctx.client.options("/api/troubleshoot", headers={
        "Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"})
    assert r.headers.get("access-control-allow-origin") == "http://localhost:5173"
