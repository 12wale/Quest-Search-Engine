# Search Engine System — Project Structure & Architecture

This document outlines the directory structure, module responsibilities, and API contract for the **React + Python (FastAPI)** Search Engine project.

---

## 1. Directory Tree

```text
search-engine-project/
├── PROJECT_OVERVIEW.md             # Project definition, goals, and requirements
├── PROJECT_STRUCTURE.md            # Project architecture and folder structure
│
├── backend/                        # Python + FastAPI Server
│   ├── corpus/                     # Sample .txt documents for indexing
│   │   ├── doc1.txt
│   │   ├── doc2.txt
│   │   └── ...
│   ├── core/                       # Core IR algorithms & logic
│   │   ├── __init__.py
│   │   ├── preprocessing.py        # Tokenization, Stop-words, Stemming (with trace)
│   │   ├── indexing.py             # Inverted Index & Positional Index builders
│   │   ├── retrieval.py            # Boolean Retrieval & Phrase Query algorithms
│   │   └── soundex.py              # Soundex code generator & Phonetic Index
│   ├── main.py                     # FastAPI entry point, API routes, & CORS config
│   └── requirements.txt            # Python dependencies (fastapi, uvicorn, nltk)
│
└── frontend/                       # React (Vite) Client Application
    ├── public/
    ├── src/
    │   ├── api/
    │   │   └── searchApi.js        # Axios/Fetch functions to communicate with FastAPI
    │   ├── components/
    │   │   ├── CorpusPanel.jsx     # Upload/load documents & trigger index build
    │   │   ├── SearchBar.jsx       # Query input + Model Selector Dropdown
    │   │   ├── StepVisualizer.jsx  # Step-by-step pipeline display (Preprocessing -> Match)
    │   │   ├── IndexViewer.jsx     # Interactive tables for Inverted/Positional/Soundex indexes
    │   │   └── ResultsList.jsx     # Matching documents with highlighted text snippets
    │   ├── App.jsx                 # Main layout & state management
    │   ├── main.jsx                # React DOM entry point
    │   └── index.css               # Global styles
    ├── package.json
    └── vite.config.js
```

---

## 2. Backend Module Responsibilities

| File | Responsibility |
| :--- | :--- |
| `core/preprocessing.py` | Cleans text and returns intermediate outputs after each step (tokens, without stop-words, stemmed) so the UI can display them step-by-step. |
| `core/indexing.py` | Reads files from `corpus/`, runs preprocessing, and constructs both the **Inverted Index** and **Positional Index**. |
| `core/retrieval.py` | Implements **Boolean Query** parsing/evaluation (`AND`, `OR`, `NOT`) and **Phrase Query** positional intersection, returning execution logs alongside results. |
| `core/soundex.py` | Implements the **Soundex** encoding rules from scratch, builds a `code -> [terms]` index, and handles phonetic lookups. |
| `main.py` | Exposes REST API endpoints and enables CORS so the React frontend can communicate with the Python backend. |

---

## 3. REST API Contract

### 1. Build / Rebuild Indexes
* **Endpoint:** `POST /api/build-index`
* **Description:** Processes all documents in the corpus and builds the Inverted, Positional, and Soundex indexes.
* **Response:** Summary statistics (total documents, unique terms, build status).

### 2. View Constructed Indexes
* **Endpoint:** `GET /api/indexes`
* **Description:** Returns the full Inverted Index, Positional Index, and Soundex Index in JSON format for display in the `IndexViewer` component.

### 3. Execute Search Query
* **Endpoint:** `POST /api/search`
* **Request Body:**
  ```json
  {
    "query": "information AND retrieval",
    "model": "boolean"
  }
  ```
  *(Supported `model` values: `"boolean"`, `"phrase"`, `"soundex"`)*
* **Response Body:**
  ```json
  {
    "model": "boolean",
    "steps": {
      "raw_query": "information AND retrieval",
      "tokens": ["information", "and", "retrieval"],
      "after_stopwords": ["information", "AND", "retrieval"],
      "stemmed_terms": ["inform", "AND", "retriev"],
      "postings_retrieved": {
        "inform": ["doc1.txt", "doc2.txt"],
        "retriev": ["doc1.txt", "doc4.txt"]
      },
      "operation_trace": "Intersection(['doc1.txt', 'doc2.txt'], ['doc1.txt', 'doc4.txt']) -> ['doc1.txt']"
    },
    "results": [
      {
        "doc_id": "doc1.txt",
        "snippet": "...fundamental concepts of information retrieval systems..."
      }
    ]
  }
  ```

---

## 4. Development Roadmap
1. **Phase 1 (Backend Core):** Implement `preprocessing.py`, `indexing.py`, `retrieval.py`, and `soundex.py` and test them locally.
2. **Phase 2 (API Layer):** Wrap the core logic in `main.py` using FastAPI and verify endpoints via Swagger UI (`/docs`).
3. **Phase 3 (Frontend UI):** Initialize React with Vite, build the search bar with the model dropdown, and connect it to the backend.
4. **Phase 4 (Visualization & Polish):** Build the `StepVisualizer` and `IndexViewer` components to clearly present the step-by-step execution.