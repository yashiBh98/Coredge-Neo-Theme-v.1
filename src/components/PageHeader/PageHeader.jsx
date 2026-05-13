import React from 'react';
import './PageHeader.css';

/**
 * PageHeader
 * Shown below breadcrumb — icon, title, subtitle, optional back button + actions.
 *
 * Props:
 *   icon       ReactNode   — icon shown in teal rounded square
 *   title      string
 *   subtitle   string
 *   showBack   boolean
 *   onBack     () => void
 *   actions    ReactNode   — right-side action buttons
 */
export function PageHeader({ icon, title, subtitle, showBack, onBack, actions }) {
  return (
    <div className="page-header">
      <div className="page-header-left">
        {showBack && (
          <button className="page-header-back" onClick={onBack} aria-label="Go back">
            <BackIcon />
          </button>
        )}

        {icon && (
          <div className="page-header-icon">
            {icon}
          </div>
        )}

        <div className="page-header-text">
          <h1 className="page-header-title">{title}</h1>
          {subtitle && (
            <p className="page-header-subtitle">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && (
        <div className="page-header-actions">
          {actions}
        </div>
      )}
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

export default PageHeader;
