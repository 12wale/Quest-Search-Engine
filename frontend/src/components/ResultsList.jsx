import React from 'react';
import { CheckIcon, DocumentIcon } from './Icons';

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
 * Renders matching document cards alongside the dark Retrieval Details panel.
 */
export default function ResultsList({
  results,
  hasSearched,
  query,
  model,
  steps,
  isRevealed = true,
}) {
  const highlightTerms = extractHighlightTerms(query);
  const postingsEntries = steps?.postings_retrieved
    ? Object.entries(steps.postings_retrieved)
    : [];

  return (
    <div className="bottom-split animate-in">
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            Search Results {hasSearched && isRevealed ? `(${results?.length ?? 0})` : ''}
          </h2>
          <span className={`status-pill ${isRevealed && results?.length ? 'ready' : ''}`}>
            {!hasSearched
              ? 'No Results Yet'
              : !isRevealed
              ? 'Processing...'
              : `${results?.length ?? 0} Found`}
          </span>
        </div>

        {!hasSearched ? (
          <div className="empty-state">
            Enter a query and click Search to view matching documents with highlighted terms.
          </div>
        ) : !isRevealed ? (
          <div className="empty-state">Completing retrieval pipeline steps...</div>
        ) : !results || results.length === 0 ? (
          <div className="empty-state">No documents matched your query.</div>
        ) : (
          <ul className="results-list">
            {results.map((item, idx) => (
              <li
                key={item.doc_id}
                className="result-card"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className="result-main">
                  <div className="result-doc-title">
                    <span className="doc-icon-box">
                      <DocumentIcon size={17} />
                    </span>
                    <span>{item.doc_id}</span>
                  </div>
                  <p className="result-snippet">
                    <HighlightedSnippet text={item.snippet} terms={highlightTerms} />
                  </p>
                </div>
                <div className="relevance-box">
                  <div className="relevance-score">#{idx + 1}</div>
                  <div className="relevance-label">Match</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="details-dark-panel" aria-label="Retrieval Details">
        <h3>Retrieval Details</h3>

        {!steps || !isRevealed ? (
          <p className="muted-text" style={{ color: '#94a3b8', margin: 0 }}>
            {steps
              ? 'Tracing retrieval execution steps...'
              : 'Query parsing summary, selected model, and retrieved posting lists will appear here.'}
          </p>
        ) : (
          <div className="animate-in">
            <ul className="details-checklist">
              <li>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
                <span>Query parsed: {steps.raw_query}</span>
              </li>
              <li>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
                <span>Retrieval model: {model}</span>
              </li>
              <li>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
                <span>Documents matched: {results?.length ?? 0}</span>
              </li>
              <li>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
                <span>
                  Stemmed terms:{' '}
                  {steps.stemmed_terms?.length ? steps.stemmed_terms.join(', ') : '—'}
                </span>
              </li>
            </ul>

            <div className="details-subbox">
              <div className="details-subbox-title">Posting Lists Retrieved</div>
              {postingsEntries.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  No posting lists retrieved
                </div>
              ) : (
                <div className="postings-mini-grid">
                  {postingsEntries.map(([term, postings]) => (
                    <div key={term} className="posting-mini-card">
                      <div className="posting-mini-term">{term}</div>
                      <div className="posting-mini-list">{JSON.stringify(postings)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
