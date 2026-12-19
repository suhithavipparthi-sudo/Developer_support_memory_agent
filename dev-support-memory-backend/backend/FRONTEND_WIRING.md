# Connecting your React frontend (2 small edits)

The backend responses already use the shapes in `src/data/mockData.js`, so only the endpoint paths change.

## 1. `.env`
```
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCK=false
```

## 2. `src/services/api.js` – replace the `ENDPOINTS` block
```js
export const ENDPOINTS = {
  submitError: { method: 'post', url: '/api/troubleshoot' },
  history: { method: 'get', url: '/api/history' },
  similarErrors: { method: 'get', url: '/api/similar-errors' },
  feedback: { method: 'post', url: '/api/feedback' },
  memoryInsights: { method: 'get', url: '/api/insights' },
  chat: { method: 'post', url: '/api/chat' },
  dashboard: { method: 'get', url: '/api/dashboard' },
  knowledgeBase: { method: 'get', url: '/api/knowledge-base' },
};
```
and change two adapters:
```js
similarErrors: { toRequest: (query) => ({ params: query }), fromResponse: (d) => d.similarErrors },
memoryInsights: { toRequest: () => ({}), fromResponse: (d) => d },   // unchanged
```

## Optional UI tweaks (live data is honest about what Hindsight returns)
- `ErrorResult.jsx`: Hindsight gives no similarity score, so `similarity` is `null`. Render the "% match" badge only when `e.similarity != null`, and guard `formatDate(e.date)` when `e.date` is `null`.
- `ErrorResult.jsx`: show `result.memoryMessage` (e.g. "Memory is temporarily unavailable") when `result.memoryStatus === 'unavailable'`, and use `result.memoryRetained` instead of assuming the session was saved.
- Show `result.needsMoreInfo` / `result.followUpQuestions` when the model asks for more detail.
- Memory Insights: remove the "Demo data" badge when the response has `source: "live"`; add a "Reflect" button that calls `/api/insights?include_reflection=true` and shows `reflection.text`.
- History status can be `pending` (no feedback yet); the current table labels anything not `resolved` as "Unresolved".
