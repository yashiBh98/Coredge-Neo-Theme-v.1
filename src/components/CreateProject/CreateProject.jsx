import React, { useState } from 'react';
import styles from './CreateProject.module.css';

// ─── SVG Icons ───────────────────────────────────────────────────────────────

const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#99A1AF" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const ChevronRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D1D5DC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const ArrowLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D1116" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const ProjectIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#155DFC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="9" height="9" rx="1" />
    <rect x="13" y="2" width="9" height="9" rx="1" />
    <rect x="2" y="13" width="9" height="9" rx="1" />
    <rect x="13" y="13" width="9" height="9" rx="1" />
  </svg>
);

const SummaryIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.33" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="5" x2="21" y2="5" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="19" x2="21" y2="19" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// ─── Summary Row Icons ────────────────────────────────────────────────────────
const GridIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6A7282" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
);

const UserIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6A7282" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const FileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6A7282" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const TagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6A7282" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

// ─── Summary Row ─────────────────────────────────────────────────────────────
const SUMMARY_ICONS = { project: GridIcon, name: UserIcon, description: FileIcon, labels: TagIcon };

const SummaryRow = ({ iconKey, label, value }) => {
  const Icon = SUMMARY_ICONS[iconKey];
  return (
    <div className={styles.summaryRow}>
      <div className={styles.summaryRowLeft}>
        <Icon />
        <span className={styles.summaryRowLabel}>{label}</span>
      </div>
      <span className={styles.summaryRowValue}>{value || '–'}</span>
    </div>
  );
};

// ─── Toggle ───────────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange }) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`}
  >
    <span className={styles.toggleKnob} />
  </button>
);

// ─── Step Card ────────────────────────────────────────────────────────────────
const StepCard = ({ number, title, subtitle, headerOnly = false, headerRight, children }) => (
  <div className={`${styles.stepCard} ${headerOnly ? styles.stepCardCompact : ''}`}>
    <div className={styles.stepHeader}>
      <div className={styles.stepHeaderInner}>
        <div className={styles.stepBadge}>{number}</div>
        <div className={styles.stepMeta}>
          <h2 className={styles.stepTitle}>{title}</h2>
          <p className={styles.stepSubtitle}>{subtitle}</p>
        </div>
      </div>
      {headerRight && <div className={styles.stepHeaderRight}>{headerRight}</div>}
    </div>
    {!headerOnly && children && (
      <div className={styles.stepBody}>{children}</div>
    )}
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const CreateProject = () => {
  const [form, setForm] = useState({ name: 'default-project-123', description: 'test' });
  const [labelsSkipped, setLabelsSkipped] = useState(false);
  const [cidr] = useState('10.0.0.0/16');

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  return (
    <div className={styles.page}>

      {/* ── Breadcrumb ──────────────────────────────────────────────────── */}
      <nav className={styles.breadcrumb} aria-label="breadcrumb">
        <a href="#" className={styles.bcIcon} aria-label="Home"><HomeIcon /></a>
        <ChevronRight />
        <a href="#" className={styles.bcLink}>Dashboard</a>
        <ChevronRight />
        <span className={styles.bcCurrent}>Create Project</span>
      </nav>

      {/* ── Main layout ─────────────────────────────────────────────────── */}
      <div className={styles.layout}>

        {/* LEFT — form column */}
        <div className={styles.formCol}>

          {/* Page header */}
          <header className={styles.pageHeader}>
            <button className={styles.backBtn} aria-label="Go back"><ArrowLeft /></button>
            <div className={styles.pageHeaderBody}>
              <div className={styles.pageHeaderRow}>
                <div className={styles.pageIconWrap}><ProjectIcon /></div>
                <h1 className={styles.pageTitle}>Create Project</h1>
              </div>
              <p className={styles.pageSubtitle}>Start the project by defining name and description.</p>
            </div>
          </header>

          {/* Steps */}
          <div className={styles.steps}>

            {/* Step 1 — Basic Details */}
            <StepCard
              number="1"
              title="Basic Details"
              subtitle="Add basic details like name and description."
            >
              <div className={styles.formRow}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>
                    Name <span className={styles.req}>*</span>
                  </label>
                  <input
                    className={styles.input}
                    type="text"
                    value={form.name}
                    onChange={set('name')}
                    placeholder="Enter project name"
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Description</label>
                  <input
                    className={styles.input}
                    type="text"
                    value={form.description}
                    onChange={set('description')}
                    placeholder="Enter description"
                  />
                </div>
              </div>
            </StepCard>

            {/* Step 2 — IPv4 CIDR (filled + validated) */}
            <StepCard
              number="2"
              title="IPv4 CIDR Block"
              subtitle="Define the primary IPv4 CIDR block for your VPC"
            >
              <div className={styles.field} style={{ width: '100%' }}>
                <label className={styles.fieldLabel}>
                  IPv4 CIDR <span className={styles.req}>*</span>
                </label>
                <div className={styles.inputWrap}>
                  <input
                    className={`${styles.input} ${styles.inputValid}`}
                    type="text"
                    defaultValue={cidr}
                    placeholder="10.0.0.0/16"
                    style={{ paddingRight: 36 }}
                  />
                  <span className={styles.inputIcon}><CheckIcon /></span>
                </div>
              </div>
            </StepCard>

            {/* Step 3 — Add Labels (header only + toggle) */}
            <StepCard
              number="3"
              title="Add Labels"
              subtitle="Apply custom tags to organise your cloud resources"
              headerOnly
              headerRight={
                <div className={styles.toggleGroup}>
                  <span className={styles.toggleLabel}>{labelsSkipped ? 'Skipped' : 'Required'}</span>
                  <Toggle checked={labelsSkipped} onChange={setLabelsSkipped} />
                </div>
              }
            />

          </div>
        </div>

        {/* RIGHT — config summary */}
        <aside className={styles.summaryPanel}>

          {/* Blue header */}
          <div className={styles.summaryHeader}>
            <div className={styles.summaryIconBox}><SummaryIcon /></div>
            <div>
              <h3 className={styles.summaryTitle}>Configuration Summary</h3>
              <p className={styles.summarySubtitle}>Review your Project Details</p>
            </div>
          </div>

          {/* Rows */}
          <div className={styles.summaryBody}>
            <SummaryRow iconKey="project"     label="Project"     value="default-project-123" />
            <SummaryRow iconKey="name"        label="Name"        value={form.name} />
            <SummaryRow iconKey="description" label="Description" value={form.description} />
            <SummaryRow iconKey="labels"      label="Labels"      value="–" />
          </div>

          {/* CTA */}
          <div className={styles.summaryFooter}>
            <button className={styles.summaryBtn}>Create Project</button>
          </div>

        </aside>
      </div>
    </div>
  );
};

export default CreateProject;
