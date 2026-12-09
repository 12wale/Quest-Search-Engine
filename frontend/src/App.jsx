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
  const [theme, setTheme] = useState('light');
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
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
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
      setError(err.message || 'تعذر الاتصال بالخادم الخلفي لبناء الفهرس.');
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
      setError(err.message || 'تعذر تنفيذ البحث. تأكد من تشغيل الخادم الخلفي.');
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
            title={theme === 'light' ? 'تفعيل الوضع المظلم' : 'تفعيل الوضع الفاتح'}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <MoonIcon size={18} /> : <SunIcon size={18} />}
          </button>
        </div>

        <div className="landing-card">
          <div className="landing-logo-wrap">
            <img src="/logo.png" alt="Quest logo" className="landing-logo" />
            <h1 className="landing-title">Quest</h1>
          </div>
          <p className="landing-subtitle">
            بحث أذكى .. معلومات أدق — محرك بحث تعليمي لعرض خطوات الفهرسة والاسترجاع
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
              {isBuilding ? 'جاري بناء الفهرس...' : 'بناء / تحديث الفهرس'}
            </button>
            <span className={`status-pill ${corpusStats.status === 'ready' ? 'ready' : ''}`}>
              {corpusStats.status === 'ready'
                ? `الفهرس جاهز (${corpusStats.totalDocuments} مستند | ${corpusStats.uniqueTerms} مصطلح)`
                : 'الفهرس غير مبني بعد'}
            </span>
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
            title="العودة للشاشة الرئيسية"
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
              <span>البحث</span>
            </button>
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'about' ? 'active' : ''}`}
              onClick={() => setActiveNav('about')}
            >
              <InfoIcon size={16} />
              <span>حول Quest</span>
            </button>
            <button
              type="button"
              className={`topbar-tab ${activeNav === 'help' ? 'active' : ''}`}
              onClick={() => setActiveNav('help')}
            >
              <HelpIcon size={16} />
              <span>المساعدة</span>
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
            {theme === 'light' ? <MoonIcon size={18} /> : <SunIcon size={18} />}
          </button>
          <span className="icon-btn" title="مستخدم" aria-hidden="true">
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
              <span>محرك البحث</span>
              <SearchIcon size={17} />
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'indexes' ? 'active' : ''}`}
              onClick={() => setActiveNav('indexes')}
            >
              <span>إحصائيات والفهارس</span>
              <ChartIcon size={17} />
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'help' ? 'active' : ''}`}
              onClick={() => setActiveNav('help')}
            >
              <span>المساعدة</span>
              <LayersIcon size={17} />
            </button>
            <button
              type="button"
              className={`sidebar-btn ${activeNav === 'about' ? 'active' : ''}`}
              onClick={() => setActiveNav('about')}
            >
              <span>معلومات</span>
              <InfoIcon size={17} />
            </button>
          </nav>

          <div className="sidebar-footer">
            <img src="/logo.png" alt="Quest logo" className="sidebar-watermark" />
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
