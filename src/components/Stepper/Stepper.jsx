import React from 'react';
import './Stepper.css';

/**
 * Stepper
 * Vertical step-by-step form container (as seen in Create VPC).
 *
 * Props:
 *   steps   Array<{ id, title, subtitle, optional?, skipped?, content: ReactNode }>
 *   current number  — 0-indexed active step
 *
 * StepCard (exported separately) can also be used standalone.
 */
export function Stepper({ steps = [], current = 0 }) {
  return (
    <div className="stepper">
      {steps.map((step, index) => (
        <StepCard
          key={step.id ?? index}
          number={index + 1}
          title={step.title}
          subtitle={step.subtitle}
          status={
            index < current ? 'completed' :
            index === current ? 'active' :
            'pending'
          }
          optional={step.optional}
          skipped={step.skipped}
        >
          {index === current && step.content}
        </StepCard>
      ))}
    </div>
  );
}

/**
 * StepCard
 * Individual step card — can be used standalone.
 *
 * Props:
 *   number    number
 *   title     string
 *   subtitle  string
 *   status    'active' | 'completed' | 'pending'
 *   optional  boolean
 *   skipped   boolean
 *   children  ReactNode  — step form content, shown when active
 */
export function StepCard({ number, title, subtitle, status = 'pending', optional, skipped, children }) {
  return (
    <div className={`step-card step-card--${status}`}>
      <div className="step-card-header">
        <div className="step-card-indicator">
          {status === 'completed' ? (
            <CheckIcon />
          ) : (
            <span className="step-card-number">{number}</span>
          )}
        </div>

        <div className="step-card-meta">
          <span className="step-card-title">{title}</span>
          {subtitle && (
            <span className="step-card-subtitle">{subtitle}</span>
          )}
        </div>

        {(optional || skipped !== undefined) && (
          <div className="step-card-badge-row">
            {skipped !== undefined && (
              <span className="step-card-status-label">
                {skipped ? 'Skipped' : 'Required'}
              </span>
            )}
          </div>
        )}
      </div>

      {children && (
        <div className="step-card-content">
          {children}
        </div>
      )}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default Stepper;
