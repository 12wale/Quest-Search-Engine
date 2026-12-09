import React from 'react';

/**
 * StepVisualizer
 * Horizontal 4-step retrieval execution pipeline matching the mockup.
 */
export default function StepVisualizer({ steps, results }) {
  const matchedDocs =
    results && results.length > 0 ? results.map((r) => r.doc_id).join(', ') : '—';

  return (
    <section className="panel">
      <div className="panel-header-rtl">
        <span className="status-pill">
          {steps ? 'تم التنفيذ' : 'في انتظار الاستعلام'}
        </span>
        <h2 className="panel-title-rtl">تنفيذ عملية الاسترجاع</h2>
      </div>

      {!steps ? (
        <div className="empty-state">
          اختر نموذج البحث واكتب استعلاماً لتظهر هنا مراحل المعالجة والاسترجاع خطوة بخطوة.
        </div>
      ) : (
        <div className="retrieval-flow">
          <div className="r-step-card">
            <div className="r-step-head">
              <span className="r-step-badge">1</span>
              <span>Parsing Query</span>
            </div>
            <div className="r-step-body">{steps.raw_query || '—'}</div>
          </div>

          <div className="r-step-card">
            <div className="r-step-head">
              <span className="r-step-badge">2</span>
              <span>Term Lookup (Stemmed)</span>
            </div>
            <div className="r-step-body">
              {steps.stemmed_terms && steps.stemmed_terms.length > 0
                ? steps.stemmed_terms.join(', ')
                : '—'}
            </div>
          </div>

          <div className="r-step-card">
            <div className="r-step-head">
              <span className="r-step-badge">3</span>
              <span>Index Operation Trace</span>
            </div>
            <div className="r-step-body">{steps.operation_trace || '—'}</div>
          </div>

          <div className="r-step-card">
            <div className="r-step-head">
              <span className="r-step-badge">4</span>
              <span>Matching Documents</span>
            </div>
            <div className="r-step-body matched">{matchedDocs}</div>
          </div>
        </div>
      )}
    </section>
  );
}
