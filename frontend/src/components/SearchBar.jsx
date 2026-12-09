import React from 'react';
import { SearchIcon } from './Icons';

const RETRIEVAL_MODELS = [
  {
    value: 'boolean',
    label: 'Boolean Retrieval',
    placeholder: 'e.g. information AND retrieval',
    examples: ['information AND retrieval', 'search OR indexing', 'retrieval NOT boolean'],
  },
  {
    value: 'phrase',
    label: 'Phrase Queries (Positional Index)',
    placeholder: 'e.g. "information retrieval"',
    examples: ['"information retrieval"', '"search engine"', 'fools rush in'],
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
 * Top search bar with query input, model selector dropdown, and quick examples.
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
    <section className="search-bar-card">
      <form onSubmit={handleSubmit}>
        <div className="search-controls">
          <div className="search-input-wrap">
            <span className="search-icon">
              <SearchIcon size={18} />
            </span>
            <input
              type="text"
              className="search-input"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={activeModel.placeholder}
              aria-label="Search query"
            />
          </div>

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
            className="search-submit-btn"
            disabled={isSearching || !query.trim()}
          >
            <span>{isSearching ? 'جاري البحث...' : 'بحث'}</span>
            <SearchIcon size={17} />
          </button>
        </div>
      </form>

      <div className="quick-examples">
        <span className="quick-label">أمثلة سريعة:</span>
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
