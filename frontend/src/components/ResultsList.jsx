import React from 'react';
import { CheckIcon, DocumentIcon } from './Icons';

const BOOLEAN_OPERATORS = new Set(['AND', 'OR', 'NOT']);

function extractHighlightTerms(query) {
  if (!query) return [];
  return query
    .replace(/["'()]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !BOOLEAN_OPERATORS.has(token.toUpperCase()));
}

function HighlightedSnippet({ text, terms }) {
  if (!text || terms.length === 0) {
    return <>{text}</>;
  }

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        terms.some((t) => t.toLowerCase() === part.toLowerCase()) ? (
          <mark key={idx} className="snippet-highlight">
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

/**
 * ResultsList
 * Renders the bottom 2-column layout: matching document cards + dark Retrieval Details panel.
 */
export default function ResultsList({
  results,
  hasSearched,
  query,
  model,
  steps,
  isRevealed = true,
}) {
  const highlightTerms = extractHighlightTerms(query);
  const postingsEntries = steps?.postings_retrieved
    ? Object.entries(steps.postings_retrieved)
    : [];

  return (
    <div className="bottom-split animate-in">
      <section className="panel">
        <div className="panel-header-rtl">
          <span className={`status-pill ${isRevealed && results?.length ? 'ready' : ''}`}>
            {!hasSearched
              ? 'لا توجد نتائج بعد'
              : !isRevealed
              ? 'جاري تجهيز النتائج...'
              : `${results?.length ?? 0} نتائج`}
          </span>
          <h2 className="panel-title-rtl">
            نتائج البحث {hasSearched && isRevealed ? `(${results?.length ?? 0} نتائج)` : ''}
          </h2>
        </div>

        {!hasSearched ? (
          <div className="empty-state">
            أدخل استعلاماً واضغط على «بحث» لعرض المستندات المطابقة مع تظليل الكلمات.
          </div>
        ) : !isRevealed ? (
          <div className="empty-state">جاري إتمام خطوات الاسترجاع...</div>
        ) : !results || results.length === 0 ? (
          <div className="empty-state">لم يتم العثور على مستندات مطابقة لهذا الاستعلام.</div>
        ) : (
          <ul className="results-list">
            {results.map((item, idx) => (
              <li
                key={item.doc_id}
                className="result-card"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className="relevance-box">
                  <div className="relevance-score">#{idx + 1}</div>
                  <div className="relevance-label">مطابق</div>
                </div>
                <div className="result-main">
                  <div className="result-doc-title">
                    <span className="doc-icon-box">
                      <DocumentIcon size={17} />
                    </span>
                    <span>{item.doc_id}</span>
                  </div>
                  <p className="result-snippet">
                    <HighlightedSnippet text={item.snippet} terms={highlightTerms} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="details-dark-panel" aria-label="تفاصيل الاسترجاع">
        <h3>تفاصيل الاسترجاع</h3>

        {!steps || !isRevealed ? (
          <p className="muted-text" style={{ textAlign: 'right', color: '#94a3b8' }}>
            {steps
              ? 'جاري تتبع مراحل الاسترجاع...'
              : 'ستظهر هنا تفاصيل تحليل الاستعلام، النموذج المستخدم، وقوائم المواقع المسترجعة.'}
          </p>
        ) : (
          <div className="animate-in">
            <ul className="details-checklist">
              <li>
                <span>تم تحليل الاستعلام بنجاح: {steps.raw_query}</span>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
              </li>
              <li>
                <span>تم البحث باستخدام نموذج: {model}</span>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
              </li>
              <li>
                <span>تم العثور على {results?.length ?? 0} مستندات مطابقة</span>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
              </li>
              <li>
                <span>
                  الكلمات بعد المعالجة:{' '}
                  {steps.stemmed_terms?.length ? steps.stemmed_terms.join(', ') : '—'}
                </span>
                <span className="check-dot">
                  <CheckIcon size={12} />
                </span>
              </li>
            </ul>

            <div className="details-subbox">
              <div className="details-subbox-title">قوائم المواقع (Posting Lists)</div>
              {postingsEntries.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'right' }}>
                  لا توجد قوائم مسترجعة
                </div>
              ) : (
                <div className="postings-mini-grid">
                  {postingsEntries.map(([term, postings]) => (
                    <div key={term} className="posting-mini-card">
                      <div className="posting-mini-term">{term}</div>
                      <div className="posting-mini-list">{JSON.stringify(postings)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
