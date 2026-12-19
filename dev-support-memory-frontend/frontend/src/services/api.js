import axios from 'axios';
import {
  errorHistory,
  dashboardStats,
  knowledgeBase,
  memoryInsights,
  buildMockAnalysis,
  buildMockChatReply,
} from '../data/mockData';

/**
 * API service layer
 * ---------------------------------------------------------------------------
 * The backend contract has not been agreed yet, so nothing here is final.
 * Everything the backend developer needs to change lives in this file:
 *
 *   1. ENDPOINTS  - paths and HTTP methods (all PLACEHOLDERS)
 *   2. adapters   - map UI shape <-> backend shape (currently pass-through)
 *
 * The UI shapes are documented by the objects in src/data/mockData.js.
 *
 * Every function resolves to `{ data, isDemo }`. `isDemo` is true when the data
 * came from mockData.js, so the UI can label it as demo data and never present
 * it as live Hindsight output.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/** Demo mode is on unless VITE_USE_MOCK is explicitly set to "false". */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

/** PLACEHOLDER endpoints. Replace with the real paths from the API specification. */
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

/**
 * Adapters. `toRequest` builds the request config (params or body) from UI input.
 * `fromResponse` converts the backend payload to the UI shape. Both are identity
 * functions until the contract exists.
 */
const adapters = {
  submitError: { toRequest: (form) => ({ data: form }), fromResponse: (d) => d },
  history: { toRequest: (filters) => ({ params: filters }), fromResponse: (d) => d },
  similarErrors: { toRequest: (query) => ({ params: query }), fromResponse: (d) => d },
  feedback: { toRequest: (payload) => ({ data: payload }), fromResponse: (d) => d },
  memoryInsights: { toRequest: () => ({}), fromResponse: (d) => d },
  chat: { toRequest: (payload) => ({ data: payload }), fromResponse: (d) => d },
  dashboard: { toRequest: () => ({}), fromResponse: (d) => d },
  knowledgeBase: { toRequest: (filters) => ({ params: filters }), fromResponse: (d) => d },
};

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));

async function call(name, input, mockFn, delay) {
  if (USE_MOCK) {
    await wait(delay);
    return { data: await mockFn(input), isDemo: true };
  }
  const { method, url } = ENDPOINTS[name];
  const adapter = adapters[name];
  const res = await http.request({ method, url, ...adapter.toRequest(input) });
  return { data: adapter.fromResponse(res.data), isDemo: false };
}

/** Turn an Axios or generic error into a message that can be shown to the user. */
export function getErrorMessage(err) {
  if (axios.isAxiosError(err)) {
    if (!err.response) return `Cannot reach the backend at ${API_BASE_URL}. Check that it is running and that CORS allows this origin.`;
    return `The backend returned ${err.response.status}. Check the API path and the request body.`;
  }
  return err?.message || 'Something went wrong. Try again.';
}

/* ----------------------------- Public functions ----------------------------- */

/** Submit an error for analysis. input: { language, framework, message, log } */
export const submitError = (input) => call('submitError', input, buildMockAnalysis, 1600);

/** Retrieve troubleshooting history. filters: { language, status, order } (optional) */
export const getHistory = (filters = {}) => call('history', filters, () => errorHistory);

/** Retrieve errors similar to a query. query: { message, language } */
export const getSimilarErrors = (query = {}) =>
  call('similarErrors', query, () => buildMockAnalysis({ language: '', framework: '', message: query.message || '' }).similarErrors, 500);

/** Send feedback on a result. payload: { analysisId, outcome: 'resolved' | 'not_resolved' } */
export const sendFeedback = (payload) => call('feedback', payload, () => ({ ok: true }), 500);

/** Retrieve memory insights. */
export const getMemoryInsights = () => call('memoryInsights', undefined, () => memoryInsights);

/** Retrieve a chat response. payload: { analysisId, message, history } */
export const getChatResponse = (payload) => call('chat', payload, (p) => buildMockChatReply(p.message), 1200);

/** Dashboard overview numbers. */
export const getDashboard = () => call('dashboard', undefined, () => dashboardStats, 500);

/** Knowledge base entries. */
export const getKnowledgeBase = (filters = {}) => call('knowledgeBase', filters, () => knowledgeBase, 500);
