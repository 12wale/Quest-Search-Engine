import React from 'react';

const RETRIEVAL_MODELS = [
  { value: 'boolean', label: 'Boolean Retrieval (AND / OR / NOT)' },
  { value: 'phrase', label: 'Phrase Query ("exact phrase")' },
  { value: 'soundex', label: 'Phonetic Search (Soundex)' },
];

/**
 * SearchBar
 * Query input field paired with the retrieval model selector dropdown.
 */
export default function SearchBar({
  query,
  model,
  isSearching,
  onQueryChange,
  onModelChange,
  onSubmit,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) {
      onSubmit();
    }
  };

  return (
    <section className="panel search-panel">
      <div className="panel-header">
        <h2>Search Query</h2>
      </div>

      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-controls">
          <input
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder='e.g. information AND retrieval, "information retrieval", or Smyth'
            aria-label="Search query"
          />

          <select
            className="model-select"
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            aria-label="Retrieval model"
          >
            {RETRIEVAL_MODELS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="primary-btn"
            disabled={isSearching || !query.trim()}
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>
    </section>
  );
}
