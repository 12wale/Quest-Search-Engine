import re
from typing import List
from nltk.stem import PorterStemmer

_stemmer = PorterStemmer()

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
    "has", "he", "in", "is", "it", "its", "of", "on", "that", "the",
    "to", "was", "were", "will", "with", "this", "these", "those",
}


def tokenize(text: str) -> List[str]:
    """Split text into lowercase alphanumeric tokens."""
    return re.findall(r"[a-zA-Z0-9]+", text.lower())


def stem_word(word: str) -> str:
    """Return the Porter stem for a single word."""
    return _stemmer.stem(word.lower())


def preprocess_tokens(text: str) -> List[str]:
    """Tokenize text, remove stop words, and stem remaining terms."""
    return [stem_word(tok) for tok in tokenize(text) if tok not in STOP_WORDS]


def extract_snippet(text: str, keywords: List[str], max_len: int = 240) -> str:
    """Extract a short, readable excerpt centered around the first matched keyword."""
    clean_text = re.sub(r"\s+", " ", text).strip()
    if len(clean_text) <= max_len:
        return clean_text

    lower_text = clean_text.lower()
    match_pos = next(
        (lower_text.find(kw.lower()) for kw in keywords if kw and kw.lower() in lower_text),
        -1,
    )

    if match_pos == -1:
        return clean_text[:max_len].rsplit(" ", 1)[0] + "..."

    start = max(0, match_pos - 70)
    end = min(len(clean_text), start + max_len)
    if start > 0:
        space_idx = clean_text.find(" ", start)
        if 0 <= space_idx < match_pos:
            start = space_idx + 1

    snippet = clean_text[start:end].strip()
    if start > 0:
        snippet = "..." + snippet
    if end < len(clean_text):
        snippet = snippet.rsplit(" ", 1)[0] + "..."
    return snippet
