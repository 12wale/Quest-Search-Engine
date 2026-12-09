import React from 'react';

const RETRIEVAL_MODELS = [
  {
    value: 'boolean',
    label: 'Boolean Retrieval (AND / OR / NOT)',
    placeholder: 'e.g. information AND retrieval',
    examples: ['information AND retrieval', 'search OR indexing', 'retrieval NOT boolean'],
  },
  {
    value: 'phrase',
    label: 'Phrase Query ("exact phrase")',
    placeholder: 'e.g. "information retrieval"',
    examples: ['"information retrieval"', '"search engine"'],
  },
  {
    value: 'soundex',
    label: 'Phonetic Search (Soundex)',
    placeholder: 'e.g. Smyth',
    examples: ['Smyth', 'Robert', 'Ashcraft'],
  },
];

/**
 * SearchBar
 * Query input field paired with the retrieval model selector and quick-example chips.
 */
export default function SearchBar({
  query,
  model,
  isSearching,
  onQueryChange,
  onModelChange,
  onSubmit,
}) {
  const activeModel =
    RETRIEVAL_MODELS.find((item) => item.value === model) || RETRIEVAL_MODELS[0];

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

      <p className="panel-description">
        Choose a retrieval model and enter a query to trace preprocessing and index matching.
      </p>

      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-controls">
          <input
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={activeModel.placeholder}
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

      <div className="quick-examples">
        <span className="quick-label">Try:</span>
        {activeModel.examples.map((example) => (
          <button
            key={example}
            type="button"
            className="example-chip"
            onClick={() => onQueryChange(example)}
          >
            {example}
          </button>
        ))}
      </div>
    </section>
  );
}
