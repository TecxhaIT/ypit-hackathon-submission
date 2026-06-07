# School Agent Monolith Submission

## Overview
This repository contains a **stand‑alone monolith** that showcases the AI agent features of the original `schoolManagementV.1.0` project.  It includes only the backend endpoints, services, models, and the frontend UI that are required for the agent system to run, making it lightweight and easy to evaluate for a hackathon.

The project is organized as a classic monolith with two main parts:

* **api/** – Express server, LangChain/AI integration, tool registry, and the minimal database models used by the agent.
* **frontend/** – Vue 3 application that provides the agent chat UI and related components.

Both sides can be started independently or together using the root scripts.

## Features
* Role‑based tool registry (student, parent, teacher, admin)
* Context enrichment from authenticated user
* AI provider integration (Groq, OpenAI, DeepSeek, OpenRouter, GitHub Models)
* Real‑time updates via Socket.io
* Full UI for chatting with the agent, uploading files, and voice interaction

## Quick Start
```bash
# Clone the repo (or copy the folder)
git clone <repo‑url>
cd school-agent-monolith

# Install dependencies for both parts
npm run install

# Set up environment variables (see docs/SETUP.md)
cp api/.env.example api/.env
cp frontend/.env.example frontend/.env

# Run the backend and frontend (in separate terminals)
npm run dev:api
npm run dev:frontend
```

Open `http://localhost:5173` (default Vite dev server) and start chatting with the agent.

## Documentation
* **docs/SETUP.md** – Detailed installation, environment configuration, and database migration steps.
* **docs/AGENT_ARCHITECTURE.md** – Explanation of the AI service, tool registry, and front‑end state flow.

---
*This submission contains only the agent‑related code; other school‑management features have been omitted for brevity.*
