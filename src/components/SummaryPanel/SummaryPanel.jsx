import React from 'react';
import './SummaryPanel.css';

/**
 * SummaryPanel
 * Sticky right-column card (as seen in Create VPC Configuration Summary).
 *
 * Props:
 *   title     string
 *   subtitle  string
 *   icon      ReactNode
 *   rows      Array<{ label: string, value: string, icon?: ReactNode }>
 *   ctaLabel  string
 *   onSubmit  () => void
 *   ctaDisabled boolean
 */
export function SummaryPanel({ title, subtitle, icon, rows = [], ctaLabel = 'Submit', onSubmit, ctaDisabled }) {
  return (
    <aside className="summary-panel">
      {/* Gradient header */}
      <div className="summary-panel-header">
        <div className="summary-panel-header-icon">
          {icon ?? <DefaultSummaryIcon />}
        </div>
        <div className="summary-panel-header-text">
          <span className="summary-panel-title">{title}</span>
          {subtitle && (
            <span className="summary-panel-subtitle">{subtitle}</span>
          )}
        </div>
      </div>

      {/* Rows */}
      <div className="summary-panel-body">
        {rows.map((row, i) => (
          <div key={i} className="summary-panel-row">
            <div className="summary-panel-row-label">
              {row.icon && <span className="summary-panel-row-icon">{row.icon}</span>}
              <span>{row.label}</span>
            </div>
            <span className={`summary-panel-row-value ${!row.value ? 'summary-panel-row-value--empty' : ''}`}>
              {row.value || '—'}
            </span>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="summary-panel-footer">
        <button
          className="summary-panel-cta"
          onClick={onSubmit}
          disabled={ctaDisabled}
        >
          {ctaLabel}
        </button>
      </div>
    </aside>
  );
}

function DefaultSummaryIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export default SummaryPanel;
