# Search Engine System — Project Definition & Requirements

## 1. Project Definition
This project is an educational **Information Retrieval (IR) & Search Engine GUI System** designed to demonstrate, visualize, and apply the fundamental indexing, text processing, and retrieval mechanisms used in modern search engines. 

Rather than acting as a black box that only returns final search results, the system exposes the **step-by-step execution pipeline**—showing how raw documents and user queries are processed, indexed, matched, and retrieved.

---

## 2. Project Goal
To build an interactive web-based application (using **React** for the frontend and **Python/FastAPI** for the backend) that allows users to:
1. Load a corpus of text documents and construct core search indexes.
2. Select different retrieval models via a dropdown menu.
3. Execute queries and inspect the **step-by-step construction and retrieval trace** in real time.

---

## 3. Core Functional Requirements

### Step 1: Text Preprocessing (Documents & Queries)
All input documents in the corpus and incoming user queries must pass through a standardized text normalization pipeline:
* **Tokenization:** Splitting raw text into individual tokens, converting text to lowercase, and removing punctuation/special characters.
* **Stop-word Removal:** Filtering out high-frequency, low-information words (e.g., *the, is, in, at, of*).
* **Stemming:** Reducing inflected or derived words to their root/stem form (e.g., *playing, played* $\rightarrow$ *play*) using an algorithm such as the **Porter Stemmer**.

### Step 2: Index Construction
Build and maintain two primary indexing structures from the preprocessed corpus:
* **Inverted Index:** Maps each unique term to a sorted postings list of Document IDs in which the term appears.
  * *Example:* `search -> [Doc1, Doc3, Doc5]`
* **Positional Index:** Extends the inverted index by storing the exact positions (offsets) where each term occurs within each document.
  * *Example:* `search -> {Doc1: [2, 15], Doc3: [5]}`

### Step 3: Retrieval Models
Implement algorithms to process user queries against the constructed indexes:
* **Boolean Retrieval:** Supports logical operators (`AND`, `OR`, `NOT`) using set operations (intersection, union, difference) on the Inverted Index postings lists.
* **Phrase Queries:** Supports exact multi-word phrase matching (e.g., `"information retrieval"`) using the Positional Index to verify that terms appear consecutively in the same document.

### Step 4: Phonetic Search (Soundex Algorithm)
Implement the **Soundex** algorithm to retrieve phonetically similar terms regardless of minor spelling variations:
* Generate a 4-character Soundex code (1 letter + 3 digits) for every unique term in the corpus and store them in a Soundex Index.
* When a user submits a query, compute its Soundex code and retrieve all terms (and corresponding documents) sharing the same phonetic code.

---

## 4. Expected Output & GUI Requirements
The web interface must provide:
* **Corpus Management:** Ability to load/view the document corpus and trigger index construction.
* **Model Selection Dropdown:** A dropdown menu allowing the user to switch between:
  1. `Boolean Retrieval`
  2. `Phrase Query`
  3. `Phonetic Search (Soundex)`
* **Step-by-Step Visualizer:** A clear, interactive breakdown displaying:
  * Query preprocessing stages (Raw $\rightarrow$ Tokens $\rightarrow$ Stop-word Removal $\rightarrow$ Stemming).
  * Retrieved postings lists / positional intersections / Soundex code generation.
  * Final matching documents with highlighted snippets.
* **Index Inspector:** Dedicated views/tables to inspect the generated Inverted Index, Positional Index, and Soundex Index.

---

## 5. Technology Stack
* **Frontend:** React (Vite), Tailwind CSS (or standard CSS), Axios/Fetch API.
* **Backend:** Python 3.10+, FastAPI, Uvicorn.
* **NLP Libraries:** `nltk` (for stop-words list and Porter Stemmer); core indexing, retrieval, and Soundex algorithms implemented from scratch.