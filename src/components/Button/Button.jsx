import React from 'react';
import './Button.css';

/**
 * Button
 *
 * Props:
 *   variant    'primary' | 'secondary' | 'danger' | 'ghost'
 *   size       'sm' | 'md' | 'lg'
 *   icon       ReactNode  — leading icon
 *   iconRight  ReactNode  — trailing icon
 *   disabled   boolean
 *   loading    boolean
 *   fullWidth  boolean
 *   onClick    () => void
 *   children   ReactNode
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled = false,
  loading = false,
  fullWidth = false,
  onClick,
  children,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        'btn',
        `btn--${variant}`,
        `btn--${size}`,
        fullWidth ? 'btn--full' : '',
        loading ? 'btn--loading' : '',
        className,
      ].filter(Boolean).join(' ')}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && <SpinnerIcon />}
      {!loading && icon && <span className="btn-icon btn-icon--left">{icon}</span>}
      {children && <span className="btn-label">{children}</span>}
      {iconRight && !loading && <span className="btn-icon btn-icon--right">{iconRight}</span>}
    </button>
  );
}

function SpinnerIcon() {
  return (
    <svg className="btn-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round"/>
    </svg>
  );
}

export default Button;
