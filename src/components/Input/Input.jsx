import React, { useId } from 'react';
import './Input.css';

/**
 * Input
 *
 * Props:
 *   label       string
 *   required    boolean
 *   placeholder string
 *   helperText  string
 *   error       string     — shows error state + message
 *   disabled    boolean
 *   value       string
 *   onChange    (e) => void
 *   type        string     — 'text' | 'password' | 'email' etc.
 *   prefix      ReactNode  — leading icon/element inside input
 *   suffix      ReactNode  — trailing icon/element inside input
 */
export function Input({
  label,
  required,
  placeholder,
  helperText,
  error,
  disabled,
  value,
  onChange,
  type = 'text',
  prefix,
  suffix,
  id: idProp,
  className = '',
  ...props
}) {
  const autoId = useId();
  const id = idProp ?? autoId;

  return (
    <div className={`input-field ${error ? 'input-field--error' : ''} ${className}`}>
      {label && (
        <label className="input-label" htmlFor={id}>
          {label}
          {required && <span className="input-required" aria-hidden="true"> *</span>}
        </label>
      )}

      <div className={`input-wrapper ${disabled ? 'input-wrapper--disabled' : ''}`}>
        {prefix && <span className="input-prefix">{prefix}</span>}
        <input
          id={id}
          type={type}
          className="input-control"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
          aria-invalid={!!error}
          {...props}
        />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </div>

      {error && (
        <p id={`${id}-error`} className="input-helper input-helper--error" role="alert">
          <ErrorIcon />
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={`${id}-helper`} className="input-helper">
          {helperText}
        </p>
      )}
    </div>
  );
}

function ErrorIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  );
}

export default Input;
