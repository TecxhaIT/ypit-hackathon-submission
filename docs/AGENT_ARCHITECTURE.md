# Agent Architecture

This monolith includes:

* `api/` — Express backend exposing AI agent endpoints and the tool registry.
* `frontend/` — Vue 3 frontend with a basic chat UI.

The backend uses:

* `AIService.mjs` for LangChain/OpenAI integration.
* `services/tools` for the tool registry, including agent tools like `search_students`.
* `controllers/aiTools.js` for the `/report-agent` and `/report-agent/stream` endpoints.

The frontend sends user messages to the backend via `/api/report-agent`, and renders AI assistant replies in a chat interface.
