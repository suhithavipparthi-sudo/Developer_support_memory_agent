# Developer Support Memory Agent – Backend

FastAPI backend. **Groq** generates troubleshooting answers; **Hindsight** is the persistent memory (retain / recall / reflect).
A small SQL database (SQLite by default) is only the *session ledger* (history, status, chat log, an event log). It does not replace Hindsight.

## Run

```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env                                   # then fill in the values
uvicorn app.main:app --reload --port 8000
```
Swagger UI: http://localhost:8000/docs · Health: http://localhost:8000/api/health?deep=true

### Hindsight setup
Either use Hindsight Cloud (set `HINDSIGHT_BASE_URL` and `HINDSIGHT_API_KEY` from your dashboard), or self-host:
```bash
docker run --rm -it -p 8888:8888 -p 9999:9999 \
  -e HINDSIGHT_API_LLM_PROVIDER=groq -e HINDSIGHT_API_LLM_API_KEY=$GROQ_API_KEY -e HINDSIGHT_API_LLM_MODEL=<groq model> \
  -v $HOME/.hindsight-docker:/home/hindsight/.pg0 ghcr.io/vectorize-io/hindsight:latest
```
(Hindsight uses its own LLM to extract facts from what we retain, so the server needs an LLM key too. Check the Hindsight docs for current env var names.)
Used client calls (from the official Python SDK docs): `Hindsight(base_url, api_key)`, `retain(bank_id, content, context)`, `recall(bank_id, query, budget)`, `reflect(bank_id, query, budget)`; `create_bank` is called once only if the installed client has it.

## Tests
```bash
pytest                                  # isolated: Groq and Hindsight are faked
RUN_INTEGRATION=1 pytest -m integration -s   # real Groq + Hindsight round trip
```

## Behaviour you should know about
- **Honest memory.** If Hindsight fails, `memoryStatus` is `"unavailable"`, `usedMemory=false`, `memoryRetained=false`, and a `memoryMessage` explains it. Nothing is logged as retained/recalled unless Hindsight confirmed it.
- **Insights are real counts.** `stats.retained` = successful Hindsight retain calls (initial sessions + feedback outcomes), *not* Hindsight's internal fact count. `recalled` = recall calls that returned at least one memory. Nothing is estimated. Response has `"source": "live"`.
- **Linking recalled memories to sessions.** The retained text contains the session id (`ts-xxxxxxxxxxxx`). If Hindsight's extracted facts keep it, the recalled item is linked to the stored session (title, date, real status, previous solution). Otherwise it is returned as `source: "memory"`, `status: "unknown"`. Hindsight returns no similarity score, so `similarity` is always `null`.
- **One shared bank** (`HINDSIGHT_BANK_ID`). The developer id is written into the memory text, not used as a filter.
- If Groq fails, the request returns 429/503/504/502 and **nothing** is stored.

## API contract
All paths are under `/api`. Responses are camelCase. Requests accept camelCase or snake_case. Errors: `{"error": {"code", "message", "details"?}}`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health?deep=false` | status of DB, Groq, Hindsight (`deep=true` makes real calls) |
| POST | `/troubleshoot` | analyse an error |
| GET | `/history?language=&status=&order=recent\|oldest&limit=&offset=` | session list (array) |
| GET | `/history/{id}` | full session incl. chat |
| POST | `/feedback` | mark worked / didn't work |
| POST | `/chat` | follow-up question |
| GET | `/insights?include_reflection=false` | memory insights |
| GET | `/similar-errors?message=&language=&framework=` | recall only |
| GET | `/dashboard` | overview numbers |
| GET | `/knowledge-base?language=&category=&q=` | resolved issues |

### POST /troubleshoot
Request
```json
{ "language": "Java", "framework": "Spring Boot", "message": "java.lang.NullPointerException ...", "log": "optional", "developerId": "optional, default 'default-developer'" }
```
Limits: message ≤ 2000 chars, log ≤ 20000, body ≤ 100 KB (413 above).
Response 200
```json
{
  "id": "ts-3f9a1c2b7d10",
  "summary": "...", "rootCause": "Likely ...", "explanation": "...",
  "steps": ["..."], "code": {"language": "java", "caption": "...", "snippet": "..."},
  "confirmedFacts": ["..."], "confidence": "low|medium|high",
  "needsMoreInfo": false, "followUpQuestions": [],
  "similarErrors": [{"id": "...", "title": "...", "date": "ISO|null", "similarity": null, "status": "resolved|unresolved|pending|unknown", "source": "session|memory", "text": "..."}],
  "previousSolutions": [{"id": "...", "title": "...", "solution": "...", "date": "ISO"}],
  "usedMemory": true,
  "memoryStatus": "used|found_unused|none_found|unavailable",
  "memoryMessage": null,
  "memoryRetained": true
}
```
Errors: 422 validation, 413 too large, 429 Groq rate limit, 503 Groq unreachable/not configured, 504 Groq timeout, 502 invalid AI output.

### POST /feedback
```json
{ "sessionId": "ts-...", "developerId": "optional", "status": "worked | didnt_work", "comment": "optional" }
```
Also accepts the frontend's `analysisId` / `outcome` (`resolved` / `not_resolved`).
Response: `{ "ok": true, "sessionId": "...", "status": "resolved|unresolved", "memoryRetained": true, "memoryMessage": null }`. 404 unknown session, 403 other developer's session.

### POST /chat
```json
{ "sessionId": "ts-...", "message": "Why did this happen again?", "developerId": "optional" }
```
(`analysisId` accepted; `history` is ignored because the backend keeps the chat per session.)
Response: `{ "content": "markdown", "recalled": [{"id","title","date"}], "usedMemory": false, "memoryStatus": "...", "memoryMessage": null }`. `recalled` is only filled when the model actually used a memory.

### GET /insights
```json
{
  "source": "live", "memoryStatus": "available|unavailable|not_configured", "memoryMessage": null,
  "stats": {"retained": 0, "recalled": 0, "successfulSolutions": 0, "failedSolutions": 0, "reflections": 0},
  "totals": {"sessions": 0, "pending": 0},
  "categories": [{"name": "", "count": 0}], "languageSplit": [{"name": "", "count": 0}],
  "weeklyActivity": [{"label": "Mon", "retained": 0, "recalled": 0}],
  "successfulSolutions": [{"id": "", "title": "", "matches": 0, "language": ""}],
  "patterns": [{"id": "", "title": "", "detail": "", "occurrences": 0, "languages": []}],
  "preferences": [{"id": "", "label": "Remembered", "value": ""}],
  "reflection": {"text": "", "generatedAt": "ISO"} ,
  "timeline": [{"id": "", "type": "retained|recalled|successful|failed|reflected", "text": "", "time": "ISO"}]
}
```
`reflection` is `null` unless `?include_reflection=true` (runs Hindsight reflect; slower). `preferences` come from a Hindsight recall and are raw remembered facts.

## Frontend wiring
See `FRONTEND_WIRING.md`. Your frontend is not modified; only `src/services/api.js` and `.env` need small edits.
