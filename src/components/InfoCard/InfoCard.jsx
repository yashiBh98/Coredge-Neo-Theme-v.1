import React from 'react';
import './InfoCard.css';

const ArrowRight = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

/**
 * InfoCard  — simple help / support / docs card (no illustration)
 *
 * Props
 * ──────────────────────────────────────────────────────────────────
 * title      string      e.g. "Need Help Getting Started?"
 * description string     Short body copy
 * ctaLabel   string      Link text  e.g. "View Documentation"
 * onCta      () => void  Click handler
 * className  string      Extra class on root element
 */
export function InfoCard({ title, description, ctaLabel, onCta, className = '' }) {
  return (
    <div className={`ic-card ${className}`}>
      <h4 className="ic-title">{title}</h4>
      {description && <p className="ic-description">{description}</p>}
      {ctaLabel && (
        <button className="ic-cta" onClick={onCta}>
          {ctaLabel}
          <span className="ic-arrow"><ArrowRight /></span>
        </button>
      )}
    </div>
  );
}

export default InfoCard;
