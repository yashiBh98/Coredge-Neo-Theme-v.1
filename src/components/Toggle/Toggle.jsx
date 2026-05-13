import React, { useId } from 'react';
import './Toggle.css';

/**
 * Toggle
 * Accessible switch input.
 *
 * Props:
 *   checked   boolean
 *   onChange  (checked: boolean) => void
 *   label     string
 *   disabled  boolean
 *   size      'sm' | 'md'
 */
export function Toggle({ checked = false, onChange, label, disabled = false, size = 'md', id: idProp }) {
  const autoId = useId();
  const id = idProp ?? autoId;

  return (
    <div className={`toggle-wrapper toggle-wrapper--${size}`}>
      {label && (
        <label className="toggle-label" htmlFor={id}>{label}</label>
      )}
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={[
          'toggle',
          `toggle--${size}`,
          checked ? 'toggle--on' : 'toggle--off',
          disabled ? 'toggle--disabled' : '',
        ].filter(Boolean).join(' ')}
        onClick={() => !disabled && onChange?.(!checked)}
      >
        <span className="toggle-thumb" />
      </button>
    </div>
  );
}

export default Toggle;
