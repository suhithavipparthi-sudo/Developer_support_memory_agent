# Developer Support Memory Agent: frontend

React + Vite + Tailwind dashboard for troubleshooting programming errors with a persistent memory (Hindsight).
This repository contains the **frontend only**. It runs on demo data until the FastAPI backend is connected.

## Run

```bash
npm install
cp .env.example .env     # already created for you in the zip
npm run dev              # http://localhost:5173
npm run build            # production build into dist/
```

## Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI backend |
| `VITE_USE_MOCK` | `true` | `true` uses demo data. Set to `false` to call the backend |

## Demo data vs live data

All sample data lives in `src/data/mockData.js`. Every API function in `src/services/api.js` returns `{ data, isDemo }`.
Pages show a **Demo data** badge whenever `isDemo` is true, and the Memory Insights page shows a banner saying its numbers are
not read from Hindsight. With `VITE_USE_MOCK=false` the badges disappear and live responses are shown.

## Connecting the backend

Everything the backend developer needs to change is in `src/services/api.js`:

1. `ENDPOINTS`: paths and HTTP methods. These are placeholders (`/TODO/...`), not a real contract.
2. `adapters`: per-function `toRequest` and `fromResponse` mappers. They pass data through unchanged today.
   Map the real request and response shapes to the UI shapes documented in `src/data/mockData.js`.

| Function | Used by |
| --- | --- |
| `submitError` | Troubleshoot page |
| `getHistory` | Dashboard, Error History |
| `getSimilarErrors` | Not yet used by a page. Ready for the backend |
| `sendFeedback` | "It worked / Still failing" buttons |
| `getMemoryInsights` | Memory Insights, Dashboard |
| `getChatResponse` | Chat interface |
| `getDashboard`, `getKnowledgeBase` | Dashboard, Knowledge Base |

## Structure

```
src/
  components/  Sidebar, Navbar, StatCard, ErrorForm, ErrorResult, ChatInterface,
               ErrorHistoryTable, MemoryChart, LoadingSpinner, ui (shared pieces)
  pages/       Dashboard, Troubleshoot, ErrorHistory, MemoryInsights, KnowledgeBase, Settings
  services/    api.js
  data/        mockData.js
  hooks/       useApi.js
  context/     AppContext.jsx (theme and settings, saved in localStorage)
```
