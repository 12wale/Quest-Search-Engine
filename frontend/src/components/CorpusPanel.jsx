import React from 'react';

const INDEX_BUILD_STAGES = [
  { step: 'Stage 1', name: 'Load Corpus Documents' },
  { step: 'Stage 2', name: 'Tokenize & Remove Stop-words' },
  { step: 'Stage 3', name: 'Porter Stemming' },
  { step: 'Stage 4', name: 'Build Inverted, Positional & Soundex' },
];

/**
 * CorpusPanel
 * Triggers backend corpus indexing and visualizes the index construction stages and summary stats.
 */
export default function CorpusPanel({ corpusStats, isBuilding, onBuildIndex }) {
  const isReady = corpusStats?.status === 'ready';

  return (
    <section className="panel corpus-panel">
      <div className="panel-header">
        <h2>Corpus &amp; Index Construction</h2>
        <span className={`status-badge ${isReady ? 'ready' : 'idle'}`}>
          {isBuilding ? 'Building...' : corpusStats?.status || 'Not Built'}
        </span>
      </div>

      <div className="corpus-layout">
        <div>
          <p className="panel-description">
            Construct the Inverted, Positional, and Soundex indexes from the server corpus directory.
          </p>

          <div className="stats-row">
            <div className="stat-card">
              <span className="stat-label">Corpus Docs</span>
              <strong className="stat-value">{corpusStats?.totalDocuments ?? 0}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Unique Terms</span>
              <strong className="stat-value">{corpusStats?.uniqueTerms ?? 0}</strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={onBuildIndex}
          disabled={isBuilding}
        >
          {isBuilding ? 'Building Indexes...' : 'Build / Rebuild Indexes'}
        </button>
      </div>

      <div className="build-pipeline-strip" aria-label="Index construction pipeline">
        {INDEX_BUILD_STAGES.map((stage) => (
          <div key={stage.step} className={`build-stage ${isReady ? 'done' : ''}`}>
            <div className="build-stage-step">{stage.step}</div>
            <div className="build-stage-name">{stage.name}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
