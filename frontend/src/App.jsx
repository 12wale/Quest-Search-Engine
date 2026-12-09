import React, { useState } from 'react';
import CorpusPanel from './components/CorpusPanel';
import SearchBar from './components/SearchBar';
import StepVisualizer from './components/StepVisualizer';
import IndexViewer from './components/IndexViewer';
import ResultsList from './components/ResultsList';
import { buildIndex, fetchIndexes, executeSearch } from './api/searchApi';

export default function App() {
  const [corpusStats, setCorpusStats] = useState({
    totalDocuments: 0,
    uniqueTerms: 0,
    status: 'Not Built',
  });
  const [indexes, setIndexes] = useState({
    inverted: {},
    positional: {},
    soundex: {},
  });

  const [query, setQuery] = useState('');
  const [model, setModel] = useState('boolean');
  const [steps, setSteps] = useState(null);
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const [isBuilding, setIsBuilding] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  const handleBuildIndex = async () => {
    setError('');
    setIsBuilding(true);
    try {
      const buildResponse = await buildIndex();
      setCorpusStats({
        totalDocuments: buildResponse.total_documents ?? 0,
        uniqueTerms: buildResponse.unique_terms ?? 0,
        status: buildResponse.status || 'ready',
      });

      const indexData = await fetchIndexes();
      setIndexes({
        inverted: indexData.inverted_index || {},
        positional: indexData.positional_index || {},
        soundex: indexData.soundex_index || {},
      });
    } catch (err) {
      setError(err.message || 'Failed to build indexes. Ensure the backend server is running.');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setError('');
    setIsSearching(true);
    setHasSearched(true);
    try {
      const data = await executeSearch(query, model);
      setSteps(data.steps || null);
      setResults(data.results || []);
    } catch (err) {
      setError(err.message || 'Search request failed. Ensure the backend server is running.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-mark" aria-hidden="true">
            Q
          </div>
          <div>
            <h1>Quest — Information Retrieval &amp; Search Engine</h1>
            <p className="subtitle">
              Step-by-step indexing, text preprocessing, and retrieval pipeline visualizer
            </p>
          </div>
        </div>
        <span className="header-pill">IR Engine Workbench</span>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <main className="app-grid">
        <SearchBar
          query={query}
          model={model}
          isSearching={isSearching}
          onQueryChange={setQuery}
          onModelChange={setModel}
          onSubmit={handleSearch}
        />

        <CorpusPanel
          corpusStats={corpusStats}
          isBuilding={isBuilding}
          onBuildIndex={handleBuildIndex}
        />

        <div className="middle-row">
          <StepVisualizer steps={steps} model={model} />
          <ResultsList results={results} hasSearched={hasSearched} query={query} />
        </div>

        <IndexViewer indexes={indexes} />
      </main>
    </div>
  );
}
