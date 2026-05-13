import React from 'react';
import './StatCard.css';

const VARIANTS = {
  total:   { label: 'Total',   iconColor: '#64748B', bgColor: '#F1F5F9' },
  running: { label: 'Running', iconColor: '#10B981', bgColor: '#ECFDF5' },
  warning: { label: 'Warning', iconColor: '#F59E0B', bgColor: '#FFFBEB' },
  stopped: { label: 'Stopped', iconColor: '#EF4444', bgColor: '#FEF2F2' },
};

/**
 * StatCard
 * Compact metric display for resource status rows.
 *
 * Props:
 *   variant  'total' | 'running' | 'warning' | 'stopped'
 *   count    number
 *   label    string   (overrides default variant label)
 *   icon     ReactNode (overrides default icon)
 */
export function StatCard({ variant = 'total', count = 0, label, icon }) {
  const cfg = VARIANTS[variant] ?? VARIANTS.total;

  return (
    <div className="stat-card">
      <div
        className="stat-card-icon"
        style={{ backgroundColor: cfg.bgColor, color: cfg.iconColor }}
      >
        {icon ?? <DefaultIcon variant={variant} />}
      </div>
      <div className="stat-card-body">
        <span className="stat-card-count">{count.toLocaleString()}</span>
        <span className="stat-card-label">{label ?? cfg.label}</span>
      </div>
    </div>
  );
}

function DefaultIcon({ variant }) {
  const props = { width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: '1.75', strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (variant) {
    case 'running':
      return <svg viewBox="0 0 24 24" {...props}><circle cx="12" cy="12" r="10"/><polyline points="10 8 16 12 10 16 10 8"/></svg>;
    case 'warning':
      return <svg viewBox="0 0 24 24" {...props}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
    case 'stopped':
      return <svg viewBox="0 0 24 24" {...props}><circle cx="12" cy="12" r="10"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>;
    default:
      return <svg viewBox="0 0 24 24" {...props}><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
  }
}

export default StatCard;
