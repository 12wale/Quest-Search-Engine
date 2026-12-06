const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Sends a request to the FastAPI backend and parses JSON responses.
 */
async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.json();
}

/**
 * POST /api/build-index
 * Triggers corpus preprocessing and builds Inverted, Positional, and Soundex indexes.
 */
export function buildIndex(payload = {}) {
  return request('/api/build-index', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * GET /api/indexes
 * Retrieves the constructed Inverted Index, Positional Index, and Soundex Index.
 */
export function fetchIndexes() {
  return request('/api/indexes', {
    method: 'GET',
  });
}

/**
 * POST /api/search
 * Executes a search query against the selected retrieval model ('boolean' | 'phrase' | 'soundex').
 */
export function executeSearch(query, model = 'boolean') {
  return request('/api/search', {
    method: 'POST',
    body: JSON.stringify({ query, model }),
  });
}
