import React from 'react';

/**
 * ResultsList
 * Displays matching documents with highlighted text snippets.
 */
export default function ResultsList({ results, hasSearched }) {
  return (
    <section className="panel results-panel">
      <div className="panel-header">
        <h2>Matching Documents</h2>
        {results && <span className="count-badge">{results.length} found</span>}
      </div>

      {!hasSearched ? (
        <p className="muted-text">Submit a query to view matching documents.</p>
      ) : !results || results.length === 0 ? (
        <p className="muted-text">No documents matched your query.</p>
      ) : (
        <ul className="results-list">
          {results.map((item) => (
            <li key={item.doc_id} className="result-card">
              <div className="result-doc-id">{item.doc_id}</div>
              <p className="result-snippet">{item.snippet}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
