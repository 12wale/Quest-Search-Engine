from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List

from core.preprocessing import STOP_WORDS, stem_word, tokenize
from core.soundex import build_soundex_index

DEFAULT_CORPUS: Dict[str, str] = {
    "D1": "Information retrieval is the science of searching for information in a document and indexing text efficiently.",
    "D2": "A modern search engine uses an inverted index and positional index to answer boolean queries and phrase queries fast.",
    "D3": "Fools rush in where angels fear to tread, a classic proverb used in positional indexing tests.",
    "D4": "Phonetic algorithms like Soundex match similar sounding names such as Smith, Smyth, Robert, Rupert, and Ashcraft.",
}


@dataclass
class IndexStore:
    """Holds the active document corpus and constructed search indexes."""

    documents: Dict[str, str] = field(default_factory=dict)
    inverted_index: Dict[str, List[str]] = field(default_factory=dict)
    positional_index: Dict[str, Dict[str, List[int]]] = field(default_factory=dict)
    soundex_index: Dict[str, List[str]] = field(default_factory=dict)
    is_built: bool = False

    def build(self, corpus: Dict[str, str]) -> None:
        """Preprocess corpus documents and populate Inverted, Positional, and Soundex indexes."""
        self.documents = corpus
        inv_temp = defaultdict(set)
        pos_temp = defaultdict(lambda: defaultdict(list))

        for doc_id, text in corpus.items():
            for pos, token in enumerate(tokenize(text)):
                if token in STOP_WORDS:
                    continue
                stemmed = stem_word(token)
                inv_temp[stemmed].add(doc_id)
                pos_temp[stemmed][doc_id].append(pos)

        self.inverted_index = {term: sorted(docs) for term, docs in sorted(inv_temp.items())}
        self.positional_index = {
            term: dict(sorted(docs.items()))
            for term, docs in sorted(pos_temp.items())
        }
        self.soundex_index = build_soundex_index(corpus)
        self.is_built = True


def load_corpus(corpus_dir: Path) -> Dict[str, str]:
    """Load all non-empty .txt files from corpus_dir, falling back to DEFAULT_CORPUS."""
    if corpus_dir.exists() and corpus_dir.is_dir():
        files = sorted(corpus_dir.glob("*.txt"))
        loaded = {
            f.name: content
            for f in files
            if (content := f.read_text(encoding="utf-8").strip())
        }
        if loaded:
            return loaded
    return DEFAULT_CORPUS
