import re
from typing import Any, Dict, List, Optional, Tuple

from core.preprocessing import STOP_WORDS, extract_snippet, stem_word, tokenize


def _combine_sets(current: Optional[set], incoming: set, operator: str) -> set:
    if current is None:
        return incoming
    if operator == "OR":
        return current | incoming
    return current & incoming


def search_boolean(
    query: str,
    documents: Dict[str, str],
    inverted_index: Dict[str, List[str]],
) -> Dict[str, Any]:
    """Evaluate a Boolean query (AND, OR, NOT) using Inverted Index postings lists."""
    all_docs = set(documents.keys())
    tokens = re.findall(r"[a-zA-Z0-9]+", query)

    stemmed_terms: List[str] = []
    snippet_keywords: List[str] = []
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
            continue
        if upper_tok == "NOT":
            negate_next = True
            trace_parts.append("NOT")
            continue

        low = tok.lower()
        if low in STOP_WORDS:
            continue

        snippet_keywords.append(low)
        stemmed = stem_word(low)
        stemmed_terms.append(stemmed)

        docs = set(inverted_index.get(stemmed, []))
        postings_retrieved[stemmed] = sorted(docs)

        if negate_next:
            docs = all_docs - docs
            trace_parts.append(f"(All - {stemmed}:{sorted(docs)})")
            negate_next = False
        else:
            trace_parts.append(f"{stemmed}:{sorted(docs)}")

        current_docs = _combine_sets(current_docs, docs, pending_op)

    matched = sorted(current_docs) if current_docs is not None else []
    operation_trace = " ".join(trace_parts) + f" => {matched}" if trace_parts else "No valid terms"

    return {
        "steps": {
            "raw_query": query,
            "stemmed_terms": stemmed_terms,
            "operation_trace": operation_trace,
            "postings_retrieved": postings_retrieved,
        },
        "results": [
            {"doc_id": doc_id, "snippet": extract_snippet(documents[doc_id], snippet_keywords)}
            for doc_id in matched
        ],
    }


def _phrase_matches_doc(
    indexed_terms: List[Tuple[int, str]],
    positional_index: Dict[str, Dict[str, List[int]]],
    doc_id: str,
) -> bool:
    first_offset, first_term = indexed_terms[0]
    for start_pos in positional_index[first_term][doc_id]:
        if all(
            (start_pos + (offset - first_offset)) in positional_index[term][doc_id]
            for offset, term in indexed_terms[1:]
        ):
            return True
    return False


def search_phrase(
    query: str,
    documents: Dict[str, str],
    positional_index: Dict[str, Dict[str, List[int]]],
) -> Dict[str, Any]:
    """Evaluate an exact phrase query using Positional Index token offsets."""
    cleaned = query.replace('"', "").replace("'", "")
    raw_tokens = tokenize(cleaned)

    indexed_terms: List[Tuple[int, str]] = [
        (idx, stem_word(tok))
        for idx, tok in enumerate(raw_tokens)
        if tok not in STOP_WORDS
    ]
    stemmed_terms = [term for _, term in indexed_terms]
    postings_retrieved = {term: positional_index.get(term, {}) for term in stemmed_terms}

    if not indexed_terms:
        return {
            "steps": {
                "raw_query": query,
                "stemmed_terms": [],
                "operation_trace": "No searchable terms after stop-word removal",
                "postings_retrieved": {},
            },
            "results": [],
        }

    candidate_docs = set(positional_index.get(indexed_terms[0][1], {}).keys())
    for _, term in indexed_terms[1:]:
        candidate_docs &= set(positional_index.get(term, {}).keys())

    matched_docs = [
        doc_id
        for doc_id in sorted(candidate_docs)
        if _phrase_matches_doc(indexed_terms, positional_index, doc_id)
    ]
    trace = (
        f"Positional check on {stemmed_terms} across candidate docs {sorted(candidate_docs)} => {matched_docs}"
    )

    return {
        "steps": {
            "raw_query": query,
            "stemmed_terms": stemmed_terms,
            "operation_trace": trace,
            "postings_retrieved": postings_retrieved,
        },
        "results": [
            {"doc_id": doc_id, "snippet": extract_snippet(documents[doc_id], [cleaned] + raw_tokens)}
            for doc_id in matched_docs
        ],
    }
