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
 * Displays the step-by-step execution pipeline as a vertical numbered timeline.
 */
export default function StepVisualizer({ steps, model }) {
  return (
    <section className="panel visualizer-panel">
      <div className="panel-header">
        <h2>Step-by-Step Pipeline Visualizer</h2>
        {model && <span className="model-badge">{model}</span>}
      </div>

      {!steps ? (
        <div className="empty-state">
          Run a query to inspect tokenization, stop-word removal, stemming, postings lookup, and retrieval trace.
        </div>
      ) : (
        <div className="pipeline-timeline">
          <div className="timeline-item">
            <div className="timeline-marker">1</div>
            <div className="timeline-content">
              <h3>Raw Query</h3>
              <code className="code-block">{steps.raw_query || '—'}</code>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker">2</div>
            <div className="timeline-content">
              <h3>Tokenization</h3>
              <TokenList items={steps.tokens} />
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker">3</div>
            <div className="timeline-content">
              <h3>Stop-word Removal</h3>
              <TokenList items={steps.after_stopwords} />
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker">4</div>
            <div className="timeline-content">
              <h3>Stemming</h3>
              <TokenList items={steps.stemmed_terms} />
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker">5</div>
            <div className="timeline-content">
              <h3>Postings / Index Lookup</h3>
              {steps.postings_retrieved && Object.keys(steps.postings_retrieved).length > 0 ? (
                <div className="postings-grid">
                  {Object.entries(steps.postings_retrieved).map(([term, postings]) => (
                    <div key={term} className="posting-row">
                      <span className="posting-term">{term}</span>
                      <span className="posting-arrow">→</span>
                      <span>{JSON.stringify(postings)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="muted-text">No postings retrieved</span>
              )}
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker">6</div>
            <div className="timeline-content">
              <h3>Operation Trace</h3>
              <pre className="code-block">{steps.operation_trace || '—'}</pre>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
