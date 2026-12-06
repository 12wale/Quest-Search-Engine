import React, { useState } from 'react';

const INDEX_TABS = [
  { id: 'inverted', label: 'Inverted Index' },
  { id: 'positional', label: 'Positional Index' },
  { id: 'soundex', label: 'Soundex Index' },
];

/**
 * IndexViewer
 * Interactive tabbed tables to inspect the Inverted, Positional, and Soundex indexes.
 */
export default function IndexViewer({ indexes }) {
  const [activeTab, setActiveTab] = useState('inverted');

  const currentIndex = indexes?.[activeTab] || {};
  const entries = Object.entries(currentIndex);

  return (
    <section className="panel index-viewer-panel">
      <div className="panel-header">
        <h2>Index Inspector</h2>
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

      {entries.length === 0 ? (
        <p className="muted-text">
          No index entries available yet. Build the indexes to inspect terms and postings.
        </p>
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
                  <td className="mono-cell">{JSON.stringify(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
