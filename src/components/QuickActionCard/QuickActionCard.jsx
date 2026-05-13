import React from 'react';
import './QuickActionCard.css';

/**
 * QuickActionCard
 * Fast-access card in the Dashboard "Quick Actions" row.
 *
 * Props:
 *   label     string     e.g. 'Create Virtual Machine as a Service'
 *   category  'compute' | 'storage' | 'networking' | 'security' | 'monitoring' | 'database'
 *   onClick   () => void
 */
export function QuickActionCard({ label, category = 'compute', onClick }) {
  return (
    <button className={`quick-action-card quick-action-card--${category}`} onClick={onClick}>
      <span className="quick-action-plus">+</span>
      <span className="quick-action-label">{label}</span>
      <span className="quick-action-arrow">→</span>
    </button>
  );
}

export default QuickActionCard;
