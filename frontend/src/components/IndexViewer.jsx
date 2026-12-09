import React, { useState } from 'react';

const INDEX_TABS = [
  { id: 'inverted', label: 'Inverted Index' },
  { id: 'positional', label: 'Positional Index' },
  { id: 'soundex', label: 'Soundex Index' },
];

function IndexValueCell({ activeTab, value }) {
  if (Array.isArray(value)) {
    return (
      <div className="postings-badges">
        {value.map((item, idx) => (
          <span key={`${item}-${idx}`} className="posting-badge">
            {item}
          </span>
        ))}
      </div>
    );
  }

  if (activeTab === 'positional' && value && typeof value === 'object') {
    return (
      <div className="postings-badges">
        {Object.entries(value).map(([docId, positions]) => (
          <span key={docId} className="posting-badge">
            {docId}: [{Array.isArray(positions) ? positions.join(', ') : String(positions)}]
          </span>
        ))}
      </div>
    );
  }

  return <span className="mono-cell">{JSON.stringify(value)}</span>;
}

/**
 * IndexViewer
 * Interactive tabbed tables with search filtering to inspect Inverted, Positional, and Soundex indexes.
 */
export default function IndexViewer({ indexes }) {
  const [activeTab, setActiveTab] = useState('inverted');
  const [filterText, setFilterText] = useState('');

  const currentIndex = indexes?.[activeTab] || {};
  const allEntries = Object.entries(currentIndex);
  const normalizedFilter = filterText.trim().toLowerCase();
  const entries = normalizedFilter
    ? allEntries.filter(
        ([key, value]) =>
          key.toLowerCase().includes(normalizedFilter) ||
          JSON.stringify(value).toLowerCase().includes(normalizedFilter)
      )
    : allEntries;

  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title">Index Inspector</h2>
        <div className="panel-actions">
          <input
            type="search"
            className="filter-input"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter terms or docs..."
            aria-label="Filter index entries"
          />
          <div className="tab-group" role="tablist">
            {INDEX_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {allEntries.length === 0 ? (
        <div className="empty-state">
          No index entries available yet. Build the indexes to inspect terms and postings.
        </div>
      ) : entries.length === 0 ? (
        <div className="empty-state">No index entries match "{filterText}".</div>
      ) : (
        <div className="table-wrapper">
          <table className="index-table">
            <thead>
              <tr>
                <th>{activeTab === 'soundex' ? 'Soundex Code' : 'Term'}</th>
                <th>{activeTab === 'soundex' ? 'Matching Terms' : 'Postings'}</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(([key, value]) => (
                <tr key={key}>
                  <td className="mono-cell">{key}</td>
                  <td>
                    <IndexValueCell activeTab={activeTab} value={value} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
