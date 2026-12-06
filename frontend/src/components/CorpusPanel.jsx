import React from 'react';

/**
 * CorpusPanel
 * Manages corpus loading/uploading and triggers index construction.
 */
export default function CorpusPanel({
  corpusStats,
  isBuilding,
  onBuildIndex,
  onUploadFiles,
}) {
  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0 && onUploadFiles) {
      onUploadFiles(files);
    }
  };

  return (
    <section className="panel corpus-panel">
      <div className="panel-header">
        <h2>Corpus Management</h2>
        <span className={`status-badge ${corpusStats?.status === 'ready' ? 'ready' : 'idle'}`}>
          {corpusStats?.status || 'Not Built'}
        </span>
      </div>

      <p className="panel-description">
        Load text documents into the corpus and build the Inverted, Positional, and Soundex indexes.
      </p>

      <div className="corpus-actions">
        <label className="file-upload-btn">
          Upload .txt Files
          <input
            type="file"
            accept=".txt"
            multiple
            onChange={handleFileChange}
            hidden
          />
        </label>

        <button
          type="button"
          className="primary-btn"
          onClick={onBuildIndex}
          disabled={isBuilding}
        >
          {isBuilding ? 'Building Indexes...' : 'Build / Rebuild Indexes'}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Documents</span>
          <strong className="stat-value">{corpusStats?.totalDocuments ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Unique Terms</span>
          <strong className="stat-value">{corpusStats?.uniqueTerms ?? 0}</strong>
        </div>
      </div>
    </section>
  );
}
