import re
from collections import defaultdict
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from nltk.stem import PorterStemmer

app = FastAPI(title="Quest IR Search Engine API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

stemmer = PorterStemmer()

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
    "has", "he", "in", "is", "it", "its", "of", "on", "that", "the",
    "to", "was", "were", "will", "with", "this", "these", "those"
}

DEFAULT_CORPUS: Dict[str, str] = {
    "D1": "Information retrieval is the science of searching for information in a document and indexing text efficiently.",
    "D2": "A modern search engine uses an inverted index and positional index to answer boolean queries and phrase queries fast.",
    "D3": "Fools rush in where angels fear to tread, a classic proverb used in positional indexing tests.",
    "D4": "Phonetic algorithms like Soundex match similar sounding names such as Smith, Smyth, Robert, Rupert, and Ashcraft.",
    "D5": "Text preprocessing includes tokenization, case folding, stop word removal, and Porter stemming to normalize terms.",
    "D6": "Boolean retrieval models combine posting lists using logical operators AND, OR, and NOT to filter matching documents.",
    "D7": "Robert Smith and Ashcraft collaborated on an information retrieval system for phonetic name matching."
}


class BuildIndexRequest(BaseModel):
    documents: Optional[Dict[str, str]] = None


class SearchRequest(BaseModel):
    query: str
    model: str = "boolean"


class QuestSearchEngine:
    def __init__(self):
        self.documents: Dict[str, str] = {}
        self.inverted_index: Dict[str, List[str]] = {}
        self.positional_index: Dict[str, Dict[str, List[int]]] = {}
        self.soundex_index: Dict[str, List[str]] = {}
        self.is_built: bool = False

    def tokenize(self, text: str) -> List[str]:
        return re.findall(r"[a-zA-Z0-9]+", text.lower())

    def preprocess_tokens(self, text: str) -> List[str]:
        tokens = self.tokenize(text)
        filtered = [t for t in tokens if t not in STOP_WORDS]
        return [stemmer.stem(t) for t in filtered]

    def soundex(self, word: str) -> str:
        word = re.sub(r"[^a-zA-Z]", "", word).upper()
        if not word:
            return ""
        first_letter = word[0]
        mapping = {
            "B": "1", "F": "1", "P": "1", "V": "1",
            "C": "2", "G": "2", "J": "2", "K": "2", "Q": "2", "S": "2", "X": "2", "Z": "2",
            "D": "3", "T": "3",
            "L": "4",
            "M": "5", "N": "5",
            "R": "6"
        }
        encoded = [first_letter]
        prev_code = mapping.get(first_letter, "")

        for char in word[1:]:
            if char in ("H", "W"):
                continue
            code = mapping.get(char, "")
            if code and code != prev_code:
                encoded.append(code)
            prev_code = code if char not in ("A", "E", "I", "O", "U", "Y") else ""

        result = "".join(encoded)[:4]
        return result.ljust(4, "0")

    def build_indexes(self, corpus: Dict[str, str]):
        self.documents = corpus
        inv_temp = defaultdict(set)
        pos_temp = defaultdict(lambda: defaultdict(list))
        sndx_temp = defaultdict(set)

        for doc_id, text in corpus.items():
            raw_tokens = self.tokenize(text)
            for pos, token in enumerate(raw_tokens):
                if token not in STOP_WORDS and token.isalpha():
                    code = self.soundex(token)
                    if code:
                        sndx_temp[code].add(token)

                if token not in STOP_WORDS:
                    stemmed = stemmer.stem(token)
                    inv_temp[stemmed].add(doc_id)
                    pos_temp[stemmed][doc_id].append(pos)

        self.inverted_index = {term: sorted(list(docs)) for term, docs in sorted(inv_temp.items())}
        self.positional_index = {
            term: {doc: positions for doc, positions in sorted(docs.items())}
            for term, docs in sorted(pos_temp.items())
        }
        self.soundex_index = {code: sorted(list(words)) for code, words in sorted(sndx_temp.items())}
        self.is_built = True

    def search_boolean(self, query: str) -> Dict[str, Any]:
        all_docs = set(self.documents.keys())
        tokens = re.findall(r"[a-zA-Z0-9]+", query)
        stemmed_terms: List[str] = []
        postings_retrieved: Dict[str, List[str]] = {}
        trace_parts: List[str] = []

        current_docs: Optional[set] = None
        pending_op = "AND"
        negate_next = False

        for tok in tokens:
            upper_tok = tok.upper()
            if upper_tok in ("AND", "OR"):
                pending_op = upper_tok
                trace_parts.append(upper_tok)
            elif upper_tok == "NOT":
                negate_next = True
                trace_parts.append("NOT")
            else:
                low = tok.lower()
                if low in STOP_WORDS:
                    continue
                stemmed = stemmer.stem(low)
                stemmed_terms.append(stemmed)
                docs = set(self.inverted_index.get(stemmed, []))
                postings_retrieved[stemmed] = sorted(list(docs))

                if negate_next:
                    docs = all_docs - docs
                    trace_parts.append(f"(All - {stemmed}:{sorted(list(docs))})")
                    negate_next = False
                else:
                    trace_parts.append(f"{stemmed}:{sorted(list(docs))}")

                if current_docs is None:
                    current_docs = docs
                elif pending_op == "AND":
                    current_docs = current_docs & docs
                elif pending_op == "OR":
                    current_docs = current_docs | docs

        matched = sorted(list(current_docs)) if current_docs is not None else []
        operation_trace = " ".join(trace_parts) + f" => {matched}" if trace_parts else "No valid terms"

        return {
            "steps": {
                "raw_query": query,
                "stemmed_terms": stemmed_terms,
                "operation_trace": operation_trace,
                "postings_retrieved": postings_retrieved,
            },
            "results": [{"doc_id": d, "snippet": self.documents[d]} for d in matched],
        }

    def search_phrase(self, query: str) -> Dict[str, Any]:
        cleaned = query.replace('"', "").replace("'", "")
        raw_tokens = self.tokenize(cleaned)

        indexed_query_terms: List[tuple[int, str]] = []
        for idx, tok in enumerate(raw_tokens):
            if tok not in STOP_WORDS:
                indexed_query_terms.append((idx, stemmer.stem(tok)))

        stemmed_terms = [term for _, term in indexed_query_terms]
        postings_retrieved = {
            term: self.positional_index.get(term, {}) for term in stemmed_terms
        }

        if not indexed_query_terms:
            return {
                "steps": {
                    "raw_query": query,
                    "stemmed_terms": [],
                    "operation_trace": "No searchable terms after stop-word removal",
                    "postings_retrieved": {},
                },
                "results": [],
            }

        first_offset, first_term = indexed_query_terms[0]
        candidate_docs = set(self.positional_index.get(first_term, {}).keys())
        for _, term in indexed_query_terms[1:]:
            candidate_docs &= set(self.positional_index.get(term, {}).keys())

        matched_docs: List[str] = []
        for doc_id in sorted(candidate_docs):
            first_positions = self.positional_index[first_term][doc_id]
            for start_pos in first_positions:
                if all(
                    (start_pos + (offset - first_offset)) in self.positional_index[term][doc_id]
                    for offset, term in indexed_query_terms[1:]
                ):
                    matched_docs.append(doc_id)
                    break

        trace = (
            f"Positional check on {stemmed_terms} across candidate docs {sorted(list(candidate_docs))} => {matched_docs}"
        )

        return {
            "steps": {
                "raw_query": query,
                "stemmed_terms": stemmed_terms,
                "operation_trace": trace,
                "postings_retrieved": postings_retrieved,
            },
            "results": [{"doc_id": d, "snippet": self.documents[d]} for d in matched_docs],
        }

    def search_soundex(self, query: str) -> Dict[str, Any]:
        tokens = [t for t in self.tokenize(query) if t.isalpha()]
        codes = [self.soundex(t) for t in tokens]
        matched_terms: List[str] = []
        postings_retrieved: Dict[str, List[str]] = {}
        matched_docs_set = set()

        for code in codes:
            similar_words = self.soundex_index.get(code, [])
            postings_retrieved[code] = similar_words
            matched_terms.extend(similar_words)
            for word in similar_words:
                stemmed = stemmer.stem(word)
                matched_docs_set.update(self.inverted_index.get(stemmed, []))

        matched_terms = list(dict.fromkeys(matched_terms))
        matched_docs = sorted(list(matched_docs_set))
        trace = f"Soundex codes {codes} -> matched terms {matched_terms} => {matched_docs}"

        return {
            "steps": {
                "raw_query": query,
                "stemmed_terms": codes,
                "operation_trace": trace,
                "postings_retrieved": postings_retrieved,
            },
            "results": [{"doc_id": d, "snippet": self.documents[d]} for d in matched_docs],
        }


engine = QuestSearchEngine()
engine.build_indexes(DEFAULT_CORPUS)


@app.post("/api/build-index")
def build_index_endpoint(payload: Optional[BuildIndexRequest] = None):
    corpus = payload.documents if (payload and payload.documents) else DEFAULT_CORPUS
    engine.build_indexes(corpus)
    return {
        "status": "ready",
        "total_documents": len(engine.documents),
        "unique_terms": len(engine.inverted_index),
    }


@app.get("/api/indexes")
def get_indexes_endpoint():
    if not engine.is_built:
        engine.build_indexes(DEFAULT_CORPUS)
    return {
        "inverted_index": engine.inverted_index,
        "positional_index": engine.positional_index,
        "soundex_index": engine.soundex_index,
    }


@app.post("/api/search")
def search_endpoint(payload: SearchRequest):
    if not engine.is_built:
        engine.build_indexes(DEFAULT_CORPUS)

    model = payload.model.lower().strip()
    if model == "boolean":
        return engine.search_boolean(payload.query)
    elif model == "phrase":
        return engine.search_phrase(payload.query)
    elif model == "soundex":
        return engine.search_soundex(payload.query)
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported retrieval model: {payload.model}")
