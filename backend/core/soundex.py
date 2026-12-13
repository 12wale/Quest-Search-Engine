import re
from collections import defaultdict
from typing import Any, Dict, List

from core.preprocessing import STOP_WORDS, extract_snippet, stem_word, tokenize

_SOUNDEX_MAP = {
    "B": "1", "F": "1", "P": "1", "V": "1",
    "C": "2", "G": "2", "J": "2", "K": "2", "Q": "2", "S": "2", "X": "2", "Z": "2",
    "D": "3", "T": "3",
    "L": "4",
    "M": "5", "N": "5",
    "R": "6",
}


def soundex_code(word: str) -> str:
    """Compute the 4-character American Soundex code for an alphabetic word."""
    clean = re.sub(r"[^a-zA-Z]", "", word).upper()
    if not clean:
        return ""

    first_letter = clean[0]
    encoded = [first_letter]
    prev_code = _SOUNDEX_MAP.get(first_letter, "")

    for char in clean[1:]:
        if char in ("H", "W"):
            continue
        code = _SOUNDEX_MAP.get(char, "")
        if code and code != prev_code:
            encoded.append(code)
        prev_code = code if char not in ("A", "E", "I", "O", "U", "Y") else ""

    return "".join(encoded)[:4].ljust(4, "0")


def build_soundex_index(documents: Dict[str, str]) -> Dict[str, List[str]]:
    """Map each 4-character Soundex code to sorted unique non-stop-word terms."""
    buckets = defaultdict(set)
    for text in documents.values():
        for token in tokenize(text):
            if token not in STOP_WORDS and token.isalpha():
                code = soundex_code(token)
                if code:
                    buckets[code].add(token)

    return {code: sorted(words) for code, words in sorted(buckets.items())}


def search_soundex(
    query: str,
    documents: Dict[str, str],
    inverted_index: Dict[str, List[str]],
    soundex_index: Dict[str, List[str]],
) -> Dict[str, Any]:
    """Retrieve documents containing terms phonetically matching the query."""
    tokens = [t for t in tokenize(query) if t.isalpha()]
    codes = [soundex_code(t) for t in tokens]

    matched_terms: List[str] = []
    postings_retrieved: Dict[str, List[str]] = {}
    matched_docs_set = set()

    for code in codes:
        similar_words = soundex_index.get(code, [])
        postings_retrieved[code] = similar_words
        matched_terms.extend(similar_words)
        for word in similar_words:
            matched_docs_set.update(inverted_index.get(stem_word(word), []))

    matched_terms = list(dict.fromkeys(matched_terms))
    matched_docs = sorted(matched_docs_set)
    trace = f"Soundex codes {codes} -> matched terms {matched_terms} => {matched_docs}"

    return {
        "steps": {
            "raw_query": query,
            "stemmed_terms": codes,
            "operation_trace": trace,
            "postings_retrieved": postings_retrieved,
        },
        "results": [
            {"doc_id": doc_id, "snippet": extract_snippet(documents[doc_id], matched_terms)}
            for doc_id in matched_docs
        ],
    }
