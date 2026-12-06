import React from 'react';

function TokenList({ items, emptyText = 'None' }) {
  if (!items || items.length === 0) {
    return <span className="muted-text">{emptyText}</span>;
  }

  return (
    <div className="token-list">
      {items.map((item, idx) => (
        <span key={`${item}-${idx}`} className="token-chip">
          {item}
        </span>
      ))}
    </div>
  );
}

/**
 * StepVisualizer
 * Displays the step-by-step execution pipeline from raw query to index matching.
 */
export default function StepVisualizer({ steps, model }) {
  return (
    <section className="panel visualizer-panel">
      <div className="panel-header">
        <h2>Step-by-Step Pipeline Visualizer</h2>
        {model && <span className="model-badge">{model}</span>}
      </div>

      {!steps ? (
        <p className="muted-text">
          Run a query to inspect tokenization, stop-word removal, stemming, postings lookup, and retrieval trace.
        </p>
      ) : (
        <div className="pipeline-steps">
          <div className="pipeline-step">
            <h3>1. Raw Query</h3>
            <code className="code-block">{steps.raw_query || '—'}</code>
          </div>

          <div className="pipeline-step">
            <h3>2. Tokenization</h3>
            <TokenList items={steps.tokens} />
          </div>

          <div className="pipeline-step">
            <h3>3. Stop-word Removal</h3>
            <TokenList items={steps.after_stopwords} />
          </div>

          <div className="pipeline-step">
            <h3>4. Stemming</h3>
            <TokenList items={steps.stemmed_terms} />
          </div>

          <div className="pipeline-step">
            <h3>5. Postings / Index Lookup</h3>
            {steps.postings_retrieved && Object.keys(steps.postings_retrieved).length > 0 ? (
              <div className="postings-grid">
                {Object.entries(steps.postings_retrieved).map(([term, postings]) => (
                  <div key={term} className="posting-row">
                    <span className="posting-term">{term}</span>
                    <span className="posting-arrow">→</span>
                    <span className="posting-docs">{JSON.stringify(postings)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <span className="muted-text">No postings retrieved</span>
            )}
          </div>

          <div className="pipeline-step">
            <h3>6. Operation Trace</h3>
            <pre className="code-block">{steps.operation_trace || '—'}</pre>
          </div>
        </div>
      )}
    </section>
  );
}
