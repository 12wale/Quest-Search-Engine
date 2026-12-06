# Quest — Information Retrieval & Search Engine System

Monorepo containing the **React (Vite)** frontend and **Python (FastAPI)** backend for the educational Information Retrieval & Search Engine GUI system.

## Monorepo Structure

```text
Quest/
├── frontend/                              # React (Vite) client application
│   ├── public/
│   ├── src/
│   │   ├── api/searchApi.js               # REST API client
│   │   ├── components/                    # UI components (CorpusPanel, SearchBar, StepVisualizer, IndexViewer, ResultsList)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── backend/                               # Python + FastAPI server (to be added)
├── project_definition_goal_requirements.md
├── project_structure_architecture.md
├── package.json                           # Monorepo root scripts & workspaces
└── .gitignore
```

## Getting Started

### Frontend
From the repository root:
```bash
npm install
npm run dev:frontend
```
Or directly inside `frontend/`:
```bash
cd frontend
npm install
npm run dev
```

### Backend (FastAPI)
Once the backend is placed in `backend/`:
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The Vite dev server proxies `/api/*` requests to `http://localhost:8000` by default.
