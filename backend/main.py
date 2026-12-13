from pathlib import Path
from typing import Dict, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from core.indexing import IndexStore, load_corpus
from core.retrieval import search_boolean, search_phrase
from core.soundex import search_soundex

CORPUS_DIR = Path(__file__).resolve().parent / "corpus"

app = FastAPI(title="Quest IR Search Engine API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class BuildIndexRequest(BaseModel):
    documents: Optional[Dict[str, str]] = None


class SearchRequest(BaseModel):
    query: str
    model: str = "boolean"


store = IndexStore()
store.build(load_corpus(CORPUS_DIR))


def _ensure_built() -> None:
    if not store.is_built:
        store.build(load_corpus(CORPUS_DIR))


@app.post("/api/build-index")
def build_index_endpoint(payload: Optional[BuildIndexRequest] = None):
    corpus = payload.documents if (payload and payload.documents) else load_corpus(CORPUS_DIR)
    store.build(corpus)
    return {
        "status": "ready",
        "total_documents": len(store.documents),
        "unique_terms": len(store.inverted_index),
    }


@app.get("/api/indexes")
def get_indexes_endpoint():
    _ensure_built()
    return {
        "inverted_index": store.inverted_index,
        "positional_index": store.positional_index,
        "soundex_index": store.soundex_index,
    }


@app.post("/api/search")
def search_endpoint(payload: SearchRequest):
    _ensure_built()
    model = payload.model.lower().strip()

    if model == "boolean":
        return search_boolean(payload.query, store.documents, store.inverted_index)
    if model == "phrase":
        return search_phrase(payload.query, store.documents, store.positional_index)
    if model == "soundex":
        return search_soundex(
            payload.query,
            store.documents,
            store.inverted_index,
            store.soundex_index,
        )

    raise HTTPException(status_code=400, detail=f"Unsupported retrieval model: {payload.model}")
