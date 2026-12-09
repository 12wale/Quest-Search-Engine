import React from 'react';

const BUILD_PIPELINE_STEPS = [
  {
    num: 1,
    title: 'Tokenization',
    ar: 'تقسيم النص إلى كلمات',
    sample: '["information", "retrieval", ...]',
  },
  {
    num: 2,
    title: 'Case Folding & Normalization',
    ar: 'تحويل للحروف الصغيرة',
    sample: '["information", "retrieval"]',
  },
  {
    num: 3,
    title: 'Stop-word Removal',
    ar: 'حذف الكلمات الشائعة',
    sample: '["information", "retrieval"]',
  },
  {
    num: 4,
    title: 'Porter Stemming',
    ar: 'إرجاع الكلمة للجذر',
    sample: '["inform", "retriev"]',
  },
  {
    num: 5,
    title: 'Term Dictionary',
    ar: 'معجم المصطلحات',
    sample: 'inform, retriev, ...',
  },
  {
    num: 6,
    title: 'Posting Lists / Index',
    ar: 'قوائم المستندات والمواقع',
    sample: 'inform → [D1, D2, D7]',
  },
];

/**
 * CorpusPanel
 * Displays the 6-step horizontal Index Construction flow and Build Index trigger (no file upload).
 */
export default function CorpusPanel({ corpusStats, isBuilding, onBuildIndex }) {
  const isReady = corpusStats?.status === 'ready';

  return (
    <section className="panel">
      <div className="panel-header-rtl">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="build-btn"
            onClick={onBuildIndex}
            disabled={isBuilding}
          >
            {isBuilding ? 'جاري بناء الفهرس...' : 'بناء / تحديث الفهرس'}
          </button>
          <span className={`status-pill ${isReady ? 'ready' : ''}`}>
            {isReady
              ? `جاهز (${corpusStats.totalDocuments} مستند | ${corpusStats.uniqueTerms} مصطلح)`
              : corpusStats?.status || 'غير مبني'}
          </span>
        </div>
        <h2 className="panel-title-rtl">خطوات بناء الفهرس</h2>
      </div>

      <div className="horizontal-steps">
        {BUILD_PIPELINE_STEPS.map((step) => (
          <div key={step.num} className="h-step-card">
            <div className="h-step-num">{step.num}</div>
            <div>
              <div className="h-step-title">{step.title}</div>
              <div className="h-step-ar">{step.ar}</div>
            </div>
            <div className="h-step-sample">{step.sample}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
