import React from 'react';
import './Badge.css';

/**
 * Badge
 * Pill label for status and categories.
 *
 * Props:
 *   variant  'success' | 'warning' | 'error' | 'info' |
 *            'compute' | 'storage' | 'networking' | 'security' | 'monitoring' | 'database' |
 *            'neutral'
 *   size     'sm' | 'md'
 *   dot      boolean  — show status dot
 *   children ReactNode
 */
export function Badge({ variant = 'neutral', size = 'md', dot = false, children }) {
  return (
    <span className={`badge badge--${variant} badge--${size}`}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export default Badge;
