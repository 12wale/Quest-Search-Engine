import React, { useEffect, useState } from 'react';
import CorpusPanel from './components/CorpusPanel';
import SearchBar from './components/SearchBar';
import StepVisualizer from './components/StepVisualizer';
import IndexViewer from './components/IndexViewer';
import ResultsList from './components/ResultsList';
import { buildIndex, fetchIndexes, executeSearch } from './api/searchApi';

export default function App() {
  const [theme, setTheme] = useState('light');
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

  const [isBuilding, setIsBuilding] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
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
      setError(err.message || 'تعذر الاتصال بالخادم الخلفي لبناء الفهرس.');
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
      setError(err.message || 'تعذر تنفيذ البحث. تأكد من تشغيل الخادم الخلفي.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div>
      <header className="topbar">
        <div className="topbar-left">
          <a href="#top" className="brand-link" onClick={() => setActiveNav('search')}>
            <img src="/logo.png" alt="Quest logo" className="brand-logo" />
            <span className="brand-name">Quest</span>
          </a>

          <nav className="topbar-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'search' ? 'active' : ''}`}
              onClick={() => setActiveNav('search')}
            >
              🔍 البحث
            </button>
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'about' ? 'active' : ''}`}
              onClick={() => setActiveNav('about')}
            >
              ⓘ حول Quest
            </button>
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'help' ? 'active' : ''}`}
              onClick={() => setActiveNav('help')}
            >
              ❓ المساعدة
            </button>
          </nav>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'light' ? 'تفعيل الوضع المظلم' : 'تفعيل الوضع الفاتح'}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <span className="icon-btn" title="مستخدم" aria-hidden="true">
            👤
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
              <span>محرك البحث</span>
              <span>🔍</span>
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'indexes' ? 'active' : ''}`}
              onClick={() => setActiveNav('indexes')}
            >
              <span>إحصائيات والفهارس</span>
              <span>📊</span>
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'help' ? 'active' : ''}`}
              onClick={() => setActiveNav('help')}
            >
              <span>المساعدة</span>
              <span>⚙️</span>
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'about' ? 'active' : ''}`}
              onClick={() => setActiveNav('about')}
            >
              <span>معلومات</span>
              <span>ⓘ</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <img src="/logo.png" alt="" className="sidebar-watermark" aria-hidden="true" />
            <div className="sidebar-brand-title">Quest</div>
            <div className="sidebar-tagline">بحث أذكى .. معلومات أدق</div>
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

              <StepVisualizer steps={steps} results={results} />

              <ResultsList
                results={results}
                hasSearched={hasSearched}
                query={query}
                model={model}
                steps={steps}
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
              <div className="panel-header-rtl">
                <h2 className="panel-title-rtl">حول نظام Quest</h2>
              </div>
              <p style={{ textAlign: 'right', color: 'var(--text-secondary)', margin: 0 }}>
                نظام تعليمي لاسترجاع المعلومات (Information Retrieval) يعرض خطوات معالجة النصوص
                (Tokenization, Stop-word Removal, Porter Stemming) وبناء الفهارس (Inverted, Positional, Soundex)
                وتنفيذ البحث خطوة بخطوة.
              </p>
            </section>
          )}

          {activeNav === 'help' && (
            <section className="panel">
              <div className="panel-header-rtl">
                <h2 className="panel-title-rtl">دليل الاستخدام السريع</h2>
              </div>
              <ul style={{ textAlign: 'right', color: 'var(--text-secondary)', margin: 0, paddingRight: '20px' }}>
                <li>اضغط على «بناء / تحديث الفهرس» لمعالجة مستندات الخادم وبناء الفهارس.</li>
                <li>اختر نموذج البحث من القائمة المنسدلة (Boolean / Phrase / Soundex).</li>
                <li>أدخل الاستعلام واضغط «بحث» لمشاهدة خطوات المعالجة والنتائج وقوائم المواقع.</li>
                <li>استخدم تبويب «إحصائيات والفهارس» لاستعراض الجداول الكاملة للفهارس.</li>
              </ul>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
