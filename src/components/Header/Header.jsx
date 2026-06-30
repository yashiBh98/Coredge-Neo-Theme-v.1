import React, { useState, useRef, useEffect } from 'react';
import './Header.css';

const ORGS_DATA = [
  { id: 'acme',  name: 'Acme Corp',   projects: ['Production', 'Development', 'Staging', 'QA'] },
  { id: 'demo',  name: 'Demo Org',    projects: ['default', 'sandbox'] },
  { id: 'nexus', name: 'Nexus Labs',  projects: ['dev', 'staging'] },
];

const REGIONS_DATA = [
  { id: 'ap-south-1',    flag: '🇮🇳', label: 'ap-south-1',    name: 'Asia Pacific – Mumbai' },
  { id: 'us-east-1',     flag: '🇺🇸', label: 'us-east-1',     name: 'US East – N. Virginia' },
  { id: 'us-west-2',     flag: '🇺🇸', label: 'us-west-2',     name: 'US West – Oregon' },
  { id: 'eu-west-1',     flag: '🇮🇪', label: 'eu-west-1',     name: 'EU West – Ireland' },
  { id: 'eu-central-1',  flag: '🇩🇪', label: 'eu-central-1',  name: 'EU Central – Frankfurt' },
  { id: 'ap-southeast-1',flag: '🇸🇬', label: 'ap-southeast-1',name: 'Asia Pacific – Singapore' },
  { id: 'ap-northeast-1',flag: '🇯🇵', label: 'ap-northeast-1',name: 'Asia Pacific – Tokyo' },
  { id: 'me-south-1',    flag: '🇧🇭', label: 'me-south-1',    name: 'Middle East – Bahrain' },
];

const CREATE_MENU = [
  { group: 'COMPUTE', items: [
    { type: 'vm',  label: 'Virtual Machine',     icon: <VmIcon /> },
    { type: 'k8s', label: 'Kubernetes Cluster',  icon: <K8sIcon /> },
    { type: 'asg', label: 'Auto Scaling Group',  icon: <AsgIcon /> },
  ]},
  { group: 'STORAGE', items: [
    { type: 'volume',  label: 'Volume',                icon: <VolumeIcon /> },
    { type: 'bucket',  label: 'Object Storage Bucket', icon: <BucketIcon /> },
    { type: 'files',   label: 'File Storage',          icon: <FileIcon /> },
  ]},
  { group: 'NETWORKING', items: [
    { type: 'vpc', label: 'VPC',             icon: <VpcIcon /> },
    { type: 'sg',  label: 'Security Group',  icon: <SgIcon /> },
    { type: 'lb',  label: 'Load Balancer',   icon: <LbIcon /> },
  ]},
  { group: 'DATABASE', items: [
    { type: 'db',  label: 'Managed Database', icon: <DbIcon /> },
  ]},
  { group: 'DNS', items: [
    { type: 'dns', label: 'DNS Zone',         icon: <DnsMenuIcon /> },
  ]},
];

export function Header({ region, user, onSearch, onCreateResource, onLogout, onManageAccount, onSwitchAdmin, onAdminToggle }) {
  const [searchValue,   setSearchValue]  = useState('');
  const [orgOpen,       setOrgOpen]      = useState(false);
  const [projectOpen,   setProjectOpen]  = useState(false);
  const [createOpen,    setCreateOpen]   = useState(false);
  const [userOpen,      setUserOpen]     = useState(false);
  const [regionOpen,    setRegionOpen]   = useState(false);
  const [adminMode,     setAdminMode]    = useState(false);
  const [activeOrgId,   setActiveOrgId]  = useState('acme');
  const [activeProject, setActiveProject]= useState('Production');
  const [activeRegion,  setActiveRegion] = useState(
    REGIONS_DATA.find(r => r.id === (region?.label ?? 'ap-south-1')) ?? REGIONS_DATA[0]
  );

  const handleSearch = (e) => { setSearchValue(e.target.value); onSearch?.(e.target.value); };
  const closeAll = () => { setOrgOpen(false); setProjectOpen(false); setCreateOpen(false); setUserOpen(false); setRegionOpen(false); };

  const selectedOrg = ORGS_DATA.find(o => o.id === activeOrgId) ?? ORGS_DATA[0];

  const switchOrg = (org) => {
    setActiveOrgId(org.id);
    setActiveProject(org.projects[0]);
    setOrgOpen(false);
  };

  return (
    <header className={`header${adminMode ? ' header--admin' : ''}`}>
      {(orgOpen || projectOpen || createOpen || userOpen || regionOpen) && (
        <div className="header-overlay" onClick={closeAll} />
      )}
      {adminMode && (
        <div className="header-admin-badge">
          <span>⬡ ADMIN MODE</span>
        </div>
      )}

      {/* Left: Org + Project selectors */}
      <div className="header-left">
        {/* Org selector */}
        <div style={{ position: 'relative' }}>
          <button
            className={`header-org-selector ${orgOpen ? 'header-org-selector--open' : ''}`}
            onClick={() => { setOrgOpen(p => !p); setProjectOpen(false); setCreateOpen(false); setUserOpen(false); }}
          >
            <span className="header-org-dot" />
            <div className="header-org-info">
              <span className="header-org-label">Organization</span>
              <span className="header-org-name">{selectedOrg.name}</span>
            </div>
            <ChevronDownIcon size={13} />
          </button>

          {orgOpen && (
            <div className="header-dropdown header-dropdown--org">
              <div className="header-dropdown-section">SWITCH ORGANIZATION</div>
              {ORGS_DATA.map(org => (
                <button
                  key={org.id}
                  className={`header-dropdown-item ${org.id === activeOrgId ? 'header-dropdown-item--active' : ''}`}
                  onClick={() => switchOrg(org)}
                >
                  <span className="header-dropdown-item-check">
                    {org.id === activeOrgId && <CheckIcon />}
                  </span>
                  <span className="header-dropdown-item-content">
                    <span className="header-dropdown-item-name">{org.name}</span>
                    <span className="header-dropdown-item-sub">{org.projects.length} project{org.projects.length !== 1 ? 's' : ''}</span>
                  </span>
                </button>
              ))}
              <div className="header-dropdown-divider" />
              <button className="header-dropdown-item header-dropdown-item--action">
                <PlusIcon /> New Organization
              </button>
              <button className="header-dropdown-item header-dropdown-item--action">
                <SettingsIcon /> Manage Organizations
              </button>
            </div>
          )}
        </div>

        <span className="header-sep">/</span>

        {/* Project selector */}
        <div style={{ position: 'relative' }}>
          <button
            className={`header-org-selector header-project-selector ${projectOpen ? 'header-org-selector--open' : ''}`}
            onClick={() => { setProjectOpen(p => !p); setOrgOpen(false); setCreateOpen(false); setUserOpen(false); }}
          >
            <ProjectIcon />
            <div className="header-org-info">
              <span className="header-org-label">Project</span>
              <span className="header-org-name">{activeProject}</span>
            </div>
            <ChevronDownIcon size={13} />
          </button>

          {projectOpen && (
            <div className="header-dropdown header-dropdown--org">
              <div className="header-dropdown-section">SWITCH PROJECT — {selectedOrg.name.toUpperCase()}</div>
              {selectedOrg.projects.map(proj => (
                <button
                  key={proj}
                  className={`header-dropdown-item ${proj === activeProject ? 'header-dropdown-item--active' : ''}`}
                  onClick={() => { setActiveProject(proj); setProjectOpen(false); }}
                >
                  <span className="header-dropdown-item-check">
                    {proj === activeProject && <CheckIcon />}
                  </span>
                  <span className="header-dropdown-item-content">
                    <span className="header-dropdown-item-name">{proj}</span>
                  </span>
                </button>
              ))}
              <div className="header-dropdown-divider" />
              <button className="header-dropdown-item header-dropdown-item--action">
                <PlusIcon /> New Project
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Center: Region + Search */}
      <div className="header-center">
        {/* Region selector */}
        <div style={{ position: 'relative' }}>
          <button
            className={`header-region-pill ${regionOpen ? 'header-region-pill--open' : ''}`}
            onClick={() => { setRegionOpen(p => !p); setOrgOpen(false); setProjectOpen(false); setCreateOpen(false); setUserOpen(false); }}
          >
            <span className="header-region-flag">{activeRegion.flag}</span>
            <span className="header-region-label">{activeRegion.label}</span>
            <ChevronDownIcon size={14} />
          </button>

          {regionOpen && (
            <div className="header-dropdown header-dropdown--region">
              <div className="header-dropdown-section">SELECT REGION</div>
              {REGIONS_DATA.map(r => (
                <button
                  key={r.id}
                  className={`header-dropdown-item ${r.id === activeRegion.id ? 'header-dropdown-item--active' : ''}`}
                  onClick={() => { setActiveRegion(r); setRegionOpen(false); }}
                >
                  <span className="header-dropdown-item-check">
                    {r.id === activeRegion.id && <CheckIcon />}
                  </span>
                  <span className="header-region-flag" style={{ fontSize: 15 }}>{r.flag}</span>
                  <span className="header-dropdown-item-content">
                    <span className="header-dropdown-item-name">{r.name}</span>
                    <span className="header-dropdown-item-sub">{r.label}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="header-search">
          <SearchIcon />
          <input
            className="header-search-input"
            placeholder="Search resources..."
            value={searchValue}
            onChange={handleSearch}
          />
          <span className="header-search-kbd">⌘ K</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="header-right">
        {/* Admin toggle */}
        <button
          className={`header-admin-btn${adminMode ? ' header-admin-btn--active' : ''}`}
          onClick={() => { const next = !adminMode; setAdminMode(next); onAdminToggle?.(next); }}
        >
          <AdminIcon />
          {adminMode ? 'Switch to project view' : 'Switch to Admin'}
        </button>

        {/* Create split button */}
        <div className="header-create-split" style={{ position: 'relative' }}>
          <button className="header-create-btn" onClick={() => { onCreateResource?.('vm'); setCreateOpen(false); }}>
            + Create
          </button>
          <button
            className="header-create-caret"
            aria-label="More create options"
            onClick={() => { setCreateOpen(p => !p); setOrgOpen(false); setProjectOpen(false); setUserOpen(false); }}
          >
            <ChevronDownIcon size={14} />
          </button>

          {createOpen && (
            <div className="header-dropdown header-dropdown--create">
              {CREATE_MENU.map(group => (
                <div key={group.group}>
                  <div className="header-dropdown-section">{group.group}</div>
                  {group.items.map(item => (
                    <button
                      key={item.type}
                      className="header-dropdown-item"
                      onClick={() => { onCreateResource?.(item.type); setCreateOpen(false); }}
                    >
                      <span className="header-dropdown-item-icon">{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Avatar / User menu */}
        <div style={{ position: 'relative' }}>
          <button
            className="header-avatar"
            aria-label={user?.name ?? 'User menu'}
            onClick={() => { setUserOpen(p => !p); setOrgOpen(false); setProjectOpen(false); setCreateOpen(false); }}
          >
            <span className="header-avatar-initials">{user?.initials ?? 'JD'}</span>
            <ChevronDownIcon size={14} color="var(--color-text-secondary)" />
          </button>

          {userOpen && (
            <div className="header-dropdown header-dropdown--user">
              <div className="header-user-profile">
                <div className="header-user-avatar-lg">{user?.initials ?? 'JD'}</div>
                <div>
                  <div className="header-user-name">{user?.name ?? 'John Doe'}</div>
                  <div className="header-user-email">{user?.email ?? 'john.doe@acme.com'}</div>
                </div>
              </div>
              <div className="header-dropdown-divider" />
              <button className="header-dropdown-item" onClick={() => { onManageAccount?.(); setUserOpen(false); }}>
                <span className="header-dropdown-item-icon"><UserIcon /></span>Profile Settings
              </button>
              <button className="header-dropdown-item" onClick={() => setUserOpen(false)}>
                <span className="header-dropdown-item-icon"><KeyIcon /></span>API Keys
              </button>
              <button className="header-dropdown-item" onClick={() => { onManageAccount?.(); setUserOpen(false); }}>
                <span className="header-dropdown-item-icon"><ManageIcon /></span>Manage Account
              </button>
              <div className="header-dropdown-divider" />
              <button className="header-dropdown-item header-dropdown-item--danger" onClick={() => { onLogout?.(); setUserOpen(false); }}>
                <span className="header-dropdown-item-icon"><LogoutIcon /></span>Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── Icons ───────────────────────────────────────────────────────────────────
function OrgIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}
function ProjectIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function ChevronDownIcon({ size = 16, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function SettingsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function KeyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  );
}
function ManageIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
function VmIcon()     { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>; }
function K8sIcon()    { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>; }
function AsgIcon()    { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="8" height="6" rx="1"/><rect x="9" y="15" width="6" height="6" rx="1"/><rect x="14" y="3" width="8" height="6" rx="1"/><line x1="6" y1="9" x2="12" y2="15"/><line x1="18" y1="9" x2="12" y2="15"/></svg>; }
function VolumeIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>; }
function BucketIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>; }
function FileIcon()   { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>; }
function VpcIcon()    { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>; }
function SgIcon()     { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>; }
function LbIcon()     { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><path d="M5 12l7-7 7 7"/></svg>; }
function DbIcon()     { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4.03 3-9 3S3 13.66 3 12"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>; }
function DnsMenuIcon(){ return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="4" rx="1"/><rect x="2" y="10" width="20" height="4" rx="1"/><rect x="2" y="17" width="20" height="4" rx="1"/></svg>; }
function AdminIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>; }

export default Header;
