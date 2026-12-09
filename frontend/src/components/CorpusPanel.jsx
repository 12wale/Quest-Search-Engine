import React, { useState } from 'react';

/**
 * CorpusPanel
 * Manages corpus loading/uploading (click or drag-and-drop) and triggers index construction.
 */
export default function CorpusPanel({
  corpusStats,
  isBuilding,
  onBuildIndex,
  onUploadFiles,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedNames, setSelectedNames] = useState([]);

  const handleFiles = (fileList) => {
    const files = Array.from(fileList || []).filter((file) =>
      file.name.toLowerCase().endsWith('.txt')
    );
    if (files.length > 0) {
      setSelectedNames(files.map((f) => f.name));
      if (onUploadFiles) {
        onUploadFiles(files);
      }
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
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
        Load <code>.txt</code> documents into the corpus and build the Inverted, Positional, and Soundex indexes.
      </p>

      <label
        className={`dropzone ${isDragging ? 'dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <span className="dropzone-title">Drop .txt files here or click to browse</span>
        <span className="dropzone-hint">Supports multiple plain-text corpus documents</span>
        <input
          type="file"
          accept=".txt"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          hidden
        />
      </label>

      {selectedNames.length > 0 && (
        <div className="selected-files" aria-label="Selected corpus files">
          {selectedNames.map((name) => (
            <span key={name} className="file-pill">
              {name}
            </span>
          ))}
        </div>
      )}

      <div className="corpus-actions">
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
