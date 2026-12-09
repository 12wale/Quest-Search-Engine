import React from 'react';
import { CheckIcon } from './Icons';

function getStepStatus(stepNumber, activeStep) {
  if (activeStep > stepNumber) return 'completed';
  if (activeStep === stepNumber) return 'active';
  return 'pending';
}

function StepStatusLabel({ status }) {
  if (status === 'completed') {
    return (
      <span className="r-step-state" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        <CheckIcon size={12} />
        <span>Done</span>
      </span>
    );
  }
  if (status === 'active') return <span className="r-step-state">Running...</span>;
  return <span className="r-step-state" style={{ color: 'var(--text-muted)' }}>Pending</span>;
}

/**
 * StepVisualizer
 * Animated horizontal 4-step retrieval execution pipeline with live progress bar.
 */
export default function StepVisualizer({ steps, results, activeStep = 0 }) {
  const matchedDocs =
    results && results.length > 0 ? results.map((r) => r.doc_id).join(', ') : 'None';

  const progressPercent = !steps ? 0 : Math.min(100, Math.max(0, (activeStep / 4) * 100));

  const retrievalSteps = [
    {
      num: 1,
      title: 'Parsing Query',
      content: steps?.raw_query || '—',
      isMatched: false,
    },
    {
      num: 2,
      title: 'Term Lookup',
      content:
        steps?.stemmed_terms && steps.stemmed_terms.length > 0
          ? steps.stemmed_terms.join(', ')
          : '—',
      isMatched: false,
    },
    {
      num: 3,
      title: 'Operation Trace',
      content: steps?.operation_trace || '—',
      isMatched: false,
    },
    {
      num: 4,
      title: 'Matching Docs',
      content: matchedDocs,
      isMatched: true,
    },
  ];

  return (
    <section className="panel animate-in">
      <div className="panel-header">
        <h2 className="panel-title">Query Retrieval Execution</h2>
        <span className={`status-pill ${activeStep >= 4 ? 'ready' : ''}`}>
          {!steps
            ? 'Waiting for Query'
            : activeStep < 4
            ? `Running Step ${activeStep} of 4...`
            : 'Execution Complete'}
        </span>
      </div>

      {!steps ? (
        <div className="empty-state">
          Select a retrieval model and submit a query to watch the pipeline execute step-by-step.
        </div>
      ) : (
        <>
          <div className="pipeline-progress-track" aria-hidden="true">
            <div
              className="pipeline-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="retrieval-flow">
            {retrievalSteps.map((step) => {
              const status = getStepStatus(step.num, activeStep);
              const isVisible = activeStep >= step.num;

              return (
                <div key={step.num} className={`r-step-card ${status}`}>
                  <div className="r-step-head">
                    <div className="r-step-head-left">
                      <span className="r-step-badge">
                        {status === 'completed' ? <CheckIcon size={13} /> : step.num}
                      </span>
                      <span>{step.title}</span>
                    </div>
                    <StepStatusLabel status={status} />
                  </div>

                  {isVisible ? (
                    <div className={`r-step-body ${step.isMatched ? 'matched' : ''}`}>
                      {step.content}
                    </div>
                  ) : (
                    <div className="r-step-body" style={{ opacity: 0.45 }}>
                      ...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
