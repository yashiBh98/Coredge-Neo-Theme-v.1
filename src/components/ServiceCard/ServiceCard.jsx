import React, { useState } from 'react';
import './ServiceCard.css';

// ─── Category config (icon + colours) ─────────────────────────────────────────
export const CATEGORY_CONFIG = {
  compute: {
    label: 'Compute',
    color: '#3B82F6',
    bg: '#EFF6FF',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
      </svg>
    ),
  },
  storage: {
    label: 'Storage',
    color: '#F59E0B',
    bg: '#FFFBEB',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3"/>
        <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
        <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>
      </svg>
    ),
  },
  networking: {
    label: 'Networking',
    color: '#10B981',
    bg: '#ECFDF5',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>
    ),
  },
  security: {
    label: 'Security',
    color: '#EF4444',
    bg: '#FEF2F2',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
  monitoring: {
    label: 'Monitoring',
    color: '#EC4899',
    bg: '#FDF2F8',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
  },
  database: {
    label: 'Database',
    color: '#06B6D4',
    bg: '#ECFEFF',
    icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3"/>
        <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
        <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>
      </svg>
    ),
  },
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const ArrowRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

// ─── CategoryBadge (exported for re-use) ──────────────────────────────────────
export function CategoryBadge({ category }) {
  const cfg = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.compute;
  return (
    <span className="sc-badge" style={{ color: cfg.color, background: cfg.bg }}>
      <span className="sc-badge-icon">{cfg.icon}</span>
      {cfg.label}
    </span>
  );
}

// ─── ServiceCard ──────────────────────────────────────────────────────────────
/**
 * ServiceCard  — displays a cloud service tile
 *
 * Props
 * ─────────────────────────────────────────────────────────────────────────────
 * title       string       Service name  e.g. "Virtual Machine as a Service"
 * acronym     string       Short label   e.g. "VMaaS"
 * description string       1–3 sentence blurb (auto clamped to 3 lines)
 * category    string       'compute' | 'storage' | 'networking' |
 *                          'security' | 'monitoring' | 'database'
 * icon        ReactNode    Illustration rendered at 64 × 64 px
 * showAdd     boolean      Show the ⊕ add button (default false)
 * onExplore   () => void   Fired on card / CTA click
 * onAdd       () => void   Fired on ⊕ button click
 * className   string       Extra class on root element
 */
export function ServiceCard({
  title,
  acronym,
  description,
  category = 'compute',
  icon,
  showAdd = false,
  onExplore,
  onAdd,
  className = '',
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      className={`sc-card ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onExplore}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onExplore?.()}
    >
      {/* ── Top row: badge + optional add button ─────────────────── */}
      <div className="sc-top-row">
        <CategoryBadge category={category} />
        {showAdd && (
          <button
            className="sc-add-btn"
            aria-label={`Add ${title}`}
            onClick={(e) => { e.stopPropagation(); onAdd?.(); }}
          >
            <PlusIcon />
          </button>
        )}
      </div>

      {/* ── Illustration ──────────────────────────────────────────── */}
      {icon && <div className="sc-illustration" aria-hidden="true">{icon}</div>}

      {/* ── Title + acronym ───────────────────────────────────────── */}
      <div className="sc-title-block">
        <h3 className="sc-title">{title}</h3>
        {acronym && <span className="sc-acronym">{acronym}</span>}
      </div>

      {/* ── Description ───────────────────────────────────────────── */}
      {description && <p className="sc-description">{description}</p>}

      {/* ── Footer / CTA ──────────────────────────────────────────── */}
      <div className="sc-footer">
        <button
          className="sc-cta"
          tabIndex={-1}
          aria-label={`Explore ${title}`}
          onClick={(e) => { e.stopPropagation(); onExplore?.(); }}
        >
          Explore Service
          <span className={`sc-arrow ${hovered ? 'sc-arrow--shifted' : ''}`}>
            <ArrowRight />
          </span>
        </button>
      </div>
    </article>
  );
}

export default ServiceCard;
