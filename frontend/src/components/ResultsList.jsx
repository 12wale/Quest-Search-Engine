import React from 'react';

const BOOLEAN_OPERATORS = new Set(['AND', 'OR', 'NOT']);

function extractHighlightTerms(query) {
  if (!query) return [];
  return query
    .replace(/["'()]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !BOOLEAN_OPERATORS.has(token.toUpperCase()));
}

function HighlightedSnippet({ text, terms }) {
  if (!text || terms.length === 0) {
    return <>{text}</>;
  }

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        terms.some((t) => t.toLowerCase() === part.toLowerCase()) ? (
          <mark key={idx} className="snippet-highlight">
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

/**
 * ResultsList
 * Displays matching documents with highlighted text snippets.
 */
export default function ResultsList({ results, hasSearched, query }) {
  const highlightTerms = extractHighlightTerms(query);

  return (
    <section className="panel results-panel">
      <div className="panel-header">
        <h2>Matching Documents</h2>
        {hasSearched && <span className="count-badge">{results?.length ?? 0} found</span>}
      </div>

      {!hasSearched ? (
        <div className="empty-state">
          Submit a query to view matching documents and highlighted snippets.
        </div>
      ) : !results || results.length === 0 ? (
        <div className="empty-state">No documents matched your query.</div>
      ) : (
        <ul className="results-list">
          {results.map((item) => (
            <li key={item.doc_id} className="result-card">
              <div className="result-doc-id">{item.doc_id}</div>
              <p className="result-snippet">
                <HighlightedSnippet text={item.snippet} terms={highlightTerms} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
