import React from 'react';

const BUILD_PIPELINE_STEPS = [
  {
    num: 1,
    title: 'Tokenization',
    sub: 'Split text into tokens',
    sample: '["information", "retrieval", ...]',
  },
  {
    num: 2,
    title: 'Case Folding',
    sub: 'Normalize to lowercase',
    sample: '["information", "retrieval"]',
  },
  {
    num: 3,
    title: 'Stop-word Removal',
    sub: 'Filter common words',
    sample: '["information", "retrieval"]',
  },
  {
    num: 4,
    title: 'Porter Stemming',
    sub: 'Reduce to root stems',
    sample: '["inform", "retriev"]',
  },
  {
    num: 5,
    title: 'Term Dictionary',
    sub: 'Unique indexed terms',
    sample: 'inform, retriev, ...',
  },
  {
    num: 6,
    title: 'Posting Lists',
    sub: 'Doc IDs & positions',
    sample: 'inform -> [D1, D2, D7]',
  },
];

/**
 * CorpusPanel
 * Displays the 6-step connected horizontal Index Construction pipeline and Build Index trigger.
 */
export default function CorpusPanel({ corpusStats, isBuilding, onBuildIndex }) {
  const isReady = corpusStats?.status === 'ready';

  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title">Index Construction Pipeline</h2>
        <div className="panel-actions">
          <span className={`status-pill ${isReady ? 'ready' : ''}`}>
            {isReady
              ? `Ready (${corpusStats.totalDocuments} docs | ${corpusStats.uniqueTerms} terms)`
              : corpusStats?.status || 'Not Built'}
          </span>
          <button
            type="button"
            className="build-btn"
            onClick={onBuildIndex}
            disabled={isBuilding}
          >
            {isBuilding ? 'Building Index...' : 'Build / Rebuild Index'}
          </button>
        </div>
      </div>

      <div className="horizontal-steps">
        {BUILD_PIPELINE_STEPS.map((step, index) => (
          <div key={step.num} className="h-step-node">
            <div className="h-step-card">
              <div className="h-step-num">{step.num}</div>
              <div>
                <div className="h-step-title">{step.title}</div>
                <div className="h-step-sub">{step.sub}</div>
              </div>
              <div className="h-step-sample">{step.sample}</div>
            </div>
            {index < BUILD_PIPELINE_STEPS.length - 1 && (
              <span className="h-step-connector" aria-hidden="true">
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
