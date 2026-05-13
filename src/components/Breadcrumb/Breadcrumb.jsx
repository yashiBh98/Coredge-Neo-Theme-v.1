import React from 'react';
import './Breadcrumb.css';

/**
 * Breadcrumb
 *
 * Props:
 *   items  Array<{ label: string, path?: string, icon?: ReactNode }>
 *          Last item = current page (no link)
 *   onNavigate (path) => void
 */
export function Breadcrumb({ items = [], onNavigate }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol className="breadcrumb-list">
        {/* Home */}
        <li className="breadcrumb-item">
          <button
            className="breadcrumb-home"
            onClick={() => onNavigate?.('/')}
            aria-label="Home"
          >
            <HomeIcon />
          </button>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <React.Fragment key={index}>
              <li className="breadcrumb-separator" aria-hidden="true">
                <ChevronIcon />
              </li>
              <li className="breadcrumb-item">
                {item.icon && (
                  <span className="breadcrumb-icon">{item.icon}</span>
                )}
                {isLast ? (
                  <span className="breadcrumb-current" aria-current="page">
                    {item.label}
                  </span>
                ) : (
                  <button
                    className="breadcrumb-link"
                    onClick={() => item.path && onNavigate?.(item.path)}
                  >
                    {item.label}
                  </button>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export default Breadcrumb;
