import React, { useEffect, useRef, useState } from 'react';
import CorpusPanel from './components/CorpusPanel';
import SearchBar from './components/SearchBar';
import StepVisualizer from './components/StepVisualizer';
import IndexViewer from './components/IndexViewer';
import ResultsList from './components/ResultsList';
import {
  ChartIcon,
  HelpIcon,
  InfoIcon,
  LayersIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  UserIcon,
} from './components/Icons';
import { buildIndex, fetchIndexes, executeSearch } from './api/searchApi';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [hasEnteredWorkbench, setHasEnteredWorkbench] = useState(false);
  const [activeNav, setActiveNav] = useState('search');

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
  const [activeStep, setActiveStep] = useState(0);

  const [isBuilding, setIsBuilding] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  const animationTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (animationTimerRef.current) {
        clearInterval(animationTimerRef.current);
      }
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const startStepAnimation = () => {
    if (animationTimerRef.current) {
      clearInterval(animationTimerRef.current);
    }
    setActiveStep(1);
    let current = 1;
    animationTimerRef.current = setInterval(() => {
      current += 1;
      setActiveStep(current);
      if (current >= 4) {
        clearInterval(animationTimerRef.current);
        animationTimerRef.current = null;
      }
    }, 450);
  };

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
      setError(err.message || 'Failed to connect to backend server to build indexes.');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setError('');
    setHasEnteredWorkbench(true);
    setActiveNav('search');
    setIsSearching(true);
    setHasSearched(true);
    setActiveStep(1);

    try {
      const data = await executeSearch(query, model);
      setSteps(data.steps || null);
      setResults(data.results || []);
      startStepAnimation();
    } catch (err) {
      setError(err.message || 'Search failed. Ensure the FastAPI backend server is running.');
      setActiveStep(0);
    } finally {
      setIsSearching(false);
    }
  };

  if (!hasEnteredWorkbench) {
    return (
      <div className="landing-shell">
        <div className="landing-top-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>
        </div>

        <div className="landing-card">
          <div className="landing-badge">Information Retrieval Workbench</div>

          <div className="landing-logo-wrap">
            <img src="/logo.png" alt="Quest logo" className="landing-logo" />
            <h1 className="landing-title">Quest</h1>
          </div>
          <p className="landing-subtitle">
            Smarter search, deeper insight — visualize text preprocessing, index construction,
            and step-by-step query retrieval in real time.
          </p>

          {error && (
            <div className="error-banner" role="alert" style={{ marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <SearchBar
            query={query}
            model={model}
            isSearching={isSearching}
            onQueryChange={setQuery}
            onModelChange={setModel}
            onSubmit={handleSearch}
          />

          <div className="landing-footer-bar">
            <button
              type="button"
              className="build-btn"
              onClick={handleBuildIndex}
              disabled={isBuilding}
            >
              {isBuilding ? 'Building Index...' : 'Build / Rebuild Index'}
            </button>
            <span className={`status-pill ${corpusStats.status === 'ready' ? 'ready' : ''}`}>
              {corpusStats.status === 'ready'
                ? `Index Ready (${corpusStats.totalDocuments} docs | ${corpusStats.uniqueTerms} terms)`
                : 'Index Not Built Yet'}
            </span>
          </div>

          <div className="landing-features">
            <div className="feature-card">
              <div className="feature-icon">
                <LayersIcon size={18} />
              </div>
              <div className="feature-title">Text Preprocessing</div>
              <p className="feature-desc">
                Tokenization, case folding, stop-word removal, and Porter stemming trace.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <SearchIcon size={18} />
              </div>
              <div className="feature-title">Multi-Model Retrieval</div>
              <p className="feature-desc">
                Boolean queries, positional phrase matching, and phonetic Soundex search.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <ChartIcon size={18} />
              </div>
              <div className="feature-title">Live Index Inspector</div>
              <p className="feature-desc">
                Explore Inverted, Positional, and Soundex indexes with instant filtering.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="brand-link"
            onClick={() => setHasEnteredWorkbench(false)}
            title="Back to home"
          >
            <img src="/logo.png" alt="Quest logo" className="brand-logo" />
            <span className="brand-name">Quest</span>
          </button>

          <nav className="topbar-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'search' ? 'active' : ''}`}
              onClick={() => setActiveNav('search')}
            >
              <SearchIcon size={16} />
              <span>Search</span>
            </button>
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'indexes' ? 'active' : ''}`}
              onClick={() => setActiveNav('indexes')}
            >
              <ChartIcon size={16} />
              <span>Indexes</span>
            </button>
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'about' ? 'active' : ''}`}
              onClick={() => setActiveNav('about')}
            >
              <InfoIcon size={16} />
              <span>About</span>
            </button>
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'help' ? 'active' : ''}`}
              onClick={() => setActiveNav('help')}
            >
              <HelpIcon size={16} />
              <span>Help</span>
            </button>
          </nav>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>
          <span className="icon-btn" title="Profile" aria-hidden="true">
            <UserIcon size={18} />
          </span>
        </div>
      </header>

      <div className="workspace-layout">
        <aside className="sidebar">
          <nav className="sidebar-nav" aria-label="Sidebar navigation">
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'search' ? 'active' : ''}`}
              onClick={() => setActiveNav('search')}
            >
              <SearchIcon size={17} />
              <span>Search Engine</span>
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'indexes' ? 'active' : ''}`}
              onClick={() => setActiveNav('indexes')}
            >
              <ChartIcon size={17} />
              <span>Index Inspector</span>
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'help' ? 'active' : ''}`}
              onClick={() => setActiveNav('help')}
            >
              <LayersIcon size={17} />
              <span>Guide</span>
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'about' ? 'active' : ''}`}
              onClick={() => setActiveNav('about')}
            >
              <InfoIcon size={17} />
              <span>About Quest</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <img src="/logo.png" alt="Quest logo" className="sidebar-watermark" />
            <div className="sidebar-brand-title">Quest</div>
            <div className="sidebar-tagline">Smarter Search. Deeper Insight.</div>
          </div>
        </aside>

        <main className="main-content">
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          {activeNav === 'search' && (
            <>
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

              <StepVisualizer steps={steps} results={results} activeStep={activeStep} />

              <ResultsList
                results={results}
                hasSearched={hasSearched}
                query={query}
                model={model}
                steps={steps}
                isRevealed={activeStep >= 4}
              />
            </>
          )}

          {activeNav === 'indexes' && (
            <>
              <CorpusPanel
                corpusStats={corpusStats}
                isBuilding={isBuilding}
                onBuildIndex={handleBuildIndex}
              />
              <IndexViewer indexes={indexes} />
            </>
          )}

          {activeNav === 'about' && (
            <section className="panel">
              <div className="panel-header">
                <h2 className="panel-title">About Quest</h2>
              </div>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                Quest is an educational Information Retrieval (IR) &amp; Search Engine workbench
                that exposes every step of text preprocessing (Tokenization, Stop-word Removal,
                Porter Stemming), index construction (Inverted, Positional, Soundex), and
                real-time query execution.
              </p>
            </section>
          )}

          {activeNav === 'help' && (
            <section className="panel">
              <div className="panel-header">
                <h2 className="panel-title">Quick Start Guide</h2>
              </div>
              <ul style={{ color: 'var(--text-secondary)', margin: 0, paddingLeft: '20px' }}>
                <li>Click <strong>Build / Rebuild Index</strong> to process corpus documents on the server.</li>
                <li>Choose a retrieval model from the dropdown (Boolean, Phrase, or Soundex).</li>
                <li>Enter a query and click <strong>Search</strong> to watch the animated pipeline trace.</li>
                <li>Open <strong>Index Inspector</strong> to browse and filter the constructed indexes.</li>
              </ul>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
