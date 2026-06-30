import React, { useState } from 'react';
import './Sidebar.css';

// ─── Nav Config ─────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <DashboardIcon />,
    path: '/dashboard',
  },
  {
    section: 'RESOURCES',
    items: [
      {
        id: 'compute',
        label: 'Compute',
        icon: <ComputeIcon />,
        children: [
          { id: 'vms',           label: 'Virtual Machines',    path: '/compute/virtual-machines' },
          { id: 'vm-snapshots',  label: 'VM Snapshots',        path: '/compute/vm-snapshots' },
          { id: 'auto-scaling',  label: 'Auto Scaling Groups', path: '/compute/auto-scaling' },
          { id: 'k8s',           label: 'Kubernetes Clusters', path: '/compute/kubernetes' },
          { id: 'slurm',         label: 'Slurm Clusters',      path: '/compute/slurm' },
          { id: 'baremetal',     label: 'Baremetal Servers',   path: '/compute/baremetal' },
        ],
      },
      {
        id: 'storage',
        label: 'Storage',
        icon: <StorageIcon />,
        children: [
          { id: 'volumes', label: 'Volumes', path: '/storage/volumes' },
          { id: 'volume-snapshots', label: 'Volume Snapshots', path: '/storage/volume-snapshots' },
          { id: 'object-storage', label: 'Object Storage', path: '/storage/object-storage' },
          { id: 'file-system', label: 'File System', path: '/storage/file-system' },
          { id: 'object-storage-archival', label: 'Object Storage Archival', path: '/storage/archival' },
          { id: 'container-registry', label: 'Container Registry', path: '/storage/container-registry' },
        ],
      },
      {
        id: 'networking',
        label: 'Networking',
        icon: <NetworkingIcon />,
        children: [
          { id: 'vpc', label: 'VPC', path: '/networking/vpcs' },
          { id: 'security-groups', label: 'Security Groups', path: '/networking/security-groups' },
          { id: 'load-balancers', label: 'Load Balancers', path: '/networking/load-balancers' },
        ],
      },
      {
        id: 'security',
        label: 'Security',
        icon: <SecurityIcon />,
        children: [
          { id: 'nat-gateway', label: 'NAT Gateway', path: '/security/nat-gateway' },
        ],
      },
      {
        id: 'managed-database',
        label: 'Managed Database',
        icon: <DatabaseIcon />,
        path: '/managed-database',
      },
      {
        id: 'monitoring',
        label: 'Monitoring',
        icon: <MonitoringIcon />,
        path: '/monitoring',
      },
      {
        id: 'dns',
        label: 'DNS Management',
        icon: <DnsIcon />,
        path: '/dns',
      },
    ],
  },
  {
    section: 'ADMIN',
    items: [
      { id: 'admin-dashboards', label: 'Dashboards',       icon: <AdminDashIcon />, path: '/admin-dashboards' },
      { id: 'projects',         label: 'Projects',         icon: <ProjectsIcon />,  path: '/projects' },
      { id: 'metering',         label: 'Metering',         icon: <MeteringIcon />,  path: '/metering' },
      { id: 'quota',            label: 'Quota',            icon: <QuotaIcon />,     path: '/quota' },
      { id: 'users',            label: 'Users',            icon: <UsersAdminIcon />,path: '/users' },
      { id: 'cloud-accounts',   label: 'Cloud Accounts',   icon: <CloudIcon />,     path: '/cloud-accounts' },
      { id: 'tenant-dashboard', label: 'Tenant Dashboard', icon: <TenantIcon />,    path: '/tenant-dashboard' },
    ],
  },
];


// ─── Component ───────────────────────────────────────────────────────────────
export function Sidebar({ activeId, onNavigate, collapsed, onToggleCollapse, adminMode }) {
  const [expandedItems, setExpandedItems] = useState(['compute']);

  const toggleExpand = (id) => {
    setExpandedItems(prev => prev.includes(id) ? [] : [id]);
  };

  const handleItemClick = (item) => {
    if (item.children) {
      toggleExpand(item.id);
    } else if (item.path && onNavigate) {
      onNavigate(item.path, item.id);
    }
  };

  const renderItem = (item, depth = 0) => {
    const isExpanded = expandedItems.includes(item.id);
    const isActive = activeId === item.id;
    const hasChildren = !!item.children;

    return (
      <div key={item.id} className="sidebar-nav-group">
        <button
          className={[
            'sidebar-nav-item',
            isActive ? 'sidebar-nav-item--active' : '',
            depth > 0 ? 'sidebar-nav-item--child' : '',
          ].join(' ')}
          onClick={() => handleItemClick(item)}
          title={collapsed ? item.label : undefined}
        >
          {depth === 0 && (
            <span className="sidebar-nav-icon">{item.icon}</span>
          )}
          {!collapsed && (
            <>
              <span className="sidebar-nav-label">{item.label}</span>
              {hasChildren && (
                <span className={`sidebar-nav-chevron ${isExpanded ? 'sidebar-nav-chevron--open' : ''}`}>
                  <ChevronIcon />
                </span>
              )}
            </>
          )}
        </button>

        {hasChildren && isExpanded && !collapsed && (
          <div className="sidebar-nav-children">
            {item.children.map((child) => (
              <button
                key={child.id}
                className={[
                  'sidebar-nav-item sidebar-nav-item--child',
                  activeId === child.id ? 'sidebar-nav-item--active' : '',
                ].join(' ')}
                onClick={() => onNavigate && onNavigate(child.path, child.id)}
              >
                <span className="sidebar-nav-label">{child.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">
          <CoredgeLogoMark />
        </div>
        {!collapsed && (
          <span className="sidebar-logo-wordmark">COREDGE</span>
        )}
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((section, si) => {
          if (section.section) {
            if (adminMode && section.section === 'RESOURCES') return null;
            if (!adminMode && section.section === 'ADMIN') return null;
            return (
              <div key={si} className={`sidebar-section${section.section === 'ADMIN' && adminMode ? ' sidebar-section--admin' : ''}`}>
                {!collapsed && (
                  <span className="sidebar-section-label">{section.section}{section.section === 'ADMIN' && adminMode && <span className="sidebar-admin-indicator"> ●</span>}</span>
                )}
                {section.items.map((item) => renderItem(item))}
              </div>
            );
          }
          return renderItem(section);
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        className="sidebar-collapse-btn"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <CollapseIcon flipped={collapsed} />
        <span className="sidebar-collapse-label">{collapsed ? 'Expand' : 'Collapse'}</span>
      </button>
    </aside>
  );
}

// ─── SVG Icons ───────────────────────────────────────────────────────────────
function AdminDashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 20V10M12 20V4M6 20v-6"/>
    </svg>
  );
}
function DashboardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}
function ComputeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}
function StorageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
      <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
    </svg>
  );
}
function NetworkingIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="M12 7v4M5 17l7-6 7 6" />
    </svg>
  );
}
function SecurityIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function DatabaseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4.03 3-9 3S3 13.66 3 12" />
      <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}
function MonitoringIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}
function DnsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
function ProjectsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function MeteringIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
function QuotaIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}
function UsersAdminIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function CloudIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
    </svg>
  );
}
function TenantIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}
function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function CollapseIcon({ flipped }) {
  return (
    <svg
      width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: flipped ? 'rotate(180deg)' : 'none', transition: 'transform 300ms ease' }}
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function CoredgeLogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#96CC2A" />
          <stop offset="100%" stopColor="#00B5AD" />
        </linearGradient>
      </defs>
      <path
        d="M32 20a12 12 0 1 1-12-12"
        stroke="url(#cg)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="20" cy="8" r="3" fill="url(#cg)" />
    </svg>
  );
}

// ─── Support Centre Secondary Sidebar ────────────────────────────────────────
export function SupportSidebar({ activeId, onNavigate, onBack, collapsed, onToggleCollapse }) {
  const NAV = [
    { id: 'support-overview', label: 'Overview', icon: <SuppOverviewIcon /> },
    { id: 'support-tickets',  label: 'Tickets',  icon: <SuppTicketsIcon /> },
  ];
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark"><CoredgeLogoMark /></div>
        {!collapsed && <span className="sidebar-logo-wordmark">COREDGE</span>}
      </div>

      {/* Back to Home */}
      <button className="sidebar-back-btn" onClick={onBack} title="Back to Home">
        <SuppBackIcon />
        {!collapsed && <span className="sidebar-back-btn__label">Back to Home</span>}
      </button>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="sidebar-section">
          {!collapsed && <span className="sidebar-section-label">SUPPORT CENTRE</span>}
          {NAV.map(item => (
            <div key={item.id} className="sidebar-nav-group">
              <button
                className={`sidebar-nav-item${activeId === item.id ? ' sidebar-nav-item--active' : ''}`}
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
              >
                <span className="sidebar-nav-icon">{item.icon}</span>
                {!collapsed && <span className="sidebar-nav-label">{item.label}</span>}
              </button>
            </div>
          ))}
        </div>
      </nav>

      {/* Collapse toggle */}
      <button className="sidebar-collapse-btn" onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        <CollapseIcon flipped={collapsed} />
        <span className="sidebar-collapse-label">{collapsed ? 'Expand' : 'Collapse'}</span>
      </button>
    </aside>
  );
}

// ─── Support sidebar icons ────────────────────────────────────────────────────
function SuppBackIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  );
}
function SuppOverviewIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/>
      <rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/>
      <rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  );
}
function SuppTicketsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <line x1="10" y1="9" x2="8" y2="9"/>
    </svg>
  );
}

export default Sidebar;
