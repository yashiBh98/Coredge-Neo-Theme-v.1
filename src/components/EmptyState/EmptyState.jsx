import React from 'react';
import './EmptyState.css';

/**
 * EmptyState
 * Shown when a resource list has no items.
 *
 * Props:
 *   icon        ReactNode  — illustration or icon
 *   title       string
 *   description string
 *   action      ReactNode  — optional CTA button
 */
export function EmptyState({ icon, title = 'No data found', description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {icon ?? <InboxIcon />}
      </div>
      <h3 className="empty-state-title">{title}</h3>
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {action && (
        <div className="empty-state-action">{action}</div>
      )}
    </div>
  );
}

function InboxIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

export default EmptyState;
