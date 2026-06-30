import React, { useState } from 'react';

// ─── DS Components ───────────────────────────────────────────────────────────
import { Sidebar, SupportSidebar } from './components/Sidebar/Sidebar';
import { Header }         from './components/Header/Header';
import { StatCard }       from './components/StatCard/StatCard';
import { PageHeader }     from './components/PageHeader/PageHeader';
import { Button }         from './components/Button/Button';
import { Badge }          from './components/Badge/Badge';
import { Input }          from './components/Input/Input';
import { Stepper }        from './components/Stepper/Stepper';
import { SummaryPanel }   from './components/SummaryPanel/SummaryPanel';
import { EmptyState }     from './components/EmptyState/EmptyState';
import { QuickActionCard }from './components/QuickActionCard/QuickActionCard';
import { Breadcrumb }     from './components/Breadcrumb/Breadcrumb';

// ─── Portal Styles ───────────────────────────────────────────────────────────
import './portal.css';
import './styles/globals.css';

// ══════════════════════════════════════════════════════════════════════════════
// SHARED SUB-COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════

// Status badge (used in tables/cards)
function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      <span className="status-badge__dot" />
      {{ running: 'Running', stopped: 'Stopped', warning: 'Warning', pending: 'Pending', active: 'Active', allocated: 'Allocated' }[status] || status}
    </span>
  );
}

// Confirm dialog
function ConfirmDialog({ title, message, dangerous, onConfirm, onCancel }) {
  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
        <div className={`confirm-dialog__header${dangerous ? ' confirm-dialog__header--danger' : ''}`}>
          <span className="confirm-dialog__icon">{dangerous ? <WarningIcon /> : <InfoIcon />}</span>
          <h3 className="confirm-dialog__title">{title}</h3>
        </div>
        <p className="confirm-dialog__message">{message}</p>
        <div className="confirm-dialog__actions">
          <button className="confirm-dialog__cancel" onClick={onCancel}>Cancel</button>
          <button className={`confirm-dialog__confirm${dangerous ? ' confirm-dialog__confirm--danger' : ''}`} onClick={onConfirm}>
            {dangerous ? `Yes, ${title}` : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Three-dot action menu
function ActionMenu({ actions }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [popupStyle, setPopupStyle] = useState({});
  const triggerRef = React.useRef(null);

  const openMenu = (e) => {
    e.stopPropagation();
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPopupStyle({
        top: rect.bottom + 4,
        right: window.innerWidth - rect.right,
      });
    }
    setOpen(p => !p);
  };

  return (
    <div className="action-menu">
      <button ref={triggerRef} className="action-menu__trigger" onClick={openMenu}>
        <DotsIcon />
      </button>
      {open && (
        <>
          <div className="action-menu__overlay" onClick={() => setOpen(false)} />
          <div className="action-menu__popup" style={popupStyle}>
            {actions.map((a, i) => {
              if (a.label === 'separator') return <div key={i} className="action-menu__sep" />;
              return (
                <button key={i}
                  onClick={e => {
                    e.stopPropagation();
                    if (a.confirm) {
                      setOpen(false);
                      setConfirm({ label: a.label, message: a.confirm, onConfirm: a.onClick });
                    } else {
                      a.onClick?.();
                      setOpen(false);
                    }
                  }}
                  className={`action-menu__item${a.danger ? ' action-menu__item--danger' : ''}`}>
                  <span className="action-menu__item-icon">{a.icon}</span>
                  {a.label}
                </button>
              );
            })}
          </div>
        </>
      )}
      {confirm && (
        <ConfirmDialog
          title={confirm.label}
          message={confirm.message}
          dangerous={true}
          onConfirm={() => { confirm.onConfirm?.(); setConfirm(null); }}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

// Inline empty state
function InlineEmptyState({ icon, title, message, ctaLabel, onCta }) {
  return (
    <div className="inline-empty">
      <div className="inline-empty__icon">{icon}</div>
      <p className="inline-empty__title">{title}</p>
      <p className="inline-empty__msg">{message}</p>
      {ctaLabel && (
        <button className="inline-empty__cta" onClick={onCta}>{ctaLabel}</button>
      )}
    </div>
  );
}

// Data table
function DataTable({ columns, rows, onRowClick, emptyTitle, emptyMessage, onEmptyCta, emptyCta }) {
  if (rows.length === 0) {
    return (
      <InlineEmptyState
        icon={<EmptyBoxIcon />}
        title={emptyTitle || 'No resources found'}
        message={emptyMessage || 'Try adjusting your search or create a new resource.'}
        ctaLabel={emptyCta}
        onCta={onEmptyCta}
      />
    );
  }
  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={col.width ? { width: col.width } : {}}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.id ?? i}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={onRowClick ? { cursor: 'pointer' } : undefined}
            >
              {columns.map(col => (
                <td key={col.key}>{col.render ? col.render(row) : (row[col.key] ?? '—')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Listing toolbar
function ListingToolbar({ onRefresh, lastRefreshed }) {
  const [showMeta, setShowMeta] = useState(!!lastRefreshed);

  // Auto-dismiss "Updated just now" after 2.5 s
  React.useEffect(() => {
    if (!lastRefreshed) { setShowMeta(false); return; }
    setShowMeta(true);
    const t = setTimeout(() => setShowMeta(false), 2500);
    return () => clearTimeout(t);
  }, [lastRefreshed]);

  return (
    <div className="listing-toolbar">
      <div className="listing-toolbar__group">
        <button className="listing-toolbar__btn" title="Export">
          <ExportIcon />
        </button>
        <button className="listing-toolbar__btn" title="Download">
          <DownloadIcon />
        </button>
        <button className="listing-toolbar__btn" title="View Preferences">
          <PrefsIcon />
        </button>
        {showMeta && (
          <span className="listing-toolbar__refresh-meta listing-toolbar__refresh-meta--fade">
            Updated just now
          </span>
        )}
      </div>
    </div>
  );
}

// Select field (form helper)
function SelectField({ label, value, onChange, options, required }) {
  return (
    <div className="select-field">
      <label className="select-label">
        {label}{required && <span className="select-label__req">*</span>}
      </label>
      <select className="select-control" value={value} onChange={onChange}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SAMPLE DATA
// ══════════════════════════════════════════════════════════════════════════════

const SAMPLE_VMS = [
  { id: 'vm-001', name: 'web-prod-01',       status: 'running', flavor: 'c2.medium', vcpu: 2,  ram: '4 GiB',  vpc: 'prod-vpc',    zone: 'ap-south-1a', ip: '10.0.1.12',  created: 'Mar 20, 2026', os: 'Ubuntu 22.04'  },
  { id: 'vm-002', name: 'web-prod-02',       status: 'running', flavor: 'c2.medium', vcpu: 2,  ram: '4 GiB',  vpc: 'prod-vpc',    zone: 'ap-south-1b', ip: '10.0.1.13',  created: 'Mar 20, 2026', os: 'Ubuntu 22.04'  },
  { id: 'vm-003', name: 'api-server-01',     status: 'running', flavor: 'c4.large',  vcpu: 4,  ram: '8 GiB',  vpc: 'prod-vpc',    zone: 'ap-south-1a', ip: '10.0.2.5',   created: 'Mar 18, 2026', os: 'Ubuntu 22.04'  },
  { id: 'vm-004', name: 'db-primary-01',     status: 'warning', flavor: 'c8.xlarge', vcpu: 8,  ram: '16 GiB', vpc: 'prod-vpc',    zone: 'ap-south-1a', ip: '10.0.3.10',  created: 'Feb 14, 2026', os: 'CentOS 8'      },
  { id: 'vm-005', name: 'db-replica-02',     status: 'warning', flavor: 'c8.xlarge', vcpu: 8,  ram: '16 GiB', vpc: 'prod-vpc',    zone: 'ap-south-1b', ip: '10.0.3.11',  created: 'Feb 14, 2026', os: 'CentOS 8'      },
  { id: 'vm-006', name: 'staging-worker-01', status: 'running', flavor: 'c2.small',  vcpu: 2,  ram: '2 GiB',  vpc: 'staging-vpc', zone: 'ap-south-1a', ip: '10.1.0.5',   created: 'Mar 10, 2026', os: 'Debian 11'     },
  { id: 'vm-007', name: 'staging-worker-05', status: 'stopped', flavor: 'c2.small',  vcpu: 2,  ram: '2 GiB',  vpc: 'staging-vpc', zone: 'ap-south-1b', ip: '10.1.0.9',   created: 'Mar 10, 2026', os: 'Debian 11'     },
  { id: 'vm-008', name: 'bastion-host',      status: 'running', flavor: 'c1.micro',  vcpu: 1,  ram: '1 GiB',  vpc: 'prod-vpc',    zone: 'ap-south-1a', ip: '10.0.0.2',   created: 'Jan 02, 2026', os: 'Ubuntu 20.04'  },
];

const SAMPLE_VOLUMES = [
  {
    id: 'vol-001', name: 'data-vol-01', status: 'attached', volType: 'Root',
    size: 100, type: 'SSD NVMe Premium', tier: 'Performance_Storage_1K',
    vpc: 'prod-vpc', subnet: 'subnet-priv-01 (10.0.2.0/24)', zone: 'AZ 1',
    created: 'Mar 12, 2026', updatedAt: 'Apr 18, 2026',
    labels: ['production', 'database'],
    attachedVMs: [{ name: 'db-primary-01', status: 'running', os: 'Ubuntu 22.04', vcpu: 4, ram: 8, disk: 100 }],
    snapshots: [
      { id: 'vs-001', name: 'data-vol-01-snap-01', created: 'Apr 01, 2026' },
      { id: 'vs-002', name: 'data-vol-01-snap-02', created: 'Apr 08, 2026' },
    ],
  },
  {
    id: 'vol-002', name: 'data-vol-02', status: 'attached', volType: 'Data',
    size: 200, type: 'SSD NVMe Premium', tier: 'Performance_Storage_2K',
    vpc: 'prod-vpc', subnet: 'subnet-priv-01 (10.0.2.0/24)', zone: 'AZ 1',
    created: 'Mar 12, 2026', updatedAt: 'Apr 17, 2026',
    labels: ['production'],
    attachedVMs: [{ name: 'db-replica-02', status: 'running', os: 'Ubuntu 22.04', vcpu: 4, ram: 8, disk: 200 }],
    snapshots: [
      { id: 'vs-003', name: 'data-vol-02-snap-01', created: 'Apr 05, 2026' },
    ],
  },
  {
    id: 'vol-003', name: 'data-vol-03', status: 'unattached', volType: 'Data',
    size: 100, type: 'SSD Standard', tier: 'Standard_Storage',
    vpc: 'prod-vpc', subnet: 'subnet-priv-02 (10.0.3.0/24)', zone: 'AZ 2',
    created: 'Mar 27, 2026', updatedAt: 'Mar 27, 2026',
    labels: [],
    attachedVMs: [],
    snapshots: [],
  },
  {
    id: 'vol-004', name: 'backup-archive', status: 'unattached', volType: 'Data',
    size: 500, type: 'HDD', tier: 'Standard_Storage',
    vpc: 'prod-vpc', subnet: 'subnet-priv-01 (10.0.2.0/24)', zone: 'AZ 1',
    created: 'Jan 10, 2026', updatedAt: 'Feb 14, 2026',
    labels: ['backup', 'archival'],
    attachedVMs: [],
    snapshots: [
      { id: 'vs-004', name: 'backup-archive-snap-01', created: 'Feb 14, 2026' },
    ],
  },
  {
    id: 'vol-005', name: 'staging-data-01', status: 'attached', volType: 'Root',
    size: 50, type: 'SSD Standard', tier: 'Standard_Storage',
    vpc: 'staging-vpc', subnet: 'subnet-pub-01 (10.0.1.0/24)', zone: 'AZ 1',
    created: 'Feb 28, 2026', updatedAt: 'Apr 10, 2026',
    labels: ['staging'],
    attachedVMs: [{ name: 'staging-worker-01', status: 'running', os: 'Debian 12', vcpu: 2, ram: 4, disk: 50 }],
    snapshots: [],
  },
];

const SAMPLE_VOL_SNAPSHOTS = [
  { id: 'vs-001', name: 'data-vol-01-snap-01', volName: 'data-vol-01', volId: 'vol-001', size: '100 GiB', created: 'Apr 01, 2026', labels: ['production'] },
  { id: 'vs-002', name: 'data-vol-01-snap-02', volName: 'data-vol-01', volId: 'vol-001', size: '100 GiB', created: 'Apr 08, 2026', labels: ['production'] },
  { id: 'vs-003', name: 'data-vol-02-snap-01', volName: 'data-vol-02', volId: 'vol-002', size: '200 GiB', created: 'Apr 05, 2026', labels: ['production', 'backup'] },
  { id: 'vs-004', name: 'backup-archive-snap-01', volName: 'backup-archive', volId: 'vol-004', size: '500 GiB', created: 'Feb 14, 2026', labels: ['archival'] },
];

const SAMPLE_CLUSTERS = [
  { id: 'k8s-001', name: 'k8s-prod-main',   provider: 'AWS',   status: 'running', version: '1.29', nodes: 5,  region: 'ap-south-1', created: 'Feb 01, 2026', provColor: '#FF9900', provBg: '#FFF7ED' },
  { id: 'k8s-002', name: 'k8s-staging',     provider: 'Azure', status: 'running', version: '1.28', nodes: 3,  region: 'ap-south-1', created: 'Mar 01, 2026', provColor: '#0078D4', provBg: '#EFF6FF' },
  { id: 'k8s-003', name: 'k8s-dev-cluster', provider: 'GKE',   status: 'warning', version: '1.27', nodes: 2,  region: 'ap-south-1', created: 'Mar 15, 2026', provColor: '#4285F4', provBg: '#EFF6FF' },
];

const SAMPLE_VPCS = [
  {
    id: 'vpc-001', name: 'default-vpc-12', project: 'default-project',
    cidr: '10.0.0.0/24', cidrMethod: 'Manual Input',
    status: 'active', description: 'default-vpc',
    labels: ['prod', 'primary'], created: '08 days ago', updatedAt: '02 days ago',
    cidrs: ['10.0.0.0/24'],
    subnets: [
      { id: 'sub-001', name: 'default-01', vpc: 'default-vpc-12', az: 'AZ 1', cidr: '10.0.0.0/26', vpcCidr: '10.0.0.0/24', createdBy: 'User', labels: ['primary'], created: '08 days ago', updatedAt: '02 days ago', status: 'active' },
      { id: 'sub-002', name: 'private-subnet', vpc: 'default-vpc-12', az: 'AZ 2', cidr: '10.0.0.64/26', vpcCidr: '10.0.0.0/24', createdBy: 'Ashok', labels: [], created: '05 days ago', updatedAt: '01 days ago', status: 'active' },
    ],
  },
  {
    id: 'vpc-002', name: 'staging-vpc', project: 'default-project',
    cidr: '10.1.0.0/16', cidrMethod: 'Manual Input',
    status: 'active', description: 'Staging environment VPC',
    labels: ['staging'], created: '60 days ago', updatedAt: '10 days ago',
    cidrs: ['10.1.0.0/16', '10.1.128.0/18'],
    subnets: [
      { id: 'sub-003', name: 'staging-pub', vpc: 'staging-vpc', az: 'AZ 1', cidr: '10.1.0.0/24', vpcCidr: '10.1.0.0/16', createdBy: 'Rahul', labels: ['public'], created: '55 days ago', updatedAt: '10 days ago', status: 'active' },
    ],
  },
  {
    id: 'vpc-003', name: 'dev-vpc', project: 'default-project',
    cidr: '10.2.0.0/16', cidrMethod: 'Generated',
    status: 'active', description: '',
    labels: [], created: '30 days ago', updatedAt: '05 days ago',
    cidrs: ['10.2.0.0/16'],
    subnets: [],
  },
  {
    id: 'vpc-004', name: 'dr-vpc', project: 'default-project',
    cidr: '172.16.0.0/16', cidrMethod: 'Manual Input',
    status: 'pending', description: 'Disaster recovery VPC',
    labels: ['dr', 'backup'], created: '15 days ago', updatedAt: '15 days ago',
    cidrs: ['172.16.0.0/16'],
    subnets: [],
  },
];

const SAMPLE_PROJECTS = [
  { id: 'proj-001', name: 'Production',   vms: 12, volumes: 18, users: 8,  created: 'Jan 01, 2026', status: 'running' },
  { id: 'proj-002', name: 'Staging',      vms: 6,  volumes: 8,  users: 5,  created: 'Jan 15, 2026', status: 'running' },
  { id: 'proj-003', name: 'Development',  vms: 4,  volumes: 5,  users: 12, created: 'Feb 01, 2026', status: 'warning' },
  { id: 'proj-004', name: 'Data Science', vms: 2,  volumes: 0,  users: 3,  created: 'Mar 10, 2026', status: 'running' },
];

// Extended detail data keyed by vm id (falls back to 'default')
const VM_DETAIL_DATA = {
  default: {
    publicIp:      '103.21.45.67',
    subnet:        '10.0.1.0/24',
    securityGroup: 'sg-web-prod',
    keyPair:       'prod-key-pair',
    volType:       'SSD NVMe Premium',
    rootVolSize:   50,
    updatedAt:     'Apr 10, 2026 14:20 UTC',
    snapshots: [
      { id: 'snap-001', name: 'pre-upgrade-snapshot',   size: '52 GiB', status: 'available', created: 'Apr 09, 2026', desc: 'Before kernel upgrade to 6.5' },
      { id: 'snap-002', name: 'weekly-backup-2026-03',  size: '50 GiB', status: 'available', created: 'Mar 31, 2026', desc: 'Automated weekly snapshot' },
      { id: 'snap-003', name: 'manual-checkpoint-01',   size: '48 GiB', status: 'available', created: 'Mar 10, 2026', desc: '' },
    ],
    volumes: [
      { id: 'vol-root', name: 'root-volume',  type: 'SSD NVMe Premium', size: '50 GiB',  status: 'attached', device: '/dev/vda', bootable: true  },
      { id: 'vol-data', name: 'data-vol-01',  type: 'SSD',              size: '100 GiB', status: 'attached', device: '/dev/vdb', bootable: false },
    ],
    networks: [
      { id: 'nic-0', name: 'eth0', type: 'Primary', network: 'prod-vpc / frontend-subnet', ip: '10.0.1.12', mac: '52:54:00:ab:cd:ef', bandwidth: '1 Gbps' },
    ],
    ports: [
      { dir: 'Inbound',  protocol: 'TCP', range: '22',        source: '0.0.0.0/0',  desc: 'SSH access' },
      { dir: 'Inbound',  protocol: 'TCP', range: '80',        source: '0.0.0.0/0',  desc: 'HTTP traffic' },
      { dir: 'Inbound',  protocol: 'TCP', range: '443',       source: '0.0.0.0/0',  desc: 'HTTPS traffic' },
      { dir: 'Inbound',  protocol: 'TCP', range: '3000–3010', source: '10.0.0.0/8', desc: 'Internal API ports' },
      { dir: 'Outbound', protocol: 'Any', range: 'All',       source: '0.0.0.0/0',  desc: 'All outbound traffic' },
    ],
    consoleLogs: [
      '[ 0.000000] Linux version 6.5.0-26-generic (Ubuntu 22.04)',
      '[ 0.000000] Command line: BOOT_IMAGE=/vmlinuz-6.5.0-26-generic root=/dev/vda1 ro',
      '[ 0.193842] ACPI: Core revision 20220331',
      '[ 1.204128] virtio_net virtio0 eth0: renamed from eth0',
      '[ 2.341024] cloud-init[923]: Cloud-init v. 23.1 running — init-local',
      '[ 3.112450] systemd[1]: Started OpenSSH Server Daemon.',
      '[ 3.204010] systemd[1]: Starting NGINX HTTP Server...',
      '[ 3.305891] systemd[1]: Started NGINX HTTP Server.',
      '[ 5.001204] sshd[1234]: Server listening on 0.0.0.0 port 22.',
      '[09:01:12] sshd[2103]: Accepted publickey for ubuntu from 10.0.0.100 port 44312',
      '[09:05:44] kernel: TCP: request_sock_TCP: Possible SYN flooding on port 443.',
      '[09:15:00] pm2[345]: [API Service] App name:api-server id:0 restarted (1 restarts)',
      '[09:30:01] systemd[1]: Starting Daily apt upgrade and clean activities...',
      '[10:00:00] cron[4421]: (root) CMD (/usr/local/bin/health-check.sh)',
      '[10:00:01] health-check: disk 42% memory 61% cpu 18% — OK',
      '[10:15:00] nginx[5520]: warn: 128 worker_connections are not enough',
      '[10:30:12] sshd[6721]: Accepted publickey for ubuntu from 10.0.0.100 port 55840',
      '[11:00:00] cron[7102]: (root) CMD (/usr/local/bin/health-check.sh)',
      '[11:00:01] health-check: disk 42% memory 68% cpu 52% — OK',
      '[11:22:44] kernel: [UFW BLOCK] IN=eth0 SRC=198.51.100.42 DST=10.0.1.12 PROTO=TCP DPT=8080',
      '[12:00:00] cron[8340]: (root) CMD (/usr/local/bin/health-check.sh)',
      '[12:00:01] health-check: disk 42% memory 64% cpu 24% — OK',
    ],
  },
};

const ACTIVITY = [
  { id: '1',  type: 'success', action: 'Started',         resource: 'vm-web-prod-01',        rtype: 'VM',      region: 'ap-south-1', user: 'john.doe',  time: '2m ago'   },
  { id: '2',  type: 'info',    action: 'Created',         resource: 'data-vol-03',           rtype: 'Volume',  region: 'ap-south-1', user: 'sarah.k',   time: '8m ago'   },
  { id: '3',  type: 'warning', action: 'CPU > 80%',       resource: 'vm-db-replica-02',      rtype: 'VM',      region: 'ap-south-1', user: 'system',    time: '15m ago'  },
  { id: '4',  type: 'success', action: 'Cluster Ready',   resource: 'k8s-prod',              rtype: 'K8s',     region: 'ap-south-1', user: 'john.doe',  time: '1h ago'   },
  { id: '5',  type: 'info',    action: 'Peering Set',     resource: 'vpc-dev-network-01',    rtype: 'VPC',     region: 'ap-south-1', user: 'admin',     time: '2h ago'   },
  { id: '6',  type: 'error',   action: 'Quota Exceeded',  resource: 'vm-staging-worker-05',  rtype: 'VM',      region: 'ap-south-1', user: 'system',    time: '3h ago'   },
  { id: '7',  type: 'success', action: 'Snapshot Taken',  resource: 'vol-backup-snap-12',    rtype: 'Volume',  region: 'ap-south-1', user: 'sarah.k',   time: '4h ago'   },
  { id: '8',  type: 'info',    action: 'SG Rule Added',   resource: 'sg-allow-http-prod',    rtype: 'Network', region: 'ap-south-1', user: 'john.doe',  time: '5h ago'   },
  { id: '9',  type: 'warning', action: 'Mem > 75%',       resource: 'vm-api-gateway-01',     rtype: 'VM',      region: 'ap-south-1', user: 'system',    time: '6h ago'   },
  { id: '10', type: 'success', action: 'LB Provisioned',  resource: 'lb-frontend-prod',      rtype: 'Network', region: 'ap-south-1', user: 'admin',     time: '7h ago'   },
  { id: '11', type: 'info',    action: 'DNS Record Added', resource: 'api.acmecorp.io',      rtype: 'VPC',     region: 'ap-south-1', user: 'john.doe',  time: '9h ago'   },
];

// ══════════════════════════════════════════════════════════════════════════════
// PAGES
// ══════════════════════════════════════════════════════════════════════════════

// ─── Bento Widgets ───────────────────────────────────────────────────────────
const RECENTLY_VIEWED_SERVICES = [
  { id: 'svc-compute',    name: 'Compute',         desc: '24 active instances',         page: 'vms',              time: '10 min ago',  iconColor: '#3B82F6', iconBg: '#EFF6FF',  icon: 'compute'    },
  { id: 'svc-storage',    name: 'Storage',         desc: '12 volumes, 3 buckets',        page: 'volumes',          time: '1 hour ago',  iconColor: '#F59E0B', iconBg: '#FFFBEB',  icon: 'storage'    },
  { id: 'svc-networking', name: 'Networking',      desc: '4 VPCs, 3 load balancers',    page: 'vpc',              time: '2 hours ago', iconColor: '#10B981', iconBg: '#ECFDF5',  icon: 'networking' },
  { id: 'svc-security',   name: 'Security',        desc: '5 security groups',            page: 'security-groups',  time: '3 hours ago', iconColor: '#8B5CF6', iconBg: '#F5F3FF',  icon: 'security'   },
  { id: 'svc-monitoring', name: 'Monitoring',      desc: '3 active alerts',              page: 'monitoring',       time: 'Yesterday',   iconColor: '#EC4899', iconBg: '#FDF2F8',  icon: 'monitoring' },
  { id: 'svc-database',   name: 'Managed Database',desc: '2 running instances',          page: 'managed-database', time: 'Yesterday',   iconColor: '#06B6D4', iconBg: '#ECFEFF',  icon: 'database'   },
  { id: 'svc-dns',        name: 'DNS Management',  desc: '1 zone, 8 records',            page: 'dns',              time: '2 days ago',  iconColor: '#6366F1', iconBg: '#EEF2FF',  icon: 'dns'        },
];

// Support Centre — sample ticket data
const SAMPLE_TICKETS = [
  { id: 'TKT-4821', category: 'Compute',    subCategory: 'Virtual Machines', resource: 'web-prod-01',    subject: 'VM unreachable after snapshot restore',         status: 'open',    priority: 'critical', createdAt: 'Jun 18, 2026', updatedAt: '12 min ago'  },
  { id: 'TKT-4815', category: 'Networking', subCategory: 'VPC',              resource: 'prod-vpc',       subject: 'High network latency on prod-vpc subnet',        status: 'open',    priority: 'high',     createdAt: 'Jun 29, 2026', updatedAt: '1 hour ago'  },
  { id: 'TKT-4808', category: 'Storage',    subCategory: 'Object Storage',   resource: 'prod-bucket-01', subject: 'Object storage bucket ACL misconfiguration',     status: 'open',    priority: 'medium',   createdAt: 'Jun 27, 2026', updatedAt: '3 hours ago' },
  { id: 'TKT-4790', category: 'Quota',      subCategory: 'Compute',          resource: '—',              subject: 'Quota increase request — vCPU',                  status: 'pending', priority: 'low',      createdAt: 'Jun 25, 2026', updatedAt: 'Yesterday'   },
  { id: 'TKT-4782', category: 'Billing',    subCategory: 'Invoice',          resource: '—',              subject: 'Incorrect invoice amount for May 2026',          status: 'done',    priority: 'medium',   createdAt: 'Jun 20, 2026', updatedAt: 'Jun 24, 2026'},
  { id: 'TKT-4775', category: 'Security',   subCategory: 'Security Groups',  resource: 'default-sg',     subject: 'Security group rule not applying to new instances', status: 'done', priority: 'high',     createdAt: 'Jun 15, 2026', updatedAt: 'Jun 18, 2026'},
  { id: 'TKT-4766', category: 'Compute',    subCategory: 'Kubernetes',       resource: 'prod-k8s-01',    subject: 'Pod crash loop after node restart',              status: 'open',    priority: 'high',     createdAt: 'Jun 12, 2026', updatedAt: 'Jun 13, 2026'},
  { id: 'TKT-4750', category: 'Storage',    subCategory: 'Volumes',          resource: 'vol-db-01',      subject: 'Volume attachment failing with timeout error',   status: 'done',    priority: 'medium',   createdAt: 'Jun 08, 2026', updatedAt: 'Jun 10, 2026'},
];

// Service icon map for recently viewed
function RecentServiceIcon({ type, color }) {
  const p = { width:'13', height:'13', viewBox:'0 0 24 24', fill:'none', stroke: color, strokeWidth:'2', strokeLinecap:'round', strokeLinejoin:'round' };
  if (type === 'compute')    return <svg {...p}><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
  if (type === 'storage')    return <svg {...p}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>;
  if (type === 'networking') return <svg {...p}><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg>;
  if (type === 'security')   return <svg {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
  if (type === 'monitoring') return <svg {...p}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
  if (type === 'database')   return <svg {...p}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4.03 3-9 3S3 13.66 3 12"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>;
  if (type === 'dns')        return <svg {...p}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10"/></svg>;
  return <svg {...p}><circle cx="12" cy="12" r="10"/></svg>;
}

/* ── Semicircular gauge chart ───────────────────────────────────────────── */
function GaugeChart({ pct, color, size = 120 }) {
  const r = 44, cx = size / 2, cy = Math.round(size * 0.64);
  const bgPath   = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const angle    = Math.PI * (1 - Math.min(pct, 100) / 100);
  const ex       = +(cx + r * Math.cos(angle)).toFixed(2);
  const ey       = +(cy - r * Math.sin(angle)).toFixed(2);
  const fillPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${ex} ${ey}`;
  return (
    <svg width={size} height={Math.round(size * 0.64)} viewBox={`0 0 ${size} ${Math.round(size * 0.64)}`}>
      <path d={bgPath}   fill="none" stroke="#E5E7EB" strokeWidth="10" strokeLinecap="round" />
      {pct > 0 && <path d={fillPath} fill="none" stroke={color}    strokeWidth="10" strokeLinecap="round" />}
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="17" fontWeight="800"
        fontFamily="Nunito, system-ui, sans-serif" fill="#1A2B3C">{pct}%</text>
    </svg>
  );
}

// ─── Support Card — reusable across Dashboard, Support Centre, Manager Overview ─
function SupportCard({ onNavigate, compact = false }) {
  const SUPPORT_DATA = {
    open:     14,
    critical:  3,
    sla:      '98.2%',
    avgReply: '2h 14m',
    recent: [
      { id: 'TKT-4821', title: 'VM unreachable after snapshot restore',  status: 'open',     priority: 'critical', updated: '12 min ago' },
      { id: 'TKT-4815', title: 'High network latency on prod-vpc subnet', status: 'open',     priority: 'high',     updated: '1 hour ago' },
      { id: 'TKT-4808', title: 'Object storage bucket ACL misconfiguration', status: 'open',  priority: 'medium',   updated: '3 hours ago' },
      { id: 'TKT-4790', title: 'Quota increase request — vCPU',           status: 'pending',  priority: 'low',      updated: 'Yesterday' },
    ],
  };
  const priorityStyle = {
    critical: { bg: '#FEE2E2', color: '#DC2626' },
    high:     { bg: '#FEF3C7', color: '#D97706' },
    medium:   { bg: '#DBEAFE', color: '#2563EB' },
    low:      { bg: '#F1F5F9', color: '#64748B' },
  };
  return (
    <>
      {/* Header — title + Raise a Ticket CTA + View All */}
      <div className="dash-widget__header">
        <div className="dash-widget__title-group">
          <span className="dash-widget__eyebrow">Help &amp; Support</span>
          <h3 className="dash-widget__title">Support Centre</h3>
        </div>
        <div className="dash-support-header-actions">
          <button className="dash-support-raise-btn" onClick={() => onNavigate?.('support-overview')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Raise a Ticket
          </button>
          <button className="dash-widget__action" onClick={() => onNavigate?.('support-overview')}>View All</button>
        </div>
      </div>

      {/* Stat tiles */}
      <div className="dash-support-stats">
        <div className="dash-support-stat">
          <span className="dash-support-stat__val">{SUPPORT_DATA.open}</span>
          <span className="dash-support-stat__label">Open Tickets</span>
        </div>
        <div className="dash-support-stat dash-support-stat--critical">
          <span className="dash-support-stat__val">{SUPPORT_DATA.critical}</span>
          <span className="dash-support-stat__label">Critical</span>
        </div>
        <div className="dash-support-stat">
          <span className="dash-support-stat__val">{SUPPORT_DATA.sla}</span>
          <span className="dash-support-stat__label">SLA Compliance</span>
        </div>
        <div className="dash-support-stat">
          <span className="dash-support-stat__val">{SUPPORT_DATA.avgReply}</span>
          <span className="dash-support-stat__label">Avg. First Reply</span>
        </div>
      </div>

      {/* Recent tickets list — no flex:1 stretch */}
      <div className="dash-support-tickets">
        {SUPPORT_DATA.recent.map(t => (
          <div key={t.id} className="dash-support-ticket">
            <div className="dash-support-ticket__left">
              <span className="dash-support-ticket__id">{t.id}</span>
              <span className="dash-support-ticket__title">{t.title}</span>
            </div>
            <div className="dash-support-ticket__right">
              <span className="dash-support-ticket__priority"
                style={{ background: priorityStyle[t.priority].bg, color: priorityStyle[t.priority].color }}>
                {t.priority}
              </span>
              <span className="dash-support-ticket__time">{t.updated}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer pinned to bottom via margin-top: auto on the widget */}
      <div className="dash-widget__footer dash-support-footer-pin">
        <button className="dash-widget__footer-link" onClick={() => onNavigate?.('support-overview')}>
          Go to Support Centre →
        </button>
      </div>
    </>
  );
}

function BentoWidgets({ onNavigate, QUICK_ACTIONS, USAGE_ITEMS, SERVICES_CATALOG }) {

  const RTYPE_STYLE = {
    VM:      { bg: '#EFF6FF', color: '#3B82F6' },
    Volume:  { bg: '#FFFBEB', color: '#F59E0B' },
    K8s:     { bg: '#F5F3FF', color: '#8B5CF6' },
    VPC:     { bg: '#ECFDF5', color: '#10B981' },
    Network: { bg: '#FDF2F8', color: '#EC4899' },
  };

  return (
    <div className="dash-bento-grid">

      {/* ── Row 1: Quick Create (3fr) + Recently Viewed (1fr) ─────────── */}

      {/* Quick Create — 3/4 width, cards like service tiles */}
      <div className="dash-widget dash-widget--col3">
        <div className="dash-widget__header">
          <div className="dash-widget__title-group">
            <span className="dash-widget__eyebrow">Shortcuts</span>
            <h3 className="dash-widget__title">Quick Create</h3>
          </div>
        </div>
        <div className="dash-widget__body">
          <div className="dash-qc-cards-grid">
            {QUICK_ACTIONS.map(a => (
              <div key={a.label} className="dash-qc-card" onClick={() => onNavigate(a.page)}>
                <div className="dash-qc-card__top">
                  <span className="dash-qc-card__icon" style={{ background: a.iconBg, color: a.iconColor }}>{a.icon}</span>
                  <span className="dash-qc-card__status">AVAILABLE</span>
                </div>
                <div className="dash-qc-card__name">{a.label}</div>
                <div className="dash-qc-card__desc">Spin up a new {a.label.toLowerCase()} resource in seconds.</div>
                <div className="dash-qc-card__footer">
                  <span className="dash-qc-card__cat" style={{ background: a.iconBg, color: a.iconColor }}>{a.cat.toUpperCase()}</span>
                  <span className="dash-qc-card__open">Open →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Viewed Services — 1/4 width */}
      <div className="dash-widget dash-widget--col1">
        <div className="dash-widget__header">
          <div className="dash-widget__title-group">
            <span className="dash-widget__eyebrow">History</span>
            <h3 className="dash-widget__title">Recently Viewed</h3>
          </div>
        </div>
        <div className="dash-widget__body dash-widget__body--flush" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div className="dash-recent-catalog-list dash-recent-catalog-list--fill">
            {RECENTLY_VIEWED_SERVICES.slice(0, 4).map(item => (
              <div key={item.id} className="dash-recent-svc-item dash-recent-svc-item--fill" onClick={() => onNavigate(item.page)}>
                <div className="dash-recent-svc-icon" style={{ background: item.iconBg }}>
                  <RecentServiceIcon type={item.icon} color={item.iconColor} />
                </div>
                <div className="dash-recent-svc-body">
                  <span className="dash-recent-svc-name">{item.name}</span>
                  <span className="dash-recent-svc-desc">{item.desc}</span>
                </div>
                <span className="dash-recent-svc-time">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="dash-widget__footer">
          <button className="dash-widget__footer-link" onClick={() => onNavigate('dashboard')}>View All Services</button>
        </div>
      </div>

      {/* ── Row 2: Audit Log (1fr) + Quota (3fr) ──────────────────────── */}

      {/* Audit Logs — 1/4 width, compact card list */}
      <div className="dash-widget dash-widget--col1">
        <div className="dash-widget__header">
          <div className="dash-widget__title-group">
            <span className="dash-widget__eyebrow">Audit Log</span>
            <h3 className="dash-widget__title">Recent Activity</h3>
          </div>
          <button className="dash-widget__action" onClick={() => onNavigate('monitoring')}>View All</button>
        </div>
        <div className="dash-widget__body dash-widget__body--flush">
          <div className="dash-audit-compact-list">
            {ACTIVITY.slice(0, 6).map(item => {
              const iconStyle = {
                success: { bg: '#D1FAE5', color: '#059669' },
                info:    { bg: '#DBEAFE', color: '#3B82F6' },
                warning: { bg: '#FEF3C7', color: '#D97706' },
                error:   { bg: '#FEE2E2', color: '#DC2626' },
              }[item.type] || { bg: '#F1F5F9', color: '#64748B' };
              const rtypeStyle = RTYPE_STYLE[item.rtype] || { bg: '#F1F5F9', color: '#64748B' };
              return (
                <div key={item.id} className="dash-audit-item">
                  <div className="dash-audit-item__icon" style={{ background: iconStyle.bg, color: iconStyle.color }}>
                    {item.type === 'success' && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                    {item.type === 'info'    && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
                    {item.type === 'warning' && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
                    {item.type === 'error'   && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>}
                  </div>
                  <div className="dash-audit-item__body">
                    <div className="dash-audit-item__row1">
                      <span className="dash-audit-item__action">{item.action}</span>
                      <span className="dash-audit-item__time">{item.time}</span>
                    </div>
                    <div className="dash-audit-item__row2">
                      <span className="dash-audit-item__resource">{item.resource}</span>
                      <span className="dash-audit-item__badge" style={{ background: rtypeStyle.bg, color: rtypeStyle.color }}>{item.rtype}</span>
                    </div>
                    <div className="dash-audit-item__meta">
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10"/></svg>
                      {item.region}
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft: 5 }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      {item.user}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Support — 3/4 width */}
      <div className="dash-widget dash-widget--col3">
        <SupportCard onNavigate={onNavigate} />
      </div>

    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
function DashboardPage({ onNavigate }) {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const [svcFilter, setSvcFilter] = useState('All');

  // Defined inside component so icon refs are resolved after module init
  const QUICK_ACTIONS = [
    { label: 'Launch VM',          cat: 'Compute',    icon: <DashVmIcon />,      iconBg: '#EFF6FF', iconColor: '#3B82F6', page: 'create-vm' },
    { label: 'Deploy K8s Cluster', cat: 'Compute',    icon: <DashK8sIcon />,     iconBg: '#F5F3FF', iconColor: '#8B5CF6', page: 'k8s' },
    { label: 'Create Volume',      cat: 'Storage',    icon: <DashVolumeIcon />,  iconBg: '#FFFBEB', iconColor: '#F59E0B', page: 'create-volume' },
    { label: 'Object Bucket',      cat: 'Storage',    icon: <DashObjIcon />,     iconBg: '#FFFBEB', iconColor: '#F59E0B', page: 'create-bucket' },
    { label: 'Create VPC',         cat: 'Networking', icon: <DashVpcIcon />,     iconBg: '#ECFDF5', iconColor: '#10B981', page: 'create-vpc' },
    { label: 'Security Group',     cat: 'Networking', icon: <DashSgIcon />,      iconBg: '#ECFDF5', iconColor: '#10B981', page: 'security-groups' },
    { label: 'PostgreSQL',         cat: 'Database',   icon: <DashDbIcon />,      iconBg: '#ECFEFF', iconColor: '#06B6D4', page: 'managed-database' },
    { label: 'MySQL',              cat: 'Database',   icon: <DashDbIcon />,      iconBg: '#E0F2FE', iconColor: '#0284C7', page: 'managed-database' },
    { label: 'MongoDB',            cat: 'Database',   icon: <DashDbIcon />,      iconBg: '#F0FDF4', iconColor: '#16A34A', page: 'managed-database' },
    { label: 'DNS Zone',           cat: 'DNS',        icon: <DashDnsIcon />,     iconBg: '#F5F3FF', iconColor: '#8B5CF6', page: 'dns' },
  ];

  const SERVICES_CATALOG = [
    { name: 'Virtual Machine',  desc: 'On-demand compute instances with flexible sizing.',   category: 'Compute',    categoryColor: '#3B82F6', categoryBg: '#EFF6FF', icon: <DashVmIcon />,      iconBg: '#EFF6FF', iconColor: '#3B82F6', page: 'vms',           status: 'Available' },
    { name: 'Kubernetes',       desc: 'Managed container orchestration and workloads.',      category: 'Compute',    categoryColor: '#3B82F6', categoryBg: '#EFF6FF', icon: <DashK8sIcon />,     iconBg: '#F5F3FF', iconColor: '#8B5CF6', page: 'k8s',           status: 'Beta'      },
    { name: 'Volumes',          desc: 'Persistent block storage attached to instances.',     category: 'Storage',    categoryColor: '#F59E0B', categoryBg: '#FFFBEB', icon: <DashVolumeIcon />,  iconBg: '#FFFBEB', iconColor: '#F59E0B', page: 'volumes',       status: 'Available' },
    { name: 'Object Storage',   desc: 'Scalable S3-compatible object storage.',             category: 'Storage',    categoryColor: '#F59E0B', categoryBg: '#FFFBEB', icon: <DashObjIcon />,     iconBg: '#FFFBEB', iconColor: '#F59E0B', page: 'object-storage',status: 'Available' },
    { name: 'File Storage',     desc: 'Shared NFS-compatible distributed file system.',     category: 'Storage',    categoryColor: '#F59E0B', categoryBg: '#FFFBEB', icon: <DashFileIcon />,    iconBg: '#FFFBEB', iconColor: '#F59E0B', page: 'file-storage',  status: 'Beta'      },
    { name: 'VPC',              desc: 'Isolated virtual networks with custom subnets.',     category: 'Networking', categoryColor: '#10B981', categoryBg: '#ECFDF5', icon: <DashVpcIcon />,     iconBg: '#ECFDF5', iconColor: '#10B981', page: 'vpc',           status: 'Available' },
    { name: 'Security Groups',  desc: 'Stateful firewall rules for resource protection.',   category: 'Networking', categoryColor: '#10B981', categoryBg: '#ECFDF5', icon: <DashSgIcon />,      iconBg: '#F5F3FF', iconColor: '#8B5CF6', page: 'security-groups',status: 'Available'},
    { name: 'Load Balancer',    desc: 'Distribute ingress traffic across healthy targets.', category: 'Networking', categoryColor: '#10B981', categoryBg: '#ECFDF5', icon: <DashLbIcon />,      iconBg: '#FDF2F8', iconColor: '#EC4899', page: 'load-balancers',status: 'Beta'      },
    { name: 'PostgreSQL',       desc: 'Managed PostgreSQL with automated backups and HA.',  category: 'Database',   categoryColor: '#06B6D4', categoryBg: '#ECFEFF', icon: <DashDbIcon />,      iconBg: '#ECFEFF', iconColor: '#06B6D4', page: 'managed-database', status: 'Available' },
    { name: 'MySQL',            desc: 'Fully managed MySQL with read replicas and failover.',category: 'Database',   categoryColor: '#0284C7', categoryBg: '#E0F2FE', icon: <DashDbIcon />,      iconBg: '#E0F2FE', iconColor: '#0284C7', page: 'managed-database', status: 'Available' },
    { name: 'MongoDB',          desc: 'Scalable managed MongoDB with sharding support.',    category: 'Database',   categoryColor: '#16A34A', categoryBg: '#F0FDF4', icon: <DashDbIcon />,      iconBg: '#F0FDF4', iconColor: '#16A34A', page: 'managed-database', status: 'Beta'      },
    { name: 'DNS Zones',        desc: 'Authoritative DNS with global propagation.',         category: 'DNS',        categoryColor: '#8B5CF6', categoryBg: '#F5F3FF', icon: <DashDnsIcon />,     iconBg: '#F5F3FF', iconColor: '#8B5CF6', page: 'dns',           status: 'Beta'      },
    { name: 'Monitoring',       desc: 'Real-time metrics, alerts, and unified dashboards.', category: 'Monitoring', categoryColor: '#EC4899', categoryBg: '#FDF2F8', icon: <DashMonitorIcon />, iconBg: '#FDF2F8', iconColor: '#EC4899', page: 'monitoring',    status: 'Available' },
    { name: 'Backup & Recovery',desc: 'Automated snapshot policies and point-in-time restore.',category:'Storage', categoryColor: '#F59E0B', categoryBg: '#FFFBEB', icon: <DashBackupIcon />,  iconBg: '#FFFBEB', iconColor: '#F59E0B', page: 'volume-snapshots',status: 'Preview' },
  ];

  const SVC_CATS = ['All', 'Compute', 'Storage', 'Networking', 'Database', 'DNS', 'Monitoring'];
  const filteredSvcs = svcFilter === 'All' ? SERVICES_CATALOG : SERVICES_CATALOG.filter(s => s.category === svcFilter);

  const USAGE_ITEMS = [
    { label: 'vCPU',          icon: <DashVmIcon />,      accentColor: '#009B88', used: 64,   quota: 80,  unit: 'cores', pct: 80 },
    { label: 'Memory (RAM)',  icon: <DashMonitorIcon />, accentColor: '#3B82F6', used: 240,  quota: 400, unit: 'GB',    pct: 60 },
    { label: 'Block Storage', icon: <DashVolumeIcon />,  accentColor: '#F59E0B', used: 12.4, quota: 30,  unit: 'TB',    pct: 41 },
    { label: 'Network Out',   icon: <DashLbIcon />,      accentColor: '#8B5CF6', used: 7.8,  quota: 10,  unit: 'Gbps',  pct: 78 },
  ];

  const QUICK_LINKS = [
    { label: 'All Instances', count: 24,  countColor: '#3B82F6', desc: '18 running · 3 stopped', icon: <DashVmIcon />,       iconBg: '#EFF6FF', iconColor: '#3B82F6', page: 'vms' },
    { label: 'Monitoring',    count: 3,   countColor: '#EC4899', desc: 'Active alerts',           icon: <DashMonitorIcon />,  iconBg: '#FDF2F8', iconColor: '#EC4899', page: 'monitoring' },
    { label: 'Projects',      count: 5,   countColor: '#10B981', desc: 'Prod · Dev · Stage',      icon: <DashProjectIcon />,  iconBg: '#ECFDF5', iconColor: '#10B981', page: 'projects' },
    { label: 'Metering',      count: null,countColor: '#06B6D4', desc: 'View cost & usage',       icon: <DashMeteringIcon />, iconBg: '#ECFEFF', iconColor: '#06B6D4', page: 'metering' },
    { label: 'Quota',         count: null,countColor: '#F59E0B', desc: 'vCPU at 80% capacity',   icon: <DashQuotaIcon />,    iconBg: '#FFFBEB', iconColor: '#F59E0B', page: 'quota' },
    { label: 'Users',         count: 12,  countColor: '#F97316', desc: '3 pending invites',       icon: <DashUsersIcon />,    iconBg: '#FFF7ED', iconColor: '#F97316', page: 'users' },
  ];

  const STATS = [
    {
      val: 24, label: 'Total Instances', sub: '↑ +2 this week',
      accent: '#009B88', pillBg: '#ECFDF9', pillColor: '#059669',
      iconBg: '#ECFDF9', iconColor: '#059669', icon: <DashVmIcon />,
      details: [{ val: 18, lbl: 'Running' }, { val: 3, lbl: 'Stopped' }, { val: 3, lbl: 'Pending' }],
    },
    {
      val: 18, label: 'Running Instances', sub: '75% of fleet',
      accent: '#3B82F6', pillBg: '#EFF6FF', pillColor: '#2563EB',
      iconBg: '#EFF6FF', iconColor: '#3B82F6', icon: <DashMonitorIcon />,
      details: [{ val: '62%', lbl: 'CPU avg' }, { val: '71%', lbl: 'Mem avg' }, { val: '2', lbl: 'Unhealthy' }],
    },
    {
      val: 3, label: 'Active Alerts', sub: '⚠ 1 critical',
      accent: '#F59E0B', pillBg: '#FFFBEB', pillColor: '#D97706',
      iconBg: '#FFFBEB', iconColor: '#D97706', icon: <DashSgIcon />,
      details: [{ val: 1, lbl: 'Critical' }, { val: 2, lbl: 'Warning' }, { val: 0, lbl: 'Resolved' }],
    },
    {
      val: 5, label: 'Active Projects', sub: 'Prod · Dev · Stage',
      accent: '#8B5CF6', pillBg: '#F5F3FF', pillColor: '#7C3AED',
      iconBg: '#F5F3FF', iconColor: '#8B5CF6', icon: <DashProjectIcon />,
      details: [{ val: 12, lbl: 'Members' }, { val: 3, lbl: 'Regions' }, { val: 8, lbl: 'Services' }],
    },
  ];

  return (
    <div>
      {/* ── Hero: Greeting + Stats ─────────────────────────────── */}
      <div className="dash-hero">
        <div className="dash-greeting">
          <div className="dash-greeting__left">
            <p className="dash-greeting__name">{greeting}, John Doe</p>
            <div className="dash-greeting__context">
              <span className="dash-greeting__ctx-item">
                <span className="dash-greeting__ctx-dot" />
                Acme Corp · Production
              </span>
              <span className="dash-greeting__ctx-item">ap-south-1</span>
              <span className="dash-greeting__ctx-item">Last login: Today 09:14</span>
            </div>
          </div>
          <div className="dash-greeting__right">
            <div className="dash-greeting__date">{dateStr}</div>
          </div>
        </div>

        {/* ── Stat Row ─────────────────────────────────────────── */}
        <div className="dash-stat-row">
          {STATS.map(s => (
            <div key={s.label} className="dash-stat-card" style={{ borderTopColor: s.accent }}>
              <div className="dash-stat-card__main">
                <div className="dash-stat-card__icon-block" style={{ background: s.iconBg, color: s.iconColor }}>
                  {s.icon}
                </div>
                <div className="dash-stat-card__text">
                  <div className="dash-stat-card__val">{s.val}</div>
                  <div className="dash-stat-card__label">{s.label}</div>
                  <div className="dash-stat-card__pill" style={{ background: s.pillBg, color: s.pillColor }}>{s.sub}</div>
                </div>
              </div>
              <div className="dash-stat-card__footer">
                {s.details.map(d => (
                  <div key={d.lbl} className="dash-stat-card__detail">
                    <div className="dash-stat-card__detail-val">{d.val}</div>
                    <div className="dash-stat-card__detail-lbl">{d.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bento Widgets ──────────────────────────────────────── */}
      <BentoWidgets onNavigate={onNavigate} QUICK_ACTIONS={QUICK_ACTIONS} USAGE_ITEMS={USAGE_ITEMS} SERVICES_CATALOG={SERVICES_CATALOG} />

      {/* ── Available Services — full width ────────────────────── */}
      <div className="services-section">
        <div className="services-section-header">
          <div>
            <p className="section-eyebrow">Catalog</p>
            <h3 className="services-section-title">Available Services</h3>
          </div>
          <div className="services-filter">
            {SVC_CATS.map(cat => (
              <button
                key={cat}
                className={`services-filter__tab${svcFilter === cat ? ' services-filter__tab--active' : ''}`}
                onClick={() => setSvcFilter(cat)}
              >{cat}</button>
            ))}
          </div>
        </div>
        <div className="services-grid">
          {filteredSvcs.map(svc => (
            <div key={svc.name} className="service-tile" onClick={() => onNavigate(svc.page)}>
              <div className="service-tile__icon-row">
                <span className="service-tile__icon" style={{ background: svc.iconBg, color: svc.iconColor }}>{svc.icon}</span>
                <span className={`service-tile__status service-tile__status--${svc.status.toLowerCase()}`}>{svc.status}</span>
              </div>
              <div className="service-tile__name">{svc.name}</div>
              <div className="service-tile__desc">{svc.desc}</div>
              <div className="service-tile__footer">
                <span className="service-tile__badge" style={{ background: svc.categoryBg, color: svc.categoryColor }}>{svc.category}</span>
                <button className="service-tile__launch" onClick={e => { e.stopPropagation(); onNavigate(svc.page); }}>Open →</button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

// ─── Virtual Machines ────────────────────────────────────────────────────────
function VirtualMachinesPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_VMS.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.ip.includes(search) || v.vpc.toLowerCase().includes(search.toLowerCase())
  );

  const OS_BADGE_COLORS = {
    'Ubuntu':  { bg: '#FFF0EB', color: '#C4320A' },
    'CentOS':  { bg: '#FEF3C7', color: '#92400E' },
    'Debian':  { bg: '#FDF2F8', color: '#9D174D' },
    'Windows': { bg: '#EFF6FF', color: '#1D4ED8' },
    'RHEL':    { bg: '#FEF2F2', color: '#991B1B' },
  };
  const getOsBadge = (os) => {
    const key = Object.keys(OS_BADGE_COLORS).find(k => os.includes(k)) || 'Ubuntu';
    return OS_BADGE_COLORS[key] || { bg: '#F1F5F9', color: '#475569' };
  };

  const columns = [
    {
      key: 'name', label: 'Instance',
      render: v => (
        <div className="vm-cell-instance">
          <div className="vm-cell-instance__dot" data-status={v.status} />
          <div>
            <div className="cell-name-primary">{v.name}</div>
            <div className="cell-name-id">{v.id}</div>
          </div>
        </div>
      ),
    },
    { key: 'status', label: 'Status', width: '110px', render: v => <StatusBadge status={v.status} /> },
    {
      key: 'flavor', label: 'Flavor / Resources',
      render: v => (
        <div>
          <span className="cell-mono" style={{ fontSize: '12px', fontWeight: 600 }}>{v.flavor}</span>
          <div style={{ display: 'flex', gap: 8, marginTop: 3 }}>
            <span className="vm-spec-chip">{v.vcpu} vCPU</span>
            <span className="vm-spec-chip">{v.ram}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'os', label: 'OS',
      render: v => {
        const badge = getOsBadge(v.os);
        return <span className="vm-os-badge" style={{ background: badge.bg, color: badge.color }}>{v.os}</span>;
      },
    },
    {
      key: 'network', label: 'Network',
      render: v => (
        <div>
          <div style={{ fontWeight: 500, fontSize: '12.5px' }}>{v.vpc}</div>
          <div className="cell-mono" style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{v.ip}</div>
        </div>
      ),
    },
    {
      key: 'zone', label: 'Zone',
      render: v => <span className="cell-mono" style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)' }}>{v.zone}</span>,
    },
    {
      key: 'created', label: 'Created', width: '110px',
      render: v => <span className="cell-muted" style={{ fontSize: '12px' }}>{v.created}</span>,
    },
    {
      key: 'actions', label: '', width: '50px',
      render: v => (
        <ActionMenu actions={[
          { label: 'Shutoff',     icon: <StopIcon />,    danger: true, confirm: `Shut off "${v.name}"? The VM will be powered down immediately.` },
          { label: 'Pause',       icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> },
          { label: 'Reboot',      icon: <RefreshIcon />, confirm: `Reboot "${v.name}"? The VM will restart gracefully.` },
          { label: 'Hard Reboot', icon: <RefreshIcon />, danger: true, confirm: `Hard reboot "${v.name}"? This forcefully restarts the VM and may cause data loss.` },
          { label: 'Suspend',     icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0"/><path d="M9 8v8M15 8v8"/></svg>, confirm: `Suspend "${v.name}"?` },
          { label: 'Lock',        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> },
          { label: 'separator' },
          { label: 'Resize',        icon: <ResizeIcon /> },
          { label: 'Manage Labels', icon: <TagIcon /> },
          { label: 'separator' },
          { label: 'Take Snapshot',        icon: <CopyIcon />, confirm: `Take a snapshot of "${v.name}"?` },
          { label: 'Attach Volume',        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg> },
          { label: 'Attach Network',       icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg> },
          { label: 'Attach Security Group', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
          { label: 'separator' },
          { label: 'Console',      icon: <LinkIcon /> },
          { label: 'Console Logs', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg> },
          { label: 'separator' },
          { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `Delete "${v.name}"? This will permanently destroy the VM and all locally attached ephemeral storage. This action cannot be undone.` },
        ]} />
      ),
    },
  ];

  return (
    <div>
      <Breadcrumb onNavigate={(path) => onNavigate(path === '/' ? 'dashboard' : path)} items={[{ label: 'Compute' }, { label: 'Virtual Machines' }]} />
      <PageHeader
        icon={<ServerSvg />}
        title="Virtual Machines"
        subtitle="Deploy and manage isolated computing instances"
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-vm')}>
              Create Virtual Machine
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total VMs',   val: SAMPLE_VMS.length,                                   accent: '#6366F1', bg: '#EEF2FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
          { label: 'Running',     val: SAMPLE_VMS.filter(v => v.status === 'running').length, accent: '#10B981', bg: '#ECFDF5', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg> },
          { label: 'Warnings',    val: SAMPLE_VMS.filter(v => v.status === 'warning').length, accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
          { label: 'Stopped',     val: SAMPLE_VMS.filter(v => v.status === 'stopped').length, accent: '#64748B', bg: '#F1F5F9', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <div className="vm-metric-card__val" style={{ color: m.accent }}>{m.val}</div>
              <div className="vm-metric-card__label">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input"
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, IP or VPC…" />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_VMS.length} instances</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={v => onNavigate('vm-detail', v.id)} />
    </div>
  );
}

// ─── Create VM Wizard ────────────────────────────────────────────────────────
function CreateVMPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    // Step 1
    vpc: '', az: '', subnet: '',
    // Step 2
    name: '', flavorType: '', flavor: '', vcpus: 0, ram: 0, qty: 1, desc: '',
    // Step 3
    sourceType: 'public', os: '', version: '', snapshot: '',
    // Step 3 – Storage
    volType: 'ssd-nvme-premium', rootVol: 50, addVolEnabled: false, addVolumes: [],
    // Step 4 – Security Group
    secGroup: '',
    // Step 5 – Machine Credentials
    credType: 'keypair', key: '', credUsername: '', credPassword: '', credConfirm: '',
    // Step 6 (optional)
    initEnabled: false, initScript: '',
    // Step 7 (optional)
    labelsEnabled: false, labels: [],
  });
  const [labelInput, setLabelInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [toast, setToast] = useState(null);
  const [newVol, setNewVol] = useState({ volType: 'ssd-nvme-premium', size: 50, mountPath: '', fsType: 'ext4' });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const setNV = (k, v) => setNewVol(nv => ({ ...nv, [k]: v }));
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const FLAVOR_TYPES = [
    { id: 'micro',   label: 'Micro / Dev',        desc: 'Lightweight instances for development and testing' },
    { id: 'general', label: 'General Purpose',     desc: 'Balanced CPU and memory for most workloads' },
    { id: 'compute', label: 'Compute Optimized',   desc: 'High vCPU-to-memory ratio for compute-heavy tasks' },
    { id: 'memory',  label: 'Memory Optimized',    desc: 'High memory for databases and in-memory caches' },
  ];

  const FLAVORS = [
    { id: 'c1.micro',    type: 'micro',   vcpu: 1,  ram: 1,   desc: 'Dev / Testing'     },
    { id: 'c2.small',    type: 'general', vcpu: 2,  ram: 4,   desc: 'Light workloads'   },
    { id: 'c4.medium',   type: 'general', vcpu: 4,  ram: 8,   desc: 'General purpose'   },
    { id: 'c4.large',    type: 'general', vcpu: 4,  ram: 16,  desc: 'Production ready'  },
    { id: 'c8.xlarge',   type: 'memory',  vcpu: 8,  ram: 32,  desc: 'High memory'       },
    { id: 'c16.2xlarge', type: 'compute', vcpu: 16, ram: 64,  desc: 'Compute intensive' },
    { id: 'c32.4xlarge', type: 'compute', vcpu: 32, ram: 64,  desc: 'CPU-intensive jobs' },
    { id: 'm4.large',    type: 'memory',  vcpu: 4,  ram: 32,  desc: 'Memory-heavy apps' },
  ];

  const OS_LIST = [
    {
      id: 'ubuntu', name: 'Ubuntu',
      icon: (
        <svg width="34" height="34" viewBox="0 0 34 34">
          <circle cx="17" cy="17" r="17" fill="#E95420"/>
          <circle cx="17" cy="17" r="6.5" fill="none" stroke="white" strokeWidth="2.5"/>
          <circle cx="17" cy="7" r="3" fill="white"/>
          <circle cx="8" cy="23" r="3" fill="white"/>
          <circle cx="26" cy="23" r="3" fill="white"/>
        </svg>
      ),
      versions: ['22.04 LTS', '20.04 LTS', '18.04 LTS'],
    },
    {
      id: 'windows', name: 'Windows',
      icon: (
        <svg width="34" height="34" viewBox="0 0 34 34">
          <path d="M3 8.5L15.5 6.5V16.5H3Z" fill="#0078D4"/>
          <path d="M17.5 5.8L31 3.5V16.5H17.5Z" fill="#0078D4"/>
          <path d="M3 18H15.5V28.5L3 26.5Z" fill="#0078D4"/>
          <path d="M17.5 18H31V30.5L17.5 28.5Z" fill="#0078D4"/>
        </svg>
      ),
      versions: ['Server 2022', 'Server 2019'],
    },
    {
      id: 'rhel', name: 'RHEL',
      icon: (
        <svg width="34" height="34" viewBox="0 0 34 34">
          <circle cx="17" cy="17" r="17" fill="#EE0000"/>
          <ellipse cx="17" cy="23" rx="11.5" ry="3" fill="#CC0000"/>
          <path d="M10.5 23L12 16.5Q17 13 22 16.5L23.5 23" fill="#FF3333"/>
          <path d="M13.5 16.5Q17 14 20.5 16.5" fill="none" stroke="#CC0000" strokeWidth="1"/>
        </svg>
      ),
      versions: ['9.2', '8.8', '7.9'],
    },
    {
      id: 'debian', name: 'Debian',
      icon: (
        <svg width="34" height="34" viewBox="0 0 34 34">
          <circle cx="17" cy="17" r="17" fill="#D70A53"/>
          <circle cx="16" cy="17" r="6.5" fill="none" stroke="white" strokeWidth="2.5"/>
          <path d="M22.5 10.5V17" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M22.5 17Q24.5 21.5 21.5 24.5" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </svg>
      ),
      versions: ['12 Bookworm', '11 Bullseye'],
    },
  ];

  const SNAPSHOTS = ['snap-prod-web-01 (2h ago)', 'snap-db-backup-03 (1d ago)', 'snap-api-stage-02 (3d ago)'];

  const STEP_DEFS = [
    { title: 'Network Details',          sub: 'VPC, availability zone & subnet',              optional: false },
    { title: 'Specifications & Machine', sub: 'Instance type, name & count',                  optional: false },
    { title: 'Image',                    sub: 'Operating system or snapshot',                  optional: false },
    { title: 'Storage',                  sub: 'Root volume & additional block storage',        optional: false },
    { title: 'Security Group',           sub: 'Firewall rules for this instance',              optional: false },
    { title: 'Machine Credentials',      sub: 'Key pair or username & password',              optional: false },
    { title: 'Initialisation Script',    sub: 'Cloud-init first-boot script',                  optional: true  },
    { title: 'Add Labels',               sub: 'Metadata tags for organisation',                optional: true  },
  ];

  const selFlavor = FLAVORS.find(f => f.id === form.flavor);
  const selOS     = OS_LIST.find(o => o.id === form.os);

  const addLabel = () => {
    const val = labelInput.trim().replace(/,+$/, '');
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };

  const isFormComplete = !!(
    form.vpc && form.az && form.subnet &&
    form.name && form.flavorType && form.flavor &&
    (form.sourceType === 'snapshot' ? form.snapshot : (form.os && form.version)) &&
    form.secGroup &&
    (form.credType === 'keypair' ? form.key : (form.credUsername && form.credPassword && form.credConfirm))
  );

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: 'Virtual Machine created successfully! Provisioning in progress.' });
      setTimeout(() => setToast(null), 5000);
    }, 2200);
  };

  const SUMMARY = [
    { label: 'VPC',               value: form.vpc      || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
    { label: 'Availability Zone', value: form.az       || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
    { label: 'Subnet',            value: form.subnet   || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg> },
    { label: 'Name',              value: form.name     || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/></svg> },
    { label: 'Flavor',            value: form.flavor   || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg> },
    { label: 'vCPU / RAM',        value: selFlavor ? `${selFlavor.vcpu} vCPU · ${selFlavor.ram} GiB` : '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg> },
    { label: 'Image',             value: form.sourceType === 'snapshot' ? (form.snapshot || '—') : (selOS && form.version ? `${selOS.name} ${form.version}` : '—'), icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> },
    { label: 'Root Volume',       value: `${form.rootVol} GiB${form.addVolumes.length ? ` + ${form.addVolumes.length} vol` : ''}`, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg> },
    { label: 'Security Group',    value: form.secGroup || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
    { label: 'Credentials',       value: form.credType === 'keypair' ? (form.key || '—') : (form.credUsername ? `${form.credUsername} (password)` : '—'), icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg> },
    { label: 'Labels',            value: form.labelsEnabled && form.labels.length ? form.labels.slice(0,3).join(', ') + (form.labels.length > 3 ? ` +${form.labels.length - 3}` : '') : '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg> },
  ];

  const renderStepContent = (i) => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">VPC <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.vpc} onChange={e => setF('vpc', e.target.value)}>
                <option value="">Select VPC</option>
                {['vpc-prod-main', 'vpc-dev-network', 'vpc-staging'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Availability Zone <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.az} onChange={e => setF('az', e.target.value)}>
                <option value="">Select zone</option>
                {['ap-south-1a', 'ap-south-1b', 'ap-south-1c'].map(z => <option key={z}>{z}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Subnet <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.subnet} onChange={e => setF('subnet', e.target.value)}>
                <option value="">Select subnet</option>
                {['subnet-pub-01 (10.0.1.0/24)', 'subnet-priv-01 (10.0.2.0/24)', 'subnet-priv-02 (10.0.3.0/24)'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">VM Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. vm-web-prod-01" value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Number of VMs</label>
              <div className="vm-counter">
                <button className="vm-counter__btn" onClick={() => setF('qty', Math.max(1, form.qty - 1))}>−</button>
                <span className="vm-counter__val">{form.qty}</span>
                <button className="vm-counter__btn" onClick={() => setF('qty', Math.min(20, form.qty + 1))}>+</button>
              </div>
            </div>
          </div>
          <div className="vm-field" style={{ marginTop: 16 }}>
            <label className="vm-label">Instance Type <span className="vm-req">*</span></label>
            <div className="vm-form-grid" style={{ marginTop: 8 }}>
              <div className="vm-field" style={{ marginBottom: 0 }}>
                <label className="vm-label vm-label--sm">Type</label>
                <select className="vm-select" value={form.flavorType}
                  onChange={e => { setF('flavorType', e.target.value); setF('flavor', ''); setF('vcpus', 0); setF('ram', 0); }}>
                  <option value="">Select type</option>
                  {FLAVOR_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
                {form.flavorType && (
                  <span className="vm-field-hint">{FLAVOR_TYPES.find(t => t.id === form.flavorType)?.desc}</span>
                )}
              </div>
              <div className="vm-field" style={{ marginBottom: 0 }}>
                <label className="vm-label vm-label--sm">Flavor</label>
                <select className="vm-select" value={form.flavor} disabled={!form.flavorType}
                  onChange={e => {
                    const f = FLAVORS.find(x => x.id === e.target.value);
                    setF('flavor', e.target.value);
                    if (f) { setF('vcpus', f.vcpu); setF('ram', f.ram); }
                  }}>
                  <option value="">Select flavor</option>
                  {FLAVORS.filter(f => f.type === form.flavorType).map(f => (
                    <option key={f.id} value={f.id}>{f.id} — {f.vcpu} vCPU · {f.ram} GiB RAM</option>
                  ))}
                </select>
                {selFlavor && (
                  <span className="vm-field-hint">{selFlavor.desc}</span>
                )}
              </div>
            </div>
          </div>
          {selFlavor && (
            <div className="vm-flavor-summary">
              <div className="vm-flavor-summary__item">
                <span className="vm-flavor-summary__lbl">VCPUS</span>
                <span className="vm-flavor-summary__val">{selFlavor.vcpu}</span>
              </div>
              <div className="vm-flavor-summary__sep" />
              <div className="vm-flavor-summary__item">
                <span className="vm-flavor-summary__lbl">RAM</span>
                <span className="vm-flavor-summary__val">{selFlavor.ram} GiB</span>
              </div>
              <div className="vm-flavor-summary__sep" />
              <div className="vm-flavor-summary__item">
                <span className="vm-flavor-summary__lbl">USE CASE</span>
                <span className="vm-flavor-summary__val">{selFlavor.desc}</span>
              </div>
            </div>
          )}
          <div className="vm-field" style={{ marginTop: 14 }}>
            <label className="vm-label">Description <span className="vm-opt">(optional)</span></label>
            <textarea className="vm-textarea" rows={2} placeholder="Brief purpose of this VM..." value={form.desc} onChange={e => setF('desc', e.target.value)} />
          </div>
        </div>
      );
      case 2: return (
        <div className="vm-step-body">
          <div className="vm-radio-group">
            {[
              { id: 'public',   label: 'Public Image',    desc: 'Choose from official OS images' },
              { id: 'snapshot', label: 'Snapshot Image',  desc: 'Restore from an existing snapshot' },
            ].map(t => (
              <label key={t.id} className={`vm-radio-card${form.sourceType === t.id ? ' vm-radio-card--active' : ''}`}>
                <input type="radio" name="sourceType" value={t.id}
                  checked={form.sourceType === t.id}
                  onChange={() => { setF('sourceType', t.id); setF('os', ''); setF('version', ''); setF('snapshot', ''); }}
                  className="vm-radio-card__input" />
                <span className="vm-radio-card__radio" />
                <div>
                  <span className="vm-radio-card__label">{t.label}</span>
                  <span className="vm-radio-card__desc">{t.desc}</span>
                </div>
              </label>
            ))}
          </div>
          {form.sourceType === 'public' ? (<>
            <div className="vm-field" style={{ marginTop: 14 }}>
              <label className="vm-label">Operating System <span className="vm-req">*</span></label>
              <div className="os-grid" style={{ marginTop: 8 }}>
                {OS_LIST.map(o => {
                  const active = form.os === o.id;
                  return (
                    <button key={o.id} className={`os-card${active ? ' os-card--active' : ''}`}
                      onClick={() => { setF('os', o.id); setF('version', ''); }}>
                      {active && (
                        <div className="os-card__check">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                      )}
                      <div className="os-card__icon-wrap">{o.icon}</div>
                      <div className="os-card__name">{o.name}</div>
                      {active && form.version && (
                        <div className="os-card__ver">{form.version}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="vm-field" style={{ marginTop: 14, maxWidth: 260 }}>
              <label className="vm-label">Version <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.version} disabled={!form.os}
                onChange={e => setF('version', e.target.value)}>
                <option value="">{form.os ? 'Select version' : 'Select an OS first'}</option>
                {selOS?.versions.map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
          </>) : (
            <div className="vm-field" style={{ marginTop: 14 }}>
              <label className="vm-label">Snapshot <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.snapshot} onChange={e => setF('snapshot', e.target.value)}>
                <option value="">Select snapshot</option>
                {SNAPSHOTS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          )}
        </div>
      );
      case 3: {
        const VOL_TYPES = [
          { id: 'ssd-nvme-premium',  label: 'SSD NVMe — Premium',             desc: 'Up to 64,000 IOPS · Ultra-low latency'  },
          { id: 'ssd-nvme-standard', label: 'SSD NVMe — Standard',            desc: 'Up to 16,000 IOPS · Low latency'        },
          { id: 'ssd-sata',          label: 'SSD SATA',                        desc: 'Up to 6,000 IOPS · General purpose'     },
          { id: 'ssd-gp2',           label: 'SSD General Purpose (gp2)',       desc: 'Balanced price & performance'            },
          { id: 'ssd-gp3',           label: 'SSD General Purpose (gp3)',       desc: 'Configurable IOPS, better value'         },
          { id: 'ssd-iops',          label: 'Provisioned IOPS SSD (io1)',      desc: 'High IOPS workloads, mission-critical'   },
          { id: 'ssd-iops2',         label: 'Provisioned IOPS SSD (io2)',      desc: 'Higher durability, 99.999% availability' },
          { id: 'ssd-encrypted',     label: 'Encrypted SSD NVMe',              desc: 'AES-256 hardware encryption at rest'     },
          { id: 'hdd-throughput',    label: 'HDD — Throughput Optimised (st1)',desc: 'Streaming workloads, big data'           },
          { id: 'hdd-cold',          label: 'HDD — Cold (sc1)',                desc: 'Infrequently accessed, lowest cost'      },
          { id: 'hdd-magnetic',      label: 'HDD — Magnetic (standard)',       desc: 'Legacy workloads, lowest IOPS'           },
          { id: 'local-nvme',        label: 'Local NVMe SSD',                  desc: 'Ephemeral, instance-attached storage'    },
          { id: 'local-ssd',         label: 'Local SSD',                       desc: 'Temporary block storage, high speed'     },
        ];
        const FS_TYPES = ['ext4','xfs','btrfs','zfs','ntfs','fat32','exfat'];
        const clampGiB = (val, min = 10, max = 16000) => Math.min(max, Math.max(min, Number(val) || min));
        const addVolume = () => {
          if (!newVol.mountPath.trim()) return;
          setF('addVolumes', [...form.addVolumes, { ...newVol, id: Date.now() }]);
          setNewVol({ volType: 'ssd-nvme-premium', size: 50, mountPath: '', fsType: 'ext4' });
        };
        const removeVolume = (id) => setF('addVolumes', form.addVolumes.filter(v => v.id !== id));
        const volTypeLabel = (id) => VOL_TYPES.find(t => t.id === id)?.label || id;
        return (
          <div className="vm-step-body">

            {/* ── Volumes block ─────────────────────────────── */}
            <div className="vm-vol-block">
              {/* Root volume row */}
              <div className="vm-vol-block__section">
                <p className="vm-vol-section-label">Root Volume</p>
                <div className="vm-vol-root-grid">
                  <div className="vm-field">
                    <label className="vm-label">Volume Type <span className="vm-req">*</span></label>
                    <select className="vm-select" value={form.volType} onChange={e => setF('volType', e.target.value)}>
                      {VOL_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                    </select>
                    <span className="vm-vol-desc">{VOL_TYPES.find(t => t.id === form.volType)?.desc}</span>
                  </div>
                  <div className="vm-field">
                    <label className="vm-label">Size (GiB) <span className="vm-req">*</span></label>
                    <div className="vm-gib-compact">
                      <button className="vm-gib-compact__btn" onClick={() => setF('rootVol', clampGiB(form.rootVol - 10))}>−</button>
                      <input className="vm-gib-compact__field" type="number" min="10" max="16000"
                        value={form.rootVol} onChange={e => setF('rootVol', clampGiB(e.target.value))} />
                      <button className="vm-gib-compact__btn" onClick={() => setF('rootVol', clampGiB(form.rootVol + 10))}>+</button>
                    </div>
                    <span className="vm-vol-desc">10 – 16,000</span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="vm-vol-block__divider" />

              {/* Additional volumes section — optional */}
              <div className="vm-vol-block__section">
                {/* Toggle header */}
                <div className="vm-vol-add-header">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <p className="vm-vol-section-label" style={{ margin: 0 }}>Additional Volumes</p>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-text-muted)' }}>Attach extra block storage to this instance</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
                    {form.addVolEnabled && form.addVolumes.length > 0 && (
                      <span className="vm-vol-count-badge">{form.addVolumes.length} added</span>
                    )}
                    <div className="vm-toggle-wrap" onClick={() => setF('addVolEnabled', !form.addVolEnabled)}>
                      <div className={`vm-toggle${form.addVolEnabled ? ' vm-toggle--on' : ''}`}>
                        <div className="vm-toggle__thumb" />
                      </div>
                      <span className="vm-toggle__lbl">{form.addVolEnabled ? 'On' : 'Off'}</span>
                    </div>
                  </div>
                </div>

                {form.addVolEnabled && (<>
                  {/* 2×2 add-volume form */}
                  <div className="vm-vol-add-form">
                    <div className="vm-field">
                      <label className="vm-label">Volume Type</label>
                      <select className="vm-select" value={newVol.volType} onChange={e => setNV('volType', e.target.value)}>
                        {VOL_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                      </select>
                    </div>
                    <div className="vm-field">
                      <label className="vm-label">Mount Path <span className="vm-req">*</span></label>
                      <input className="vm-input" placeholder="/data" value={newVol.mountPath}
                        onChange={e => setNV('mountPath', e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addVolume()} />
                    </div>
                    <div className="vm-field">
                      <label className="vm-label">Size (GiB)</label>
                      <div className="vm-gib-input">
                        <button className="vm-gib-input__btn" onClick={() => setNV('size', clampGiB(newVol.size - 10))}>−</button>
                        <input className="vm-gib-input__field" type="number" min="10" max="16000"
                          value={newVol.size} onChange={e => setNV('size', clampGiB(e.target.value))} />
                        <span className="vm-gib-input__unit">GiB</span>
                        <button className="vm-gib-input__btn" onClick={() => setNV('size', clampGiB(newVol.size + 10))}>+</button>
                      </div>
                    </div>
                    <div className="vm-field">
                      <label className="vm-label">File System</label>
                      <select className="vm-select" value={newVol.fsType} onChange={e => setNV('fsType', e.target.value)}>
                        {FS_TYPES.map(f => <option key={f}>{f}</option>)}
                      </select>
                    </div>
                    <button className="vm-vol-add-btn" onClick={addVolume} disabled={!newVol.mountPath.trim()}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      Add Volume
                    </button>
                  </div>

                {/* Added volumes list */}
                {form.addVolumes.length > 0 && (
                  <div className="vm-vol-cards">
                    {form.addVolumes.map((v, idx) => (
                      <div key={v.id} className="vm-vol-card">
                        <div className="vm-vol-card__left">
                          <span className="vm-vol-card__idx">{idx + 1}</span>
                          <div className="vm-vol-card__info">
                            <span className="vm-vol-card__type">{volTypeLabel(v.volType)}</span>
                            <div className="vm-vol-card__meta">
                              <span className="vm-vol-card__path">{v.mountPath}</span>
                              <span className="vm-vol-card__dot">·</span>
                              <span className="vm-vol-card__size">{v.size} GiB</span>
                              <span className="vm-vol-card__dot">·</span>
                              <span className="vm-vol-list__fs-badge">{v.fsType}</span>
                            </div>
                          </div>
                        </div>
                        <button className="vm-vol-list__rm" onClick={() => removeVolume(v.id)} title="Remove">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                  {form.addVolumes.length === 0 && (
                    <p className="vm-vol-empty">No additional volumes added yet. Fill in the fields above and click Add.</p>
                  )}
                </>)}
              </div>
            </div>

          </div>
        );
      }
      case 4: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Choose one or more firewall rule sets to apply to this instance. Security groups control inbound and outbound traffic.</p>
          <div className="vm-field">
            <label className="vm-label">Security Group <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.secGroup} onChange={e => setF('secGroup', e.target.value)}>
              <option value="">Select security group</option>
              {['sg-allow-http-prod','sg-ssh-only','sg-db-access','sg-open-dev'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          {form.secGroup && (
            <div className="vm-sg-info">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>{form.secGroup}</span>
            </div>
          )}
        </div>
      );
      case 5: {
        const EyeIcon = ({ crossed }) => (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {crossed
              ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>
              : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
            }
          </svg>
        );
        return (
          <div className="vm-step-body">
            {/* Boxed radio buttons */}
            <div className="vm-radio-group" style={{ marginBottom: 16 }}>
              {[
                { id: 'keypair',  label: 'Key Pair',             desc: 'Connect via SSH using a key pair' },
                { id: 'password', label: 'Username & Password',  desc: 'Set a username and password for access' },
              ].map(t => (
                <label key={t.id} className={`vm-radio-card${form.credType === t.id ? ' vm-radio-card--active' : ''}`}>
                  <input type="radio" name="credType" value={t.id}
                    checked={form.credType === t.id}
                    onChange={() => setF('credType', t.id)}
                    className="vm-radio-card__input" />
                  <span className="vm-radio-card__radio" />
                  <div>
                    <span className="vm-radio-card__label">{t.label}</span>
                    <span className="vm-radio-card__desc">{t.desc}</span>
                  </div>
                </label>
              ))}
            </div>

            {form.credType === 'keypair' ? (
              <>
                <div className="vm-cred-info">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  Connect via SSH using your key pair.
                </div>
                <div className="vm-field" style={{ marginTop: 14 }}>
                  <label className="vm-label">
                    Key Pair <span className="vm-req">*</span>
                    <button className="vm-cred-refresh" title="Refresh key pairs">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                    </button>
                  </label>
                  <select className="vm-select" value={form.key} onChange={e => setF('key', e.target.value)}>
                    <option value="">Please select a key pair</option>
                    {['kp-john-mbp','kp-sarah-laptop','kp-deploy-ci','kp-admin-prod'].map(k => <option key={k}>{k}</option>)}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="vm-field" style={{ marginTop: 14 }}>
                  <label className="vm-label">
                    Username <span className="vm-req">*</span>
                    <span className="vm-cred-info-icon" title="Default username for the OS (e.g. ubuntu, ec2-user)">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    </span>
                  </label>
                  <input className="vm-input" placeholder="Please enter username"
                    value={form.credUsername} onChange={e => setF('credUsername', e.target.value)} />
                </div>
                <div className="vm-form-grid" style={{ marginTop: 14 }}>
                  <div className="vm-field" style={{ marginBottom: 0 }}>
                    <label className="vm-label">Password <span className="vm-req">*</span></label>
                    <div className="vm-pwd-wrap">
                      <input className="vm-input" type={showPwd ? 'text' : 'password'}
                        placeholder="Please enter password"
                        value={form.credPassword} onChange={e => setF('credPassword', e.target.value)} />
                      <button className="vm-pwd-toggle" onClick={() => setShowPwd(p => !p)} type="button">
                        <EyeIcon crossed={!showPwd} />
                      </button>
                    </div>
                  </div>
                  <div className="vm-field" style={{ marginBottom: 0 }}>
                    <label className="vm-label">Confirm Password <span className="vm-req">*</span></label>
                    <div className="vm-pwd-wrap">
                      <input className="vm-input" type={showConfirm ? 'text' : 'password'}
                        placeholder="Please enter password again"
                        value={form.credConfirm} onChange={e => setF('credConfirm', e.target.value)} />
                      <button className="vm-pwd-toggle" onClick={() => setShowConfirm(p => !p)} type="button">
                        <EyeIcon crossed={!showConfirm} />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      }
      case 6: return (
        <div className="vm-step-body">
          <label className="vm-label">Startup Script <span className="vm-opt">(runs via cloud-init on first boot)</span></label>
          <textarea className="vm-textarea vm-textarea--code" rows={9}
            placeholder={"#!/bin/bash\n# Initialisation script\napt-get update -y\nhostnamectl set-hostname my-vm\n# Install packages..."}
            value={form.initScript} onChange={e => setF('initScript', e.target.value)} />
        </div>
      );
      case 7: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Add plain-text labels to categorise this VM for billing and filtering.</p>
          <div className="vm-label-row">
            <input className="vm-input" placeholder="e.g. production, web-tier, team:backend"
              value={labelInput} onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && labelInput.trim()) { e.preventDefault(); addLabel(); } }}
              style={{ flex: 1 }} />
            <button className="vm-add-btn" onClick={addLabel} disabled={!labelInput.trim()}>+ Add</button>
          </div>
          {form.labels.length > 0 && (
            <div className="vm-tag-list" style={{ marginTop: 10 }}>
              {form.labels.map((l, i) => (
                <span key={i} className="vm-tag">
                  {l}
                  <button className="vm-tag__rm" onClick={() => setF('labels', form.labels.filter((_, idx) => idx !== i))}>×</button>
                </span>
              ))}
            </div>
          )}
          <p className="vm-hint">Up to 10 labels. Press Enter or comma to add.</p>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb onNavigate={(path) => onNavigate(path === '/' ? 'dashboard' : path)} items={[{ label: 'Compute' }, { label: 'Virtual Machines', path: 'vms' }, { label: 'Create VM' }]} />
      <PageHeader icon={<ServerSvg />} title="Create Virtual Machine" subtitle="Configure and launch a new compute instance" showBack onBack={() => onNavigate('vms')} />
      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              const toggleKey = i === 6 ? 'initEnabled' : 'labelsEnabled';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">
                      {status === 'completed' ? '✓' : i + 1}
                    </div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF(toggleKey, !form[toggleKey]); }}>
                        <div className={`vm-toggle${form[toggleKey] ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form[toggleKey] ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !form[toggleKey]
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStepContent(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Configuration Summary */}
        <div className="vm-summary">
          {/* Gradient header */}
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>
              </svg>
            </div>
            <div>
              <h3 className="vm-summary__title">Configuration Summary</h3>
              <p className="vm-summary__subtitle">Review your VM details</p>
            </div>
          </div>
          {/* Rows */}
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              onClick={handleCreate}
              disabled={!isFormComplete || isCreating}
            >
              {isCreating ? (
                <><span className="vm-cta-spinner" /> Creating…</>
              ) : (
                'Create Virtual Machine'
              )}
            </button>
            {!isFormComplete && (
              <p className="vm-summary__cta-hint">Fill all required fields to enable</p>
            )}
          </div>

          {/* Toast notification */}
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Volumes ─────────────────────────────────────────────────────────────────
function VolumesPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_VOLUMES.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.vpc.toLowerCase().includes(search.toLowerCase())
  );
  const totalGiB = SAMPLE_VOLUMES.reduce((s, v) => s + v.size, 0);

  const columns = [
    { key: 'name', label: 'Name', render: v => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{v.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{v.id}</div>
      </div>
    )},
    { key: 'status', label: 'Status', width: '120px', render: v => (
      <StatusBadge status={v.status === 'attached' ? 'running' : v.status === 'unattached' ? 'warning' : v.status} />
    )},
    { key: 'size', label: 'Size / Type', render: v => (
      <div>
        <span className="cell-mono" style={{ fontWeight: 700 }}>{v.size} GiB</span>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{v.type}</div>
      </div>
    )},
    { key: 'volType', label: 'Type', width: '80px', render: v => (
      <span style={{
        display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11.5, fontWeight: 600,
        background: v.volType === 'Root' ? '#EFF6FF' : '#F5F3FF',
        color:      v.volType === 'Root' ? '#3B82F6' : '#8B5CF6',
      }}>{v.volType}</span>
    )},
    { key: 'vm', label: 'Attached To', render: v => (
      v.attachedVMs.length
        ? <span style={{ fontSize: 12.5, color: 'var(--color-text-link)', fontWeight: 500 }}>{v.attachedVMs[0].name}</span>
        : <span className="cell-muted">— unattached —</span>
    )},
    { key: 'zone', label: 'Zone', width: '80px', render: v => <span className="cell-muted" style={{ fontSize: 12 }}>{v.zone}</span> },
    { key: 'created', label: 'Created', width: '120px', render: v => <span className="cell-muted" style={{ fontSize: 12 }}>{v.created}</span> },
    { key: 'actions', label: '', width: '50px', render: v => (
      <ActionMenu actions={[
        { label: 'Edit',            icon: <EditIcon /> },
        { label: 'Attach / Detach', icon: <LinkIcon /> },
        { label: 'Delete',          icon: <TrashIcon />, danger: true, confirm: `You are about to delete '${v.name}'. This action cannot be undone and all data on this volume will be permanently destroyed.` },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Storage' }, { label: 'Volumes' }]}
      />
      <PageHeader
        icon={<StorageSvg />}
        title="Volumes"
        subtitle="Persistent block storage devices for your virtual machines"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-volume')}>
              Create Volume
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total Volumes',  val: SAMPLE_VOLUMES.length,                                        accent: '#6366F1', bg: '#EEF2FF', icon: <StorageSvg /> },
          { label: 'Attached',       val: SAMPLE_VOLUMES.filter(v => v.status === 'attached').length,    accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Unattached',     val: SAMPLE_VOLUMES.filter(v => v.status === 'unattached').length,  accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> },
          { label: 'Total Storage',  val: `${totalGiB} GiB`,                                            accent: '#3B82F6', bg: '#EFF6FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search by name or VPC…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_VOLUMES.length} volumes</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={v => onNavigate('volume-detail', v.id)} />
    </div>
  );
}

// ─── Create Volume ────────────────────────────────────────────────────────────
function CreateVolumePage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', vpc: '', subnet: '', size: 1,
    attachEnabled: false, vmId: '',
    labelsEnabled: false, labels: [],
  });
  const [labelInput, setLabelInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [toast, setToast] = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const selVM = SAMPLE_VMS.find(v => v.id === form.vmId);
  const addLabel = () => {
    const val = labelInput.trim().replace(/,+$/, '');
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };

  const isFormComplete = !!(form.name.trim() && form.vpc && form.subnet);

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: `Volume "${form.name}" created successfully.` });
      setTimeout(() => setToast(null), 5000);
    }, 2000);
  };

  const STEP_DEFS = [
    { title: 'Volume Details',   sub: 'Name, VPC, subnet and size',           optional: false },
    { title: 'Attach to a VM',   sub: 'Optionally attach at creation time',   optional: true  },
    { title: 'Add Labels',       sub: 'Metadata tags for organisation',        optional: true  },
  ];

  const VolIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>;
  const NetIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
  const SizeIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>;
  const VmIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
  const LblIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;

  const SUMMARY = [
    { label: 'Volume Name', value: form.name    || '—', icon: <VolIcon /> },
    { label: 'VPC',         value: form.vpc     || '—', icon: <NetIcon /> },
    { label: 'Subnet',      value: form.subnet  || '—', icon: <NetIcon /> },
    { label: 'Size',        value: `${form.size} GiB`,  icon: <SizeIcon /> },
    { label: 'Attached VM', value: form.attachEnabled && selVM ? selVM.name : '—', icon: <VmIcon /> },
    { label: 'Labels',      value: form.labelsEnabled && form.labels.length ? form.labels.slice(0,3).join(', ') + (form.labels.length > 3 ? ` +${form.labels.length-3}` : '') : '—', icon: <LblIcon /> },
  ];

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. Test-volume1"
                value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">VPC <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.vpc} onChange={e => { setF('vpc', e.target.value); setF('subnet', ''); }}>
                <option value="">Select VPC</option>
                {['vpc-prod-main', 'vpc-dev-network', 'vpc-staging'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Subnet <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.subnet} disabled={!form.vpc} onChange={e => setF('subnet', e.target.value)}>
                <option value="">Select subnet</option>
                {['subnet-pub-01 (10.0.1.0/24)', 'subnet-priv-01 (10.0.2.0/24)', 'subnet-priv-02 (10.0.3.0/24)'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Size (GiB) <span className="vm-req">*</span></label>
              <div className="vm-counter">
                <button className="vm-counter__btn" onClick={() => setF('size', Math.max(1, form.size - 1))}>−</button>
                <span className="vm-counter__val">{form.size}</span>
                <button className="vm-counter__btn" onClick={() => setF('size', Math.min(10000, form.size + 1))}>+</button>
              </div>
              <span className="vm-field-hint">Min 1 GiB · Max 10,000 GiB</span>
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-field">
            <label className="vm-label">Select a Virtual Machine <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.vmId} onChange={e => setF('vmId', e.target.value)}>
              <option value="">Select a VM to attach</option>
              {SAMPLE_VMS.map(v => <option key={v.id} value={v.id}>{v.name} — {v.flavor} · {v.os}</option>)}
            </select>
          </div>
          {selVM && (
            <div className="vm-cred-info" style={{ marginTop: 14 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Volume will be attached to <strong>{selVM.name}</strong> ({selVM.flavor}, {selVM.os}) in zone {selVM.zone}.
            </div>
          )}
        </div>
      );
      case 2: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Add plain-text labels to categorise this volume for billing and filtering.</p>
          <div className="vm-label-row">
            <input className="vm-input" placeholder="e.g. production, backup, team:ops"
              value={labelInput} onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && labelInput.trim()) { e.preventDefault(); addLabel(); } }}
              style={{ flex: 1 }} />
            <button className="vm-add-btn" onClick={addLabel} disabled={!labelInput.trim()}>+ Add</button>
          </div>
          {form.labels.length > 0 && (
            <div className="vm-tag-list" style={{ marginTop: 10 }}>
              {form.labels.map((l, i) => (
                <span key={i} className="vm-tag">{l}
                  <button className="vm-tag__rm" onClick={() => setF('labels', form.labels.filter((_, idx) => idx !== i))}>×</button>
                </span>
              ))}
            </div>
          )}
          <p className="vm-hint">Up to 10 labels. Press Enter or comma to add.</p>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'volumes' ? 'volumes' : path)}
        items={[{ label: 'Storage' }, { label: 'Volumes', path: 'volumes' }, { label: 'Create Volume' }]}
      />
      <PageHeader
        icon={<StorageSvg />}
        title="Create Volume"
        subtitle="Provision a new block storage volume for your virtual machines"
        showBack onBack={() => onNavigate('volumes')}
      />
      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              const toggleKey = i === 1 ? 'attachEnabled' : 'labelsEnabled';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF(toggleKey, !form[toggleKey]); }}>
                        <div className={`vm-toggle${form[toggleKey] ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form[toggleKey] ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !form[toggleKey]
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStep(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><StorageSvg /></div>
            <div>
              <h3 className="vm-summary__title">Volume Summary</h3>
              <p className="vm-summary__subtitle">Review your volume configuration</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              onClick={handleCreate} disabled={!isFormComplete || isCreating}
            >
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Volume'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Volume Detail ────────────────────────────────────────────────────────────
function VolumeDetailPage({ volId, onNavigate }) {
  const vol = SAMPLE_VOLUMES.find(v => v.id === volId) || SAMPLE_VOLUMES[0];
  const [activeTab, setActiveTab] = useState('overview');
  const TABS = [
    { id: 'overview',   label: 'Overview' },
    { id: 'attached',   label: 'Attached Resources' },
    { id: 'snapshots',  label: 'Snapshots' },
  ];

  const statusLabel = vol.status === 'attached' ? 'Attached' : 'Unattached';
  const statusBadge = vol.status === 'attached' ? 'running' : 'warning';

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'volumes' ? 'volumes' : path)}
        items={[{ label: 'Storage' }, { label: 'Volumes', path: 'volumes' }, { label: vol.name }]}
      />

      {/* ── Header ── */}
      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon">
            <StorageSvg />
          </div>
          <div className="vm-dh__info">
            <div className="vm-dh__name-row">
              <h1 className="vm-dh__name">{vol.name}</h1>
              <span style={{
                display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11.5, fontWeight: 600,
                background: vol.volType === 'Root' ? '#EFF6FF' : '#F5F3FF',
                color:      vol.volType === 'Root' ? '#3B82F6' : '#8B5CF6',
              }}>{vol.volType}</span>
              <StatusBadge status={statusBadge} />
            </div>
            <div className="vm-dh__meta">
              <span>{vol.zone}</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{vol.size} GiB</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{vol.type}</span>
              {vol.labels.length > 0 && (
                <>
                  <span className="vm-dh__meta-sep">·</span>
                  {vol.labels.map(l => (
                    <span key={l} className="vm-tag" style={{ fontSize: 11, padding: '1px 7px' }}>{l}</span>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--ghost">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
            {vol.status === 'attached' ? 'Detach' : 'Attach to VM'}
          </button>
          <button className="vm-dh__btn vm-dh__btn--ghost"><CopyIcon /> Snapshot</button>
          <button className="vm-dh__btn vm-dh__btn--danger"><TrashIcon /> Delete</button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="vm-dtabs">
        {TABS.map(t => (
          <button key={t.id} className={`vm-dtab${activeTab === t.id ? ' vm-dtab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}>{t.label}
          </button>
        ))}
      </div>

      <div className="vm-dtab-body" style={{ paddingTop: 16 }}>
        {/* ── Overview ── */}
        {activeTab === 'overview' && (
          <div className="vm-bento" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <div className="vm-bento-card vm-bento-card--span2">
              <p className="vm-bento-eyebrow">Basic Information</p>
              <div className="vm-bento-kv-grid">
                {[
                  { k: 'Size',         v: `${vol.size} GiB` },
                  { k: 'Status',       v: statusLabel },
                  { k: 'Volume Type',  v: vol.volType },
                  { k: 'Storage Type', v: vol.type },
                  { k: 'Tier',         v: vol.tier },
                  { k: 'VPC',          v: vol.vpc },
                  { k: 'Subnet',       v: vol.subnet },
                  { k: 'Zone',         v: vol.zone },
                  { k: 'Created',      v: vol.created },
                  { k: 'Last Updated', v: vol.updatedAt },
                ].map(({ k, v }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className="vm-bento-kv__val">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Attached Resources ── */}
        {activeTab === 'attached' && (
          <div className="vm-dtsec">
            {vol.attachedVMs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-text-muted)' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 12px', display: 'block', opacity: 0.4 }}><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                <p style={{ fontSize: 14, fontWeight: 500 }}>No VMs attached</p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>This volume is not attached to any virtual machine.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {vol.attachedVMs.map((vm, i) => (
                  <div key={i} style={{
                    background: '#fff', border: '1px solid var(--color-border)', borderRadius: 10,
                    padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16,
                    boxShadow: 'var(--shadow-sm)',
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 10, background: 'var(--color-surface-1)',
                      border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'var(--color-brand-teal)', flexShrink: 0,
                    }}>
                      <ServerSvg />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14 }}>{vm.name}</span>
                        <StatusBadge status="running" />
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {[`${vm.vcpu} vCPU`, `${vm.ram} GiB RAM`, `${vm.disk} GiB Disk`].map(spec => (
                          <span key={spec} style={{
                            fontSize: 11.5, fontWeight: 600, padding: '2px 8px',
                            background: 'var(--color-surface-1)', border: '1px solid var(--color-border)',
                            borderRadius: 4, color: 'var(--color-text-secondary)',
                          }}>{spec}</span>
                        ))}
                        <span style={{
                          fontSize: 11.5, fontWeight: 500, padding: '2px 8px',
                          background: '#EFF6FF', border: '1px solid #BFDBFE',
                          borderRadius: 4, color: '#3B82F6',
                        }}>{vm.os}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Snapshots ── */}
        {activeTab === 'snapshots' && (
          <div className="vm-dtsec">
            <div className="vm-dtsec__hdr">
              <h3 className="vm-dtsec__title">Snapshots</h3>
              <button className="vm-dh__btn vm-dh__btn--primary"><CopyIcon /> Create Snapshot</button>
            </div>
            {vol.snapshots.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-text-muted)' }}>
                <p style={{ fontSize: 14, fontWeight: 500 }}>No snapshots yet</p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>Create a snapshot to capture the current state of this volume.</p>
              </div>
            ) : (
              <DataTable
                columns={[
                  { key: 'name',    label: 'Snapshot',  render: s => <span style={{ fontWeight: 500, fontSize: 13 }}>{s.name}</span> },
                  { key: 'created', label: 'Created',   width: '140px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.created}</span> },
                ]}
                rows={vol.snapshots}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Volume Snapshots ─────────────────────────────────────────────────────────
function VolumeSnapshotsPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_VOL_SNAPSHOTS.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.volName.toLowerCase().includes(search.toLowerCase())
  );
  const totalSize = SAMPLE_VOL_SNAPSHOTS.reduce((acc, s) => acc + parseInt(s.size), 0);

  const columns = [
    { key: 'name', label: 'Snapshot Name', render: s => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{s.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{s.id}</div>
      </div>
    )},
    { key: 'volName', label: 'Volume', width: '140px', render: s => (
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
        <span style={{ fontSize: 12.5 }}>{s.volName}</span>
      </span>
    )},
    { key: 'size',    label: 'Size',    width: '90px',  render: s => <span className="cell-mono">{s.size}</span> },
    { key: 'labels',  label: 'Labels',  width: '180px', render: s => (
      s.labels.length
        ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {s.labels.map(l => <span key={l} className="vm-tag" style={{ margin: 0 }}>{l}</span>)}
          </div>
        : <span className="cell-muted">—</span>
    )},
    { key: 'created', label: 'Created', width: '120px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.created}</span> },
    { key: 'actions', label: '', width: '50px', render: s => (
      <ActionMenu actions={[
        { label: 'Edit',   icon: <EditIcon /> },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `You are about to delete '${s.name}'. This action cannot be undone.` },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Storage' }, { label: 'Volume Snapshots' }]}
      />
      <PageHeader
        icon={<CopyIcon />}
        title="Volume Snapshots"
        subtitle="Point-in-time copies of block volumes for data protection and recovery"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-vol-snapshot')}>
              Create Volume Snapshot
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total Snapshots', val: SAMPLE_VOL_SNAPSHOTS.length,  accent: '#6366F1', bg: '#EEF2FF', icon: <CopyIcon /> },
          { label: 'Total Size',      val: `${totalSize} GiB`,            accent: '#3B82F6', bg: '#EFF6FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg> },
          { label: 'Volumes Covered', val: new Set(SAMPLE_VOL_SNAPSHOTS.map(s => s.volId)).size, accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Latest Snapshot', val: 'Apr 08, 2026',                accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search by name or volume…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_VOL_SNAPSHOTS.length} snapshots</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </div>
  );
}

// ─── Create Volume Snapshot ───────────────────────────────────────────────────
function CreateVolumeSnapshotPage({ onNavigate }) {
  const [step,       setStep]       = useState(0);
  const [form,       setForm]       = useState({ name: '', volId: '', labelsEnabled: false, labels: [] });
  const [labelInput, setLabelInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [toast,      setToast]      = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const selVol = SAMPLE_VOLUMES.find(v => v.id === form.volId);
  const addLabel = () => {
    const val = labelInput.trim().replace(/,+$/, '');
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };

  const isFormComplete = !!(form.name.trim() && form.volId);

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: `Volume snapshot "${form.name}" is being created.` });
      setTimeout(() => setToast(null), 5000);
    }, 2000);
  };

  const STEP_DEFS = [
    { title: 'Snapshot Details', sub: 'Name and source volume', optional: false },
    { title: 'Add Labels',       sub: 'Metadata tags for organisation', optional: true },
  ];

  const SnapIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
  const VolIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>;
  const LblIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;

  const SUMMARY = [
    { label: 'Snapshot Name', value: form.name  || '—', icon: <SnapIcon /> },
    { label: 'Volume',        value: selVol ? selVol.name : '—', icon: <VolIcon /> },
    { label: 'Labels',        value: form.labelsEnabled && form.labels.length ? form.labels.slice(0,3).join(', ') + (form.labels.length > 3 ? ` +${form.labels.length-3}` : '') : '—', icon: <LblIcon /> },
  ];

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. Test-volumesnapshot-1"
                value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Select Volume <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.volId} onChange={e => setF('volId', e.target.value)}>
                <option value="">Select a volume</option>
                {SAMPLE_VOLUMES.map(v => (
                  <option key={v.id} value={v.id}>{v.name} — {v.size} GiB · {v.type}</option>
                ))}
              </select>
            </div>
          </div>
          {selVol && (
            <div className="vm-cred-info" style={{ marginTop: 14 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Snapshotting <strong>{selVol.name}</strong> — {selVol.size} GiB, {selVol.type}, {selVol.zone}.
              {selVol.attachedVMs.length > 0 && ` Attached to ${selVol.attachedVMs[0].name}.`}
            </div>
          )}
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Add plain-text labels to categorise this snapshot for billing and filtering.</p>
          <div className="vm-label-row">
            <input className="vm-input" placeholder="e.g. production, backup, team:ops"
              value={labelInput} onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && labelInput.trim()) { e.preventDefault(); addLabel(); } }}
              style={{ flex: 1 }} />
            <button className="vm-add-btn" onClick={addLabel} disabled={!labelInput.trim()}>+ Add</button>
          </div>
          {form.labels.length > 0 && (
            <div className="vm-tag-list" style={{ marginTop: 10 }}>
              {form.labels.map((l, i) => (
                <span key={i} className="vm-tag">{l}
                  <button className="vm-tag__rm" onClick={() => setF('labels', form.labels.filter((_, idx) => idx !== i))}>×</button>
                </span>
              ))}
            </div>
          )}
          <p className="vm-hint">Up to 10 labels. Press Enter or comma to add.</p>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'volume-snapshots' ? 'volume-snapshots' : path)}
        items={[{ label: 'Storage' }, { label: 'Volume Snapshots', path: 'volume-snapshots' }, { label: 'Create Volume Snapshot' }]}
      />
      <PageHeader
        icon={<CopyIcon />}
        title="Create Volume Snapshot"
        subtitle="Capture a point-in-time copy of a block volume"
        showBack onBack={() => onNavigate('volume-snapshots')}
      />
      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF('labelsEnabled', !form.labelsEnabled); }}>
                        <div className={`vm-toggle${form.labelsEnabled ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form.labelsEnabled ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !form.labelsEnabled
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStep(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><CopyIcon /></div>
            <div>
              <h3 className="vm-summary__title">Snapshot Summary</h3>
              <p className="vm-summary__subtitle">Review your snapshot configuration</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              onClick={handleCreate} disabled={!isFormComplete || isCreating}
            >
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Volume Snapshot'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Kubernetes ───────────────────────────────────────────────────────────────
function KubernetesPage({ onNavigate }) {
  return (
    <div>
      <Breadcrumb onNavigate={p => p === '/' ? onNavigate('dashboard') : onNavigate(p)} items={[{ label: 'Compute' }, { label: 'Kubernetes Clusters' }]} />
      <PageHeader
        icon={<ContainerSvg />}
        title="Kubernetes Clusters"
        subtitle="Run containerised workloads across multi-cloud providers"
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="secondary" size="sm" icon={<DownloadIcon />}>Import Cluster</Button>
            <Button variant="primary"   size="sm" icon={<PlusIcon />}>Create Cluster</Button>
          </div>
        }
      />
      <div className="stat-row stat-row--3">
        <StatCard variant="total"   count={SAMPLE_CLUSTERS.length} label="Total Clusters" />
        <StatCard variant="running" count={SAMPLE_CLUSTERS.filter(c => c.status === 'running').length} label="Healthy" />
        <StatCard variant="total"   count={SAMPLE_CLUSTERS.reduce((s, c) => s + c.nodes, 0)} label="Total Nodes" />
      </div>
      <div className="k8s-grid">
        {SAMPLE_CLUSTERS.map(c => (
          <div key={c.id} className="k8s-card">
            <div className="k8s-card__top">
              <div>
                <div className="k8s-card__name">{c.name}</div>
                <div className="k8s-card__id">{c.id}</div>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <div className="k8s-card__pills">
              <span className="k8s-card__pill" style={{ background: c.provBg, color: c.provColor }}>{c.provider}</span>
              <span className="k8s-card__pill" style={{ background: '#F0F4F8', color: 'var(--color-text-secondary)' }}>k8s v{c.version}</span>
            </div>
            <div className="k8s-card__meta">
              {[['Nodes', `${c.nodes} nodes`], ['Region', c.region], ['Created', c.created]].map(([l, v]) => (
                <div key={l} className="k8s-card__meta-item">
                  <div className="k8s-card__meta-label">{l}</div>
                  <div className="k8s-card__meta-value">{v}</div>
                </div>
              ))}
            </div>
            <div className="k8s-card__footer">
              <Button variant="secondary" size="sm" fullWidth>View Details</Button>
              <ActionMenu actions={[
                { label: 'Add Nodes',  icon: <PlusIcon /> },
                { label: 'Kubeconfig',icon: <DownloadIcon /> },
                { label: 'Delete',     icon: <TrashIcon />, danger: true },
              ]} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Networking / VPC ─────────────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════
// VPC
// ══════════════════════════════════════════════════════════════════════════════

// ── VPC Listing ───────────────────────────────────────────────────────────────
function NetworkingPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_VPCS.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'name', label: 'Name', render: v => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{v.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{v.id}</div>
      </div>
    )},
    { key: 'project', label: 'Project', width: '140px', render: v => <span style={{ fontSize: 12.5 }}>{v.project}</span> },
    { key: 'cidr', label: 'IPv4 CIDR block', width: '140px', render: v => (
      <span className="cell-mono" style={{ fontSize: 12 }}>{v.cidr}</span>
    )},
    { key: 'labels', label: 'Labels', width: '150px', render: v => (
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {v.labels.length ? v.labels.map(l => (
          <span key={l} className="vm-tag" style={{ fontSize: 11, padding: '1px 7px' }}>{l}</span>
        )) : <span className="cell-muted" style={{ fontSize: 12 }}>—</span>}
      </div>
    )},
    { key: 'status', label: 'Status', width: '100px', render: v => (
      <StatusBadge status={v.status === 'active' ? 'running' : 'pending'} />
    )},
    { key: 'created',   label: 'Created',      width: '120px', render: v => <span className="cell-muted" style={{ fontSize: 12 }}>{v.created}</span> },
    { key: 'updatedAt', label: 'Last Updated', width: '120px', render: v => <span className="cell-muted" style={{ fontSize: 12 }}>{v.updatedAt}</span> },
    { key: 'actions', label: '', width: '50px', render: v => (
      <ActionMenu actions={[
        { label: 'Edit',   icon: <EditIcon /> },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `You are about to delete '${v.name}'. This action cannot be undone.` },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Networking' }, { label: 'VPC' }]}
      />
      <PageHeader
        icon={<NetworkSvg />}
        title="Virtual Private Cloud"
        subtitle="Logically isolated private networks within your cloud environment"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-vpc')}>
              Create VPC
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total VPCs',  val: SAMPLE_VPCS.length,                                        accent: '#6366F1', bg: '#EEF2FF', icon: <NetworkSvg /> },
          { label: 'Active',      val: SAMPLE_VPCS.filter(v => v.status === 'active').length,      accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Total Subnets', val: SAMPLE_VPCS.reduce((s, v) => s + v.subnets.length, 0),   accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg> },
          { label: 'Total CIDRs',  val: SAMPLE_VPCS.reduce((s, v) => s + v.cidrs.length, 0),      accent: '#3B82F6', bg: '#EFF6FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search VPCs…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_VPCS.length} VPCs</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={v => onNavigate('vpc-detail', v.id)} />
    </div>
  );
}

// ── Create VPC ────────────────────────────────────────────────────────────────
function CreateVPCPage({ onNavigate }) {
  const [step,        setStep]        = useState(0);
  const [form,        setForm]        = useState({
    project: 'default-project', name: '', description: '',
    cidrMethod: '', cidr: '',
    labelsEnabled: false, labels: [],
  });
  const [labelInput,  setLabelInput]  = useState('');
  const [isCreating,  setIsCreating]  = useState(false);
  const [provisioning, setProvisioning] = useState(false);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addLabel = () => {
    const val = labelInput.trim().replace(/,+$/, '');
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };

  const isFormComplete = !!(form.name.trim() && form.cidrMethod && (form.cidrMethod === 'generate' || form.cidr.trim()));

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setProvisioning(true);
    setTimeout(() => {
      setIsCreating(false);
      setProvisioning(false);
      onNavigate('vpc');
    }, 3000);
  };

  // Rough IP count from CIDR prefix
  const calcIPs = cidr => {
    const match = cidr.match(/\/(\d+)$/);
    if (!match) return null;
    const prefix = parseInt(match[1], 10);
    if (prefix > 32 || prefix < 0) return null;
    return Math.pow(2, 32 - prefix) - 2;
  };
  const ipCount = form.cidr ? calcIPs(form.cidr) : null;

  const STEP_DEFS = [
    { title: 'Basic Details',       sub: 'Project, name and description',               optional: false },
    { title: 'IPv4 CIDR Block',     sub: 'Define the IP address range for this VPC',    optional: false },
    { title: 'Add Labels',          sub: 'Metadata tags for organisation',               optional: true  },
  ];

  const NetIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg>;
  const ProjIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>;
  const CidrIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
  const DescIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
  const LblIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;

  const cidrMethodLabel = form.cidrMethod === 'manual' ? 'Manual Input' : form.cidrMethod === 'generate' ? 'Generate IPv4 CIDR' : '—';
  const SUMMARY = [
    { label: 'Project',           value: form.project,                         icon: <ProjIconSm /> },
    { label: 'Name',              value: form.name        || '—',               icon: <NetIconSm />  },
    { label: 'Description',       value: form.description || '—',               icon: <DescIconSm /> },
    { label: 'CIDR Input Method', value: cidrMethodLabel,                       icon: <CidrIconSm /> },
    { label: 'IPv4 CIDR',         value: form.cidrMethod === 'generate' ? 'Auto-generated' : (form.cidr || '—'), icon: <CidrIconSm /> },
    {
      label: 'Labels',
      value: form.labelsEnabled && form.labels.length
        ? form.labels.slice(0, 3).join(', ') + (form.labels.length > 3 ? ` +${form.labels.length - 3}` : '')
        : '—',
      icon: <LblIconSm />,
    },
  ];

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">Project <span className="vm-req">*</span></label>
              <input className="vm-input" value={form.project} readOnly
                style={{ background: 'var(--color-surface-1)', color: 'var(--color-text-muted)', cursor: 'not-allowed' }} />
              <span className="vm-field-hint">Auto-populated with your current project.</span>
            </div>
            <div className="vm-field">
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. default-vpc-12"
                value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Description</label>
              <input className="vm-input" placeholder="Optional description"
                value={form.description} onChange={e => setF('description', e.target.value)} />
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-cred-info" style={{ marginBottom: 16 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Duplicate or overlapping IPs/CIDR are not allowed. Please note that once the VPC is created, IPs/CIDR cannot be modified.
          </div>
          <div className="vm-form-grid">
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">CIDR Input Method <span className="vm-req">*</span></label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                {[
                  { value: 'manual',   label: 'Manual input',               hint: 'Enter a custom IPv4 CIDR block' },
                  { value: 'generate', label: 'Generate IPv4 CIDR block',   hint: 'System auto-generates a CIDR block for you' },
                ].map(opt => (
                  <label key={opt.value} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', cursor: 'pointer',
                    border: `1px solid ${form.cidrMethod === opt.value ? 'var(--color-brand-teal)' : 'var(--color-border)'}`,
                    borderRadius: 8, background: form.cidrMethod === opt.value ? 'rgba(0,181,173,0.04)' : '#fff',
                    transition: 'border-color 200ms, background 200ms',
                  }}>
                    <input type="radio" name="cidrMethod" value={opt.value}
                      checked={form.cidrMethod === opt.value}
                      onChange={() => { setF('cidrMethod', opt.value); if (opt.value === 'generate') setF('cidr', ''); }}
                      style={{ marginTop: 2, accentColor: 'var(--color-brand-teal)' }} />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-text-primary)' }}>{opt.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{opt.hint}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            {form.cidrMethod === 'manual' && (
              <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                <label className="vm-label">IPv4 CIDR <span className="vm-req">*</span></label>
                <input className="vm-input" placeholder="e.g. 10.0.0.0/24"
                  value={form.cidr} onChange={e => setF('cidr', e.target.value)} />
                {ipCount !== null && (
                  <span className="vm-field-hint" style={{ color: 'var(--color-brand-teal)', fontWeight: 500 }}>
                    {ipCount.toLocaleString()} IPs available
                  </span>
                )}
              </div>
            )}
            {form.cidrMethod === 'generate' && (
              <div className="vm-cred-info" style={{ gridColumn: '1 / -1', marginTop: 0 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                A CIDR block will be automatically assigned to your VPC on creation.
              </div>
            )}
          </div>
        </div>
      );
      case 2: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Add plain-text labels to categorise this VPC for billing and filtering.</p>
          <div className="vm-label-row">
            <input className="vm-input" placeholder="e.g. production, team:network"
              value={labelInput} onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && labelInput.trim()) { e.preventDefault(); addLabel(); } }}
              style={{ flex: 1 }} />
            <button className="vm-add-btn" onClick={addLabel} disabled={!labelInput.trim()}>+ Add</button>
          </div>
          {form.labels.length > 0 && (
            <div className="vm-tag-list" style={{ marginTop: 10 }}>
              {form.labels.map((l, idx) => (
                <span key={idx} className="vm-tag">{l}
                  <button className="vm-tag__rm" onClick={() => setF('labels', form.labels.filter((_, i) => i !== idx))}>×</button>
                </span>
              ))}
            </div>
          )}
          <p className="vm-hint">Up to 10 labels. Press Enter or comma to add.</p>
        </div>
      );
      default: return null;
    }
  };

  // ── Provisioning screen ──
  if (provisioning) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 420, textAlign: 'center', padding: '60px 24px' }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%', background: 'rgba(0,181,173,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
        }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-brand-teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            style={{ animation: 'spin 1.4s linear infinite' }}>
            <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 8px' }}>VPC is getting created</h2>
        <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', margin: '0 0 6px' }}>Coredge Cloud is creating your VPC</p>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>Please wait, this may take a while…</p>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'vpc' ? 'vpc' : path)}
        items={[{ label: 'Networking' }, { label: 'VPC', path: 'vpc' }, { label: 'Create VPC' }]}
      />
      <PageHeader
        icon={<NetworkSvg />}
        title="Create VPC"
        subtitle="Provision a new isolated private network for your resources"
        showBack onBack={() => onNavigate('vpc')}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status    = i === step ? 'active' : i < step ? 'completed' : 'pending';
              const toggleKey = 'labelsEnabled';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF(toggleKey, !form[toggleKey]); }}>
                        <div className={`vm-toggle${form[toggleKey] ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form[toggleKey] ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !form[toggleKey]
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStep(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><NetworkSvg /></div>
            <div>
              <h3 className="vm-summary__title">VPC Summary</h3>
              <p className="vm-summary__subtitle">Review your configuration</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isFormComplete || isCreating}
              onClick={handleCreate}>
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : '+ Create VPC'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── VPC Detail ────────────────────────────────────────────────────────────────
function VPCDetailPage({ vpcId, onNavigate }) {
  const vpc = SAMPLE_VPCS.find(v => v.id === vpcId) || SAMPLE_VPCS[0];
  const [activeTab,  setActiveTab]  = useState('overview');
  const [vpcCidrs,   setVpcCidrs]   = useState(() =>
    vpc.cidrs.map((c, i) => ({ id: `cidr-${i}`, cidr: c, type: vpc.cidrMethod, created: vpc.created }))
  );
  const [cidrToast,  setCidrToast]  = useState(null);

  const AUTO_CIDRS = ['10.0.1.0/24', '10.0.2.0/24', '10.0.3.0/24'];
  const handleAddCidr = () => {
    if (vpcCidrs.length >= 4) return;
    const generated = AUTO_CIDRS[vpcCidrs.length - 1] || '10.0.4.0/24';
    const newEntry   = { id: `cidr-${vpcCidrs.length}`, cidr: generated, type: 'Generated', created: 'just now' };
    setVpcCidrs(prev => [...prev, newEntry]);
    setCidrToast(`CIDR ${generated} added successfully.`);
    setTimeout(() => setCidrToast(null), 3000);
  };

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'subnets',  label: 'Subnets'  },
    { id: 'cidrs',    label: 'CIDRs'    },
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'vpc' ? 'vpc' : path)}
        items={[{ label: 'Networking' }, { label: 'VPC', path: 'vpc' }, { label: vpc.name }]}
      />

      {/* ── Header ── */}
      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon" style={{ color: '#6366F1', background: '#EEF2FF' }}>
            <NetworkSvg />
          </div>
          <div className="vm-dh__info">
            <div className="vm-dh__name-row">
              <h1 className="vm-dh__name">{vpc.name}</h1>
              <StatusBadge status={vpc.status === 'active' ? 'running' : 'pending'} />
              {vpc.labels.map(l => (
                <span key={l} className="vm-tag" style={{ fontSize: 11, padding: '1px 7px' }}>{l}</span>
              ))}
            </div>
            <div className="vm-dh__meta">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{vpc.cidr}</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{vpc.project}</span>
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--ghost"><EditIcon /> Edit</button>
          <button className="vm-dh__btn vm-dh__btn--danger"><TrashIcon /> Delete</button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="vm-dtabs">
        {TABS.map(t => (
          <button key={t.id} className={`vm-dtab${activeTab === t.id ? ' vm-dtab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}>{t.label}
          </button>
        ))}
      </div>

      <div className="vm-dtab-body">

        {/* ── Overview ── */}
        {activeTab === 'overview' && (
          <div className="vm-bento" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {/* Basic Details card */}
            <div className="vm-bento-card">
              <p className="vm-bento-eyebrow">Basic Details</p>
              <div className="vm-bento-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                {[
                  { k: 'Description',  v: vpc.description || '—' },
                  { k: 'Created',      v: vpc.created           },
                  { k: 'Last Updated', v: vpc.updatedAt         },
                ].map(({ k, v }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className="vm-bento-kv__val">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* IPv4 CIDR Block card */}
            <div className="vm-bento-card">
              <p className="vm-bento-eyebrow">IPv4 CIDR Block</p>
              <div className="vm-bento-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                {[
                  { k: 'CIDR',             v: vpc.cidrMethod        },
                  { k: 'IPv4 CIDR block',  v: vpc.cidr              },
                ].map(({ k, v }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className="vm-bento-kv__val" style={k === 'IPv4 CIDR block' ? { fontFamily: 'var(--font-mono)', fontSize: 13 } : {}}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Subnets ── */}
        {activeTab === 'subnets' && (
          <div className="vm-dtsec">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Button variant="primary" size="sm" icon={<PlusIcon />}
                onClick={() => onNavigate('create-subnet', vpc.id)}>
                Create Subnet
              </Button>
            </div>
            {vpc.subnets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-text-muted)' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ margin: '0 auto 12px', display: 'block', opacity: 0.35 }}>
                  <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
                </svg>
                <p style={{ fontSize: 14, fontWeight: 500, margin: 0 }}>No subnets yet</p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>Create a subnet to subdivide this VPC's IP range.</p>
              </div>
            ) : (
              <DataTable
                columns={[
                  { key: 'name',    label: 'Name',    render: s => (
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{s.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{s.id}</div>
                    </div>
                  )},
                  { key: 'vpc',   label: 'VPC',       width: '130px', render: s => <span style={{ fontSize: 12 }}>{s.vpc}</span> },
                  { key: 'az',    label: 'Availability Zone', width: '140px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.az}</span> },
                  { key: 'cidr',  label: 'IPv4 Subnet CIDR block', width: '160px', render: s => (
                    <span className="cell-mono" style={{ fontSize: 12 }}>{s.cidr}</span>
                  )},
                  { key: 'createdBy', label: 'Created by', width: '110px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.createdBy}</span> },
                  { key: 'labels', label: 'Labels', width: '120px', render: s => (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {s.labels.length ? s.labels.map(l => (
                        <span key={l} className="vm-tag" style={{ fontSize: 11, padding: '1px 7px' }}>{l}</span>
                      )) : <span className="cell-muted" style={{ fontSize: 12 }}>—</span>}
                    </div>
                  )},
                  { key: 'created',   label: 'Created',      width: '110px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.created}</span> },
                  { key: 'updatedAt', label: 'Last Updated',  width: '110px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.updatedAt}</span> },
                  { key: 'actions', label: '', width: '40px', render: () => (
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px 6px', borderRadius: 6 }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                      <DotsIcon />
                    </button>
                  )},
                ]}
                rows={vpc.subnets}
                onRowClick={s => onNavigate('subnet-detail', s.id)}
              />
            )}
          </div>
        )}

        {/* ── CIDRs ── */}
        {activeTab === 'cidrs' && (
          <div className="vm-dtsec">
            {cidrToast && (
              <div className="vm-toast vm-toast--success" style={{ marginBottom: 16 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                {cidrToast}
              </div>
            )}
            <div className="vm-cred-info" style={{ marginBottom: 16 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Please note that you can add up to 4 CIDRs to a VPC
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Button variant="primary" size="sm" icon={<PlusIcon />}
                onClick={handleAddCidr}
                disabled={vpcCidrs.length >= 4}>
                + Add CIDRs
              </Button>
            </div>
            <DataTable
              columns={[
                { key: 'cidr', label: 'CIDR', render: r => (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.cidr}</span>
                )},
                { key: 'type', label: 'Type', width: '140px', render: r => (
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11.5, fontWeight: 600, background: '#EFF6FF', color: '#3B82F6' }}>{r.type}</span>
                )},
                { key: 'created', label: 'Created', width: '130px', render: r => (
                  <span className="cell-muted" style={{ fontSize: 12 }}>{r.created}</span>
                )},
                { key: 'actions', label: '', width: '40px', render: () => (
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px 6px', borderRadius: 6 }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                    <DotsIcon />
                  </button>
                )},
              ]}
              rows={vpcCidrs}
            />
          </div>
        )}

      </div>
    </div>
  );
}

// ── Add CIDRs ─────────────────────────────────────────────────────────────────
function AddCIDRsPage({ vpcId, onNavigate }) {
  const vpc = SAMPLE_VPCS.find(v => v.id === vpcId) || SAMPLE_VPCS[0];
  const [cidrMethod,  setCidrMethod]  = useState('');
  const [cidrInput,   setCidrInput]   = useState('');
  const [staged,      setStaged]      = useState([]);
  const [isAdding,    setIsAdding]    = useState(false);
  const [toast,       setToast]       = useState(null);

  const calcIPs = cidr => {
    const match = cidr.match(/\/(\d+)$/);
    if (!match) return null;
    const prefix = parseInt(match[1], 10);
    if (prefix > 32 || prefix < 0) return null;
    return Math.pow(2, 32 - prefix) - 2;
  };
  const ipCount = cidrInput ? calcIPs(cidrInput) : null;

  const stageEntry = () => {
    const val = cidrMethod === 'generate' ? `auto-${Date.now()}` : cidrInput.trim();
    if (!val) return;
    setStaged(prev => [...prev, { cidr: val, type: cidrMethod === 'generate' ? 'Generated' : 'Manual' }]);
    setCidrInput('');
  };

  const handleAdd = () => {
    if (!staged.length || isAdding) return;
    setIsAdding(true);
    setTimeout(() => {
      setIsAdding(false);
      setToast({ type: 'success', msg: `${staged.length} CIDR(s) added to ${vpc.name}` });
      setTimeout(() => { setToast(null); onNavigate('vpc-detail', vpc.id); }, 2000);
    }, 1500);
  };

  const canStage = cidrMethod === 'generate' || (cidrMethod === 'manual' && cidrInput.trim());

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/')             onNavigate('dashboard');
          else if (path === 'vpc')      onNavigate('vpc');
          else if (path === 'vpc-back') onNavigate('vpc-detail', vpc.id);
          else                          onNavigate(path);
        }}
        items={[
          { label: 'Networking' },
          { label: 'VPC',       path: 'vpc'      },
          { label: vpc.name,    path: 'vpc-back'  },
          { label: 'Add CIDRs' },
        ]}
      />
      <PageHeader
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>}
        title="Add CIDRs"
        subtitle={`Adding CIDR blocks to VPC: ${vpc.name}`}
        showBack onBack={() => onNavigate('vpc-detail', vpc.id)}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            <div className="step-wizard__card step-wizard__card--active">
              <div className="step-wizard__header" style={{ cursor: 'default' }}>
                <div className="step-wizard__indicator">1</div>
                <div className="step-wizard__meta">
                  <span className="step-wizard__title">IPv4 CIDR Block</span>
                  <span className="step-wizard__subtitle">Define CIDR input method and enter the range</span>
                </div>
              </div>
              <div className="step-wizard__content">
                <div className="vm-step-body">
                  <div className="vm-form-grid">
                    <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                      <label className="vm-label">CIDR Input Method <span className="vm-req">*</span></label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                        {[
                          { value: 'manual',   label: 'Manual input',             hint: 'Enter a custom IPv4 CIDR block' },
                          { value: 'generate', label: 'Generate IPv4 CIDR block', hint: 'System auto-generates a CIDR block for you' },
                        ].map(opt => (
                          <label key={opt.value} style={{
                            display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', cursor: 'pointer',
                            border: `1px solid ${cidrMethod === opt.value ? 'var(--color-brand-teal)' : 'var(--color-border)'}`,
                            borderRadius: 8, background: cidrMethod === opt.value ? 'rgba(0,181,173,0.04)' : '#fff',
                            transition: 'border-color 200ms',
                          }}>
                            <input type="radio" name="addCidrMethod" value={opt.value}
                              checked={cidrMethod === opt.value}
                              onChange={() => { setCidrMethod(opt.value); setCidrInput(''); }}
                              style={{ marginTop: 2, accentColor: 'var(--color-brand-teal)' }} />
                            <div>
                              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-text-primary)' }}>{opt.label}</div>
                              <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{opt.hint}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                    {cidrMethod === 'manual' && (
                      <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                        <label className="vm-label">IPv4 CIDR <span className="vm-req">*</span></label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input className="vm-input" placeholder="e.g. 10.0.0.0/24" style={{ flex: 1 }}
                            value={cidrInput} onChange={e => setCidrInput(e.target.value)} />
                          <button className="vm-add-btn" onClick={stageEntry} disabled={!canStage}>Add</button>
                        </div>
                        {ipCount !== null && (
                          <span className="vm-field-hint" style={{ color: 'var(--color-brand-teal)', fontWeight: 500 }}>
                            {ipCount.toLocaleString()} IPs available
                          </span>
                        )}
                      </div>
                    )}
                    {cidrMethod === 'generate' && (
                      <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                        <button className="vm-add-btn" style={{ width: '100%' }} onClick={stageEntry}>
                          + Stage Generated CIDR
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Staged CIDRs */}
                  <div style={{ marginTop: 20 }}>
                    <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-muted)', marginBottom: 8 }}>Staged CIDRs</p>
                    {staged.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--color-text-muted)', border: '1px dashed var(--color-border)', borderRadius: 8 }}>
                        <p style={{ fontSize: 13, margin: 0 }}>No CIDRs staged yet</p>
                        <p style={{ fontSize: 12, marginTop: 4 }}>Add a CIDR above to stage it for submission.</p>
                      </div>
                    ) : (
                      <DataTable
                        columns={[
                          { key: 'cidr', label: 'CIDR', render: r => <span className="cell-mono" style={{ fontWeight: 600 }}>{r.cidr}</span> },
                          { key: 'type', label: 'Type', width: '100px', render: r => (
                            <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11.5, fontWeight: 600, background: '#EFF6FF', color: '#3B82F6' }}>{r.type}</span>
                          )},
                          { key: 'del', label: '', width: '40px', render: (_, i) => (
                            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '4px 6px', borderRadius: 4 }}
                              onClick={() => setStaged(prev => prev.filter((__, idx) => idx !== i))}>
                              <TrashIcon />
                            </button>
                          )},
                        ]}
                        rows={staged}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: action panel */}
        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
            </div>
            <div>
              <h3 className="vm-summary__title">CIDR Summary</h3>
              <p className="vm-summary__subtitle">For: {vpc.name}</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            <div className="vm-summary__row">
              <span className="vm-summary__key">Existing CIDRs</span>
              <span className="vm-summary__val">{vpc.cidrs.length} / 4</span>
            </div>
            <div className="vm-summary__row">
              <span className="vm-summary__key">Staged CIDRs</span>
              <span className={`vm-summary__val${staged.length === 0 ? ' vm-summary__val--empty' : ''}`}>{staged.length || '—'}</span>
            </div>
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${staged.length === 0 ? ' vm-summary__cta--disabled' : ''}${isAdding ? ' vm-summary__cta--loading' : ''}`}
              disabled={staged.length === 0 || isAdding}
              onClick={handleAdd}>
              {isAdding ? <><span className="vm-cta-spinner" /> Adding…</> : 'Add CIDRs'}
            </button>
            {staged.length === 0 && <p className="vm-summary__cta-hint">Stage at least one CIDR to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Create Subnet ─────────────────────────────────────────────────────────────
function CreateSubnetPage({ vpcId, onNavigate }) {
  const parentVpc = SAMPLE_VPCS.find(v => v.id === vpcId) || SAMPLE_VPCS[0];
  const [step,       setStep]       = useState(0);
  const [form,       setForm]       = useState({
    name: '', vpc: parentVpc.id, az: '', cidr: '',
    labelsEnabled: false, labels: [],
  });
  const [labelInput, setLabelInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [toast,      setToast]      = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addLabel = () => {
    const val = labelInput.trim().replace(/,+$/, '');
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };

  const selectedVpc = SAMPLE_VPCS.find(v => v.id === form.vpc);
  const isFormComplete = !!(form.name.trim() && form.vpc && form.az && form.cidr.trim());

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: `Subnet "${form.name}" created successfully.` });
      setTimeout(() => { setToast(null); onNavigate('vpc-detail', vpcId); }, 2000);
    }, 1800);
  };

  const AZ_OPTIONS = ['AZ 1', 'AZ 2', 'AZ 3'];
  const STEP_DEFS = [
    { title: 'Basic Details',    sub: 'Name, VPC and availability zone',    optional: false },
    { title: 'IPv4 CIDR Block',  sub: 'Define the subnet IP address range', optional: false },
    { title: 'Add Labels',       sub: 'Metadata tags for organisation',     optional: true  },
  ];

  const NetIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg>;
  const CidrIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
  const ZoneIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
  const LblIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;

  const SUMMARY = [
    { label: 'Name',                   value: form.name             || '—', icon: <NetIconSm />  },
    { label: 'VPC',                    value: selectedVpc?.name     || '—', icon: <NetIconSm />  },
    { label: 'Availability Zone',      value: form.az               || '—', icon: <ZoneIconSm /> },
    { label: 'IPv4 Subnet CIDR block', value: form.cidr             || '—', icon: <CidrIconSm /> },
    {
      label: 'Labels',
      value: form.labelsEnabled && form.labels.length
        ? form.labels.slice(0, 3).join(', ') + (form.labels.length > 3 ? ` +${form.labels.length - 3}` : '')
        : '—',
      icon: <LblIconSm />,
    },
  ];

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. default-01"
                value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">VPC <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.vpc} onChange={e => setF('vpc', e.target.value)}>
                <option value="">Select VPC</option>
                {SAMPLE_VPCS.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Availability Zone <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.az} onChange={e => setF('az', e.target.value)}>
                <option value="">Select availability zone</option>
                {AZ_OPTIONS.map(az => <option key={az} value={az}>{az}</option>)}
              </select>
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-cred-info" style={{ marginBottom: 16 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            The subnet CIDR must fall within the parent VPC's IP range and cannot be modified after creation.
          </div>
          <div className="vm-form-grid">
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">IPv4 Subnet CIDR block <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. 10.0.0.0/26"
                value={form.cidr} onChange={e => setF('cidr', e.target.value)} />
              {selectedVpc && (
                <span className="vm-field-hint">Must fall within VPC CIDR: <strong>{selectedVpc.cidr}</strong></span>
              )}
            </div>
          </div>
        </div>
      );
      case 2: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Add plain-text labels to categorise this subnet.</p>
          <div className="vm-label-row">
            <input className="vm-input" placeholder="e.g. public, team:network"
              value={labelInput} onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && labelInput.trim()) { e.preventDefault(); addLabel(); } }}
              style={{ flex: 1 }} />
            <button className="vm-add-btn" onClick={addLabel} disabled={!labelInput.trim()}>+ Add</button>
          </div>
          {form.labels.length > 0 && (
            <div className="vm-tag-list" style={{ marginTop: 10 }}>
              {form.labels.map((l, idx) => (
                <span key={idx} className="vm-tag">{l}
                  <button className="vm-tag__rm" onClick={() => setF('labels', form.labels.filter((_, i) => i !== idx))}>×</button>
                </span>
              ))}
            </div>
          )}
          <p className="vm-hint">Up to 10 labels. Press Enter or comma to add.</p>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/')             onNavigate('dashboard');
          else if (path === 'vpc')      onNavigate('vpc');
          else if (path === 'vpc-back') onNavigate('vpc-detail', parentVpc.id);
          else                          onNavigate(path);
        }}
        items={[
          { label: 'Networking' },
          { label: 'VPC',             path: 'vpc'      },
          { label: parentVpc.name,    path: 'vpc-back'  },
          { label: 'Create Subnet' },
        ]}
      />
      <PageHeader
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>}
        title="Create Subnet"
        subtitle={`Creating subnet for VPC: ${parentVpc.name}`}
        showBack onBack={() => onNavigate('vpc-detail', parentVpc.id)}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status    = i === step ? 'active' : i < step ? 'completed' : 'pending';
              const toggleKey = 'labelsEnabled';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF(toggleKey, !form[toggleKey]); }}>
                        <div className={`vm-toggle${form[toggleKey] ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form[toggleKey] ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !form[toggleKey]
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStep(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </div>
            <div>
              <h3 className="vm-summary__title">Subnet Summary</h3>
              <p className="vm-summary__subtitle">Review your configuration</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isFormComplete || isCreating}
              onClick={handleCreate}>
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Subnet'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Subnet Detail ─────────────────────────────────────────────────────────────
function SubnetDetailPage({ subnetId, onNavigate }) {
  // Search all VPCs for this subnet
  let subnet = null;
  let parentVpc = null;
  for (const v of SAMPLE_VPCS) {
    const s = v.subnets.find(s => s.id === subnetId);
    if (s) { subnet = s; parentVpc = v; break; }
  }
  if (!subnet) { subnet = SAMPLE_VPCS[0].subnets[0]; parentVpc = SAMPLE_VPCS[0]; }

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/')             onNavigate('dashboard');
          else if (path === 'vpc')      onNavigate('vpc');
          else if (path === 'vpc-back') onNavigate('vpc-detail', parentVpc.id);
          else                          onNavigate(path);
        }}
        items={[
          { label: 'Networking' },
          { label: 'VPC',          path: 'vpc'      },
          { label: parentVpc.name, path: 'vpc-back'  },
          { label: subnet.name },
        ]}
      />

      {/* ── Header ── */}
      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon" style={{ color: '#F59E0B', background: '#FFFBEB' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          </div>
          <div className="vm-dh__info">
            <div className="vm-dh__name-row">
              <h1 className="vm-dh__name">{subnet.name}</h1>
              <StatusBadge status={subnet.status === 'active' ? 'running' : 'pending'} />
              <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11.5, fontWeight: 600, background: '#EEF2FF', color: '#6366F1' }}>
                {parentVpc.name}
              </span>
              {subnet.labels.map(l => (
                <span key={l} className="vm-tag" style={{ fontSize: 11, padding: '1px 7px' }}>{l}</span>
              ))}
            </div>
            <div className="vm-dh__meta">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{subnet.cidr}</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{subnet.az}</span>
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--ghost"><EditIcon /> Edit</button>
          <button className="vm-dh__btn vm-dh__btn--danger"><TrashIcon /> Delete</button>
        </div>
      </div>

      {/* ── Bento grid ── */}
      <div className="vm-dtab-body">
        <div className="vm-bento" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <div className="vm-bento-card vm-bento-card--span2">
            <p className="vm-bento-eyebrow">Basic Details</p>
            <div className="vm-bento-kv-grid">
              {[
                { k: 'Availability Zone',       v: subnet.az         },
                { k: 'IPv4 VPC CIDR block',     v: subnet.vpcCidr    },
                { k: 'IPv4 Subnet CIDR block',  v: subnet.cidr       },
                { k: 'Created by',              v: subnet.createdBy  },
                { k: 'Created',                 v: subnet.created    },
                { k: 'Last Updated',            v: subnet.updatedAt  },
              ].map(({ k, v }) => (
                <div key={k} className="vm-bento-kv">
                  <span className="vm-bento-kv__label">{k}</span>
                  <span className="vm-bento-kv__val"
                    style={k.includes('CIDR') ? { fontFamily: 'var(--font-mono)', fontSize: 12.5 } : {}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Projects ─────────────────────────────────────────────────────────────────
function ProjectsPage({ onNavigate }) {
  return (
    <div>
      <Breadcrumb onNavigate={p => p === '/' ? onNavigate('dashboard') : onNavigate(p)} items={[{ label: 'Admin' }, { label: 'Projects' }]} />
      <PageHeader
        icon={<FolderSvg />}
        title="Projects"
        subtitle="Organisational units grouping your cloud resources"
        actions={<Button variant="primary" size="sm" icon={<PlusIcon />}>Create Project</Button>}
      />
      <div className="projects-grid">
        {SAMPLE_PROJECTS.map(p => (
          <div key={p.id} className="project-card">
            <div className="project-card__top">
              <div className="project-card__icon-row">
                <div className="project-card__icon"><FolderSvg /></div>
                <div>
                  <div className="project-card__name">{p.name}</div>
                  <div className="project-card__id">{p.id}</div>
                </div>
              </div>
              <StatusBadge status={p.status} />
            </div>
            <div className="project-card__stats">
              {[
                { val: p.vms, lbl: 'VMs',     color: '#3B82F6' },
                { val: p.volumes, lbl: 'Volumes', color: '#F59E0B' },
                { val: p.users, lbl: 'Users',   color: '#8B5CF6' },
              ].map(s => (
                <div key={s.lbl} className="project-card__stat">
                  <span style={{ color: s.color, display: 'flex' }}><ResourceIcon category={s.lbl} small /></span>
                  <span className="project-card__stat-val">{s.val}</span>
                  <span className="project-card__stat-lbl">{s.lbl}</span>
                </div>
              ))}
            </div>
            <div className="project-card__footer">
              <Button variant="secondary" size="sm" fullWidth>Open Project</Button>
              <Button variant="ghost"     size="sm" icon={<UsersIcon />}>Attach User</Button>
              <ActionMenu actions={[
                { label: 'Edit',   icon: <EditIcon /> },
                { label: 'Delete', icon: <TrashIcon />, danger: true },
              ]} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Monitoring ───────────────────────────────────────────────────────────────
function MonitoringPage({ onNavigate }) {
  // Simple inline SVG line charts
  const LineChart = ({ data, color, h = 80 }) => {
    const max = Math.max(...data), min = Math.min(...data), range = (max - min) || 1;
    const W = 400;
    const pts = data.map((v, i) => ({ x: (i / (data.length - 1)) * W, y: h - ((v - min) / range) * (h - 10) - 5 }));
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const area = `M 0 ${h} ${pts.map(p => `L ${p.x} ${p.y}`).join(' ')} L ${W} ${h} Z`;
    return (
      <svg width="100%" viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" style={{ display: 'block' }}>
        <defs>
          <linearGradient id={`cg${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#cg${color.slice(1)})`} />
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="4" fill={color} stroke="#fff" strokeWidth="2" />
      </svg>
    );
  };

  const metrics = [
    { label: 'CPU Utilisation',  unit: '%',     current: '62%',  color: '#3B82F6', data: [40,45,52,48,58,62,55,67,62,70,65,62] },
    { label: 'Memory Usage',     unit: '%',     current: '74%',  color: '#8B5CF6', data: [68,70,71,72,74,73,75,74,76,74,74,74] },
    { label: 'Network In',       unit: 'MiB/s', current: '18.2', color: '#10B981', data: [8,12,14,10,16,20,18,22,19,17,18,18] },
    { label: 'Disk IOps',        unit: 'ops/s', current: '342',  color: '#F59E0B', data: [200,220,280,310,290,320,350,340,360,342,342,342] },
  ];

  return (
    <div>
      <Breadcrumb onNavigate={p => p === '/' ? onNavigate('dashboard') : onNavigate(p)} items={[{ label: 'Monitoring' }]} />
      <PageHeader
        icon={<ActivitySvg />}
        title="Monitoring"
        subtitle="Real-time performance metrics for your resources"
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="ghost"    size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary"  size="sm" icon={<BellIcon />}>Create Alert</Button>
          </div>
        }
      />
      <div className="monitoring-filters">
        {[{ label: 'Resource', options: ['web-prod-01', 'db-primary-01', 'api-server-01'] }, { label: 'Time Range', options: ['Last 1h', 'Last 6h', 'Last 24h', 'Last 7d'] }].map(f => (
          <div key={f.label} className="monitoring-filter-row">
            <span className="monitoring-filter-label">{f.label}:</span>
            <select className="select-control" style={{ height: '34px' }}>
              {f.options.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        ))}
        <Button variant="primary" size="sm" style={{ marginLeft: 'auto' }}>Update</Button>
      </div>
      <div className="charts-grid">
        {metrics.map(m => (
          <div key={m.label} className="chart-card">
            <div className="chart-card__top">
              <div>
                <div className="chart-card__name">{m.label}</div>
                <div className="chart-card__sub">web-prod-01 · Last 1h</div>
              </div>
              <div className="chart-card__value" style={{ color: m.color }}>
                {m.current}<span className="chart-card__unit">{m.unit}</span>
              </div>
            </div>
            <LineChart data={m.data} color={m.color} />
            <div className="chart-card__axis">
              <span className="chart-card__axis-label">60 min ago</span>
              <span className="chart-card__axis-label">Now</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Metering ─────────────────────────────────────────────────────────────────
function MeteringPage({ onNavigate }) {
  const days = Array.from({ length: 27 }, (_, i) => i + 1);
  const vmData  = days.map(d => Math.max(0, 40 + Math.sin(d / 3) * 15 + d * 0.5));
  const stData  = days.map(d => 15 + d * 0.3 + Math.cos(d / 4) * 5);
  const forecast= Array.from({ length: 4 }, (_, i) => 60 + (i + 1) * 3);
  const maxVal  = Math.max(...vmData, ...stData, ...forecast) + 5;
  const BAR_H   = 110;
  const barW    = 10;

  return (
    <div>
      <Breadcrumb onNavigate={p => p === '/' ? onNavigate('dashboard') : onNavigate(p)} items={[{ label: 'Admin' }, { label: 'Metering' }]} />
      <PageHeader
        icon={<BarChartSvg />}
        title="Metering"
        subtitle="Resource consumption and cost tracking for the current project"
      />
      <div className="metering-summary">
        {[
          { label: 'Month-to-Date Cost', value: '$1,247.80', color: '#6C63FF', bg: '#F0EEFF' },
          { label: 'Virtual Machines',   value: '$892.40',   color: '#3B82F6', bg: '#EFF6FF' },
          { label: 'Block Storage',      value: '$355.40',   color: '#F59E0B', bg: '#FFFBEB' },
        ].map(c => (
          <div key={c.label} className="metering-card">
            <div className="metering-card__inner">
              <div className="metering-card__icon" style={{ background: c.bg, color: c.color }}>
                <DollarSvg />
              </div>
              <div>
                <div className="metering-card__label">{c.label}</div>
                <div className="metering-card__value">{c.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="metering-chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <p className="metering-chart-title">Daily Usage — March 2026</p>
            <p className="metering-chart-sub">Virtual Machine vs Block Storage consumption (USD)</p>
          </div>
          <div className="metering-legend">
            {[['VM', '#3B82F6'], ['Storage', '#F59E0B'], ['Forecast', '#CBD5E1']].map(([l, c]) => (
              <div key={l} className="metering-legend-item">
                <div className="metering-legend-dot" style={{ background: c }} />{l}
              </div>
            ))}
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <svg width={Math.max(days.length * 26 + forecast.length * 14, 600)} height={BAR_H + 28} style={{ display: 'block' }}>
            {days.map((d, i) => {
              const x = i * 26;
              const vmH = (vmData[i] / maxVal) * BAR_H;
              const stH = (stData[i] / maxVal) * BAR_H;
              return (
                <g key={d}>
                  <rect x={x} y={BAR_H - vmH} width={barW} height={vmH} rx="2" fill="#3B82F6" fillOpacity="0.8" />
                  <rect x={x + barW + 2} y={BAR_H - stH} width={barW} height={stH} rx="2" fill="#F59E0B" fillOpacity="0.8" />
                  {d % 5 === 0 && (
                    <text x={x + barW} y={BAR_H + 18} textAnchor="middle" fontSize="9" fill="#8FA3B1" fontFamily="Nunito,sans-serif">{d}</text>
                  )}
                </g>
              );
            })}
            {forecast.map((val, i) => {
              const x = days.length * 26 + i * 14;
              const fH = (val / maxVal) * BAR_H;
              return <rect key={i} x={x} y={BAR_H - fH} width={barW} height={fH} rx="2" fill="#CBD5E1" fillOpacity="0.65" />;
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}

// ─── Generic Empty State ──────────────────────────────────────────────────────
function GenericPage({ title, subtitle, icon, ctaLabel, onNavigate }) {
  return (
    <div className="generic-empty">
      <Breadcrumb onNavigate={p => p === '/' ? onNavigate?.('dashboard') : onNavigate?.(p)} items={[{ label: title }]} />
      <PageHeader
        icon={icon}
        title={title}
        subtitle={subtitle}
        actions={ctaLabel && <Button variant="primary" size="sm" icon={<PlusIcon />}>{ctaLabel}</Button>}
      />
      <EmptyState
        icon={icon}
        title={`No ${title} yet`}
        description={`You haven't created any ${title.toLowerCase()} in this project. Get started by clicking the button above.`}
        action={ctaLabel && <Button variant="primary" icon={<PlusIcon />}>{ctaLabel}</Button>}
      />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SVG ICON HELPERS
// ══════════════════════════════════════════════════════════════════════════════
const IC = { w: 18, h: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' };
const SM = { ...IC, width: 16, height: 16, strokeWidth: 1.75 };

function DashboardSvg()  { return <svg {...IC} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>; }
function ServerSvg()     { return <svg {...IC} viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>; }
function StorageSvg()    { return <svg {...IC} viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>; }
function NetworkSvg()    { return <svg {...IC} viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg>; }
function ShieldSvg()     { return <svg {...IC} viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>; }
function ActivitySvg()   { return <svg {...IC} viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>; }
function BarChartSvg()   { return <svg {...IC} viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>; }
function FolderSvg()     { return <svg {...IC} viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>; }
function ContainerSvg()  { return <svg {...IC} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M12 12v5M8 12v5M16 12v5"/></svg>; }
function DollarSvg()     { return <svg {...IC} viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>; }
function CpuSvg()        { return <svg {...IC} viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>; }

// Small inline icons for actions/buttons
function PlusIcon()      { return <svg {...SM} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function TrashIcon()     { return <svg {...SM} viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>; }
function EditIcon()      { return <svg {...SM} viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>; }
function RefreshIcon()   { return <svg {...SM} viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>; }
function SearchIcon()    { return <svg {...SM} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>; }
function FilterIcon()    { return <svg {...SM} viewBox="0 0 24 24"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>; }
function PlayIcon()      { return <svg {...SM} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>; }
function StopIcon()      { return <svg {...SM} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>; }
function CopyIcon()      { return <svg {...SM} viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>; }
function LinkIcon()      { return <svg {...SM} viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>; }
function ResizeIcon()    { return <svg {...SM} viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>; }
function DownloadIcon()  { return <svg {...SM} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>; }
function CheckIcon()     { return <svg {...SM} viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>; }
function DotsIcon()      { return <svg {...SM} viewBox="0 0 24 24"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>; }
function BranchIcon()    { return <svg {...SM} viewBox="0 0 24 24"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6"  cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>; }
function BellIcon()      { return <svg {...SM} viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }
function ChevronUpIcon() { return <svg {...SM} viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15"/></svg>; }
function UsersIcon()     { return <svg {...SM} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>; }

// Dashboard tile icons (20×20, slightly heavier stroke for icon-on-bg use)
const DSH = { width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
function DashVmIcon()      { return <svg {...DSH} viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><line x1="7" y1="10" x2="17" y2="10" strokeDasharray="2 2"/></svg>; }
function DashVolumeIcon()  { return <svg {...DSH} viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>; }
function DashK8sIcon()     { return <svg {...DSH} viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="3" r="1.5"/><circle cx="20.5" cy="7.5" r="1.5"/><circle cx="20.5" cy="16.5" r="1.5"/><circle cx="12" cy="21" r="1.5"/><circle cx="3.5" cy="16.5" r="1.5"/><circle cx="3.5" cy="7.5" r="1.5"/><line x1="12" y1="4.5" x2="12" y2="9"/><line x1="19.2" y1="8.3" x2="14.6" y2="10.7"/><line x1="19.2" y1="15.7" x2="14.6" y2="13.3"/><line x1="12" y1="19.5" x2="12" y2="15"/><line x1="4.8" y1="15.7" x2="9.4" y2="13.3"/><line x1="4.8" y1="8.3" x2="9.4" y2="10.7"/></svg>; }
function DashVpcIcon()     { return <svg {...DSH} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>; }
function DashSgIcon()      { return <svg {...DSH} viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>; }
function DashLbIcon()      { return <svg {...DSH} viewBox="0 0 24 24"><rect x="2" y="9" width="4" height="6" rx="1"/><rect x="10" y="4" width="4" height="6" rx="1"/><rect x="10" y="14" width="4" height="6" rx="1"/><rect x="18" y="9" width="4" height="6" rx="1"/><line x1="6" y1="12" x2="10" y2="7"/><line x1="6" y1="12" x2="10" y2="17"/><line x1="14" y1="7" x2="18" y2="12"/><line x1="14" y1="17" x2="18" y2="12"/></svg>; }
function DashDbIcon()      { return <svg {...DSH} viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4.03 3-9 3S3 13.66 3 12"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>; }
function DashObjIcon()     { return <svg {...DSH} viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/></svg>; }
function DashFileIcon()    { return <svg {...DSH} viewBox="0 0 24 24"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/></svg>; }
function DashDnsIcon()     { return <svg {...DSH} viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="4" rx="1"/><rect x="2" y="10" width="20" height="4" rx="1"/><rect x="2" y="17" width="20" height="4" rx="1"/><line x1="6" y1="5" x2="6.01" y2="5" strokeWidth="2.5"/><line x1="6" y1="12" x2="6.01" y2="12" strokeWidth="2.5"/><line x1="6" y1="19" x2="6.01" y2="19" strokeWidth="2.5"/></svg>; }
function DashMonitorIcon() { return <svg {...DSH} viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>; }
function DashBackupIcon()  { return <svg {...DSH} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M3 19h18"/></svg>; }
function DashProjectIcon() { return <svg {...DSH} viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>; }
function DashMeteringIcon(){ return <svg {...DSH} viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><path d="M2 20h20"/></svg>; }
function DashQuotaIcon()  { return <svg {...DSH} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>; }
function DashUsersIcon()  { return <svg {...DSH} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }

// Activity-type icon
function ActivityTypeIcon({ type }) {
  const p = { width: 13, height: 13, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (type === 'success') return <svg {...p} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>;
  if (type === 'warning') return <svg {...p} viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
  if (type === 'error')   return <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>;
  return <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
}

// Additional icons
function ExportIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>; }
function PrefsIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>; }
function DotsHIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>; }
function TagIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>; }
function WarningIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>; }
function InfoIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>; }
function EmptyBoxIcon() { return <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>; }

// Category icon for resource overview / project stats
function ResourceIcon({ category, small }) {
  const s = small ? 14 : 20;
  const p = { width: s, height: s, fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (category === 'Virtual Machines' || category === 'VMs') return <svg {...p} viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
  if (category === 'Volumes')   return <svg {...p} viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>;
  if (category === 'VPCs')      return <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg>;
  if (category === 'K8s Clusters') return <svg {...p} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>;
  if (category === 'Databases') return <svg {...p} viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4.03 3-9 3S3 13.66 3 12"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>;
  if (category === 'Alerts')    return <svg {...p} viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
  if (category === 'Users')     return <svg {...p} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>;
  return <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>;
}

// ══════════════════════════════════════════════════════════════════════════════
// VM DETAIL PAGE
// ══════════════════════════════════════════════════════════════════════════════

// Deterministic pseudo-random series (LCG seeded by vm id char + variant)
function makeMonitorData(n, base, variance, seed) {
  let s = (seed * 1664525 + 1013904223) & 0x7fffffff;
  const rand = () => { s = (s * 1664525 + 1013904223) & 0x7fffffff; return s / 0x7fffffff; };
  let val = base;
  return Array.from({ length: n }, () => {
    val = Math.max(5, Math.min(95, val + (rand() - 0.5) * variance * 2));
    return parseFloat(val.toFixed(1));
  });
}

function MonitorLineChart({ data, color, gradId, height = 100 }) {
  if (!data || data.length < 2) return null;
  const W = 600, H = height;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * W,
    H - (v / 100) * (H - 8) - 4,
  ]);
  const line = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [px, py] = pts[i - 1];
    const cx = (px + x) / 2;
    return `${acc} C${cx},${py} ${cx},${y} ${x},${y}`;
  }, '');
  const area = `${line} L${pts[pts.length - 1][0]},${H} L0,${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={height} preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={line} stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// ── Sub-tabs ──────────────────────────────────────────────────────────────────

function VMDetailOverview({ vm, detail }) {
  return (
    <div>
      {/* Overview heading + quick actions — matches Snapshots tab style */}
      <div className="vm-dtsec__hdr">
        <h3 className="vm-dtsec__title">Overview</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="vm-dh__btn vm-dh__btn--ghost">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="9" y1="12" x2="15" y2="12"/></svg>
            Add Volume
          </button>
          <button className="vm-dh__btn vm-dh__btn--ghost"><CopyIcon /> Snapshot</button>
          <button className="vm-dh__btn vm-dh__btn--ghost"><ResizeIcon /> Resize</button>
          <button className="vm-dh__btn vm-dh__btn--ghost"><RefreshIcon /> Reboot</button>
        </div>
      </div>

      <div className="vm-bento">
      {/* Row 1 col 1–2: General Info — spans 2 cols */}
      <div className="vm-bento-card vm-bento-card--span2">
        <p className="vm-bento-eyebrow">General Information</p>
        <div className="vm-bento-kv-grid">
          {[
            { k: 'Instance ID',     v: vm.id,                   mono: true },
            { k: 'Flavor',          v: vm.flavor },
            { k: 'Operating System',v: vm.os },
            { k: 'Key Pair',        v: detail.keyPair,          mono: true },
            { k: 'Security Group',  v: detail.securityGroup },
            { k: 'Created On',      v: vm.created },
            { k: 'Last Updated',    v: detail.updatedAt },
          ].map(({ k, v, mono }) => (
            <div key={k} className="vm-bento-kv">
              <span className="vm-bento-kv__label">{k}</span>
              <span className={`vm-bento-kv__val${mono ? ' vm-bento-kv__val--mono' : ''}`}>{v}</span>
            </div>
          ))}
        </div>
        {/* Description — labelled field */}
        <div className="vm-bento-kv" style={{ marginTop: 14 }}>
          <span className="vm-bento-kv__label">Description</span>
          <span className="vm-bento-kv__val" style={{ fontWeight: 400, color: 'var(--color-text-primary)', lineHeight: 1.6 }}>{detail.description}</span>
        </div>
      </div>

      {/* Row 1 col 3: Network */}
      <div className="vm-bento-card">
        <p className="vm-bento-eyebrow">Network</p>
        <div className="vm-bento-kv-col">
          {[
            { k: 'VPC',               v: vm.vpc },
            { k: 'Subnet',            v: detail.subnet,   mono: true },
            { k: 'Availability Zone', v: vm.zone,         mono: true },
            { k: 'Private IP',        v: vm.ip,           mono: true },
            { k: 'Public IP',         v: detail.publicIp, mono: true },
          ].map(({ k, v, mono }) => (
            <div key={k} className="vm-bento-kv">
              <span className="vm-bento-kv__label">{k}</span>
              <span className={`vm-bento-kv__val${mono ? ' vm-bento-kv__val--mono' : ''}`}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2 col 1: Specifications */}
      <div className="vm-bento-card">
        <p className="vm-bento-eyebrow">Specifications</p>
        <div className="vm-bento-specs">
          {[
            { abbr: 'CPU', label: 'vCPUs',     val: `${vm.vcpu} cores`,          color: '#6366F1', bg: '#EEF2FF' },
            { abbr: 'MEM', label: 'Memory',    val: vm.ram,                       color: '#10B981', bg: '#ECFDF5' },
            { abbr: 'DSK', label: 'Root Disk', val: `${detail.rootVolSize} GiB`, color: '#F59E0B', bg: '#FFFBEB' },
          ].map(s => (
            <div key={s.label} className="vm-bento-spec">
              <div className="vm-bento-spec__badge" style={{ background: s.bg, color: s.color }}>{s.abbr}</div>
              <div>
                <div className="vm-bento-spec__val">{s.val}</div>
                <div className="vm-bento-spec__sub">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2 col 2–3: Attached Volume — spans 2 cols, replaces Timeline */}
      <div className="vm-bento-card vm-bento-card--span2">
        <p className="vm-bento-eyebrow">Attached Volume</p>
        <div className="vm-bento-kv-grid">
          <div className="vm-bento-kv">
            <span className="vm-bento-kv__label">Volume Type</span>
            <span className="vm-bento-kv__val">{detail.volType}</span>
          </div>
          <div className="vm-bento-kv">
            <span className="vm-bento-kv__label">Root Volume Size</span>
            <span className="vm-bento-kv__val">{detail.rootVolSize} GiB</span>
          </div>
          <div className="vm-bento-kv">
            <span className="vm-bento-kv__label">Volume Status</span>
            <StatusBadge status="running" />
          </div>
          <div className="vm-bento-kv">
            <span className="vm-bento-kv__label">Bootable</span>
            <span className="vm-bento-kv__val" style={{ color: '#10B981', fontWeight: 600 }}>Yes</span>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

function VMDetailSnapshots({ snapshots }) {
  return (
    <div className="vm-dtsec">
      <div className="vm-dtsec__hdr">
        <h3 className="vm-dtsec__title">Snapshots</h3>
        <button className="vm-dh__btn vm-dh__btn--primary"><CopyIcon /> Take Snapshot</button>
      </div>
      <DataTable
        columns={[
          { key: 'name',    label: 'Name',        render: s => <div><div className="cell-name-primary">{s.name}</div><div className="cell-name-id">{s.id}</div></div> },
          { key: 'size',    label: 'Size',         width: '100px', render: s => <span className="cell-mono">{s.size}</span> },
          { key: 'status',  label: 'Status',       width: '120px', render: s => <StatusBadge status="running" /> },
          { key: 'desc',    label: 'Description',  render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.desc || '—'}</span> },
          { key: 'created', label: 'Created',      width: '130px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.created}</span> },
          { key: 'actions', label: '', width: '50px', render: () => (
            <ActionMenu actions={[
              { label: 'Restore VM',  icon: <RefreshIcon /> },
              { label: 'Download',    icon: <LinkIcon /> },
              { label: 'Delete',      icon: <TrashIcon />, danger: true },
            ]} />
          )},
        ]}
        rows={snapshots || []}
      />
    </div>
  );
}

function VMDetailStorage({ volumes }) {
  return (
    <div className="vm-dtsec">
      <div className="vm-dtsec__hdr">
        <h3 className="vm-dtsec__title">Attached Volumes</h3>
        <button className="vm-dh__btn vm-dh__btn--primary"><PlusIcon /> Attach Volume</button>
      </div>
      <DataTable
        columns={[
          { key: 'name',     label: 'Volume',    render: v => <div><div className="cell-name-primary">{v.name}</div><div className="cell-name-id">{v.id}</div></div> },
          { key: 'type',     label: 'Type',      render: v => <span className="vm-os-badge" style={{ background: '#F1F5F9', color: '#475569' }}>{v.type}</span> },
          { key: 'size',     label: 'Size',      width: '100px', render: v => <span className="cell-mono">{v.size}</span> },
          { key: 'device',   label: 'Device',    width: '110px', render: v => <span className="cell-mono" style={{ fontSize: 12 }}>{v.device}</span> },
          { key: 'bootable', label: 'Bootable',  width: '90px',  render: v => <span style={{ fontSize: 12, color: v.bootable ? '#10B981' : 'var(--color-text-muted)' }}>{v.bootable ? 'Yes' : 'No'}</span> },
          { key: 'status',   label: 'Status',    width: '120px', render: v => <StatusBadge status={v.status === 'attached' ? 'running' : 'stopped'} /> },
          { key: 'actions',  label: '', width: '50px', render: () => (
            <ActionMenu actions={[
              { label: 'Detach', icon: <LinkIcon /> },
              { label: 'Resize', icon: <ResizeIcon /> },
            ]} />
          )},
        ]}
        rows={volumes || []}
      />
    </div>
  );
}

function VMDetailNetwork({ networks }) {
  return (
    <div className="vm-dtsec">
      <div className="vm-dtsec__hdr">
        <h3 className="vm-dtsec__title">Attached Networks</h3>
        <button className="vm-dh__btn vm-dh__btn--primary"><PlusIcon /> Attach Network</button>
      </div>
      <DataTable
        columns={[
          { key: 'name',      label: 'Interface',         width: '90px',  render: n => <span className="cell-mono">{n.name}</span> },
          { key: 'type',      label: 'Type',              width: '100px', render: n => <span className="vm-os-badge" style={{ background: '#EFF6FF', color: '#3B82F6' }}>{n.type}</span> },
          { key: 'network',   label: 'Network / Subnet',  render: n => <span style={{ fontSize: 12.5 }}>{n.network}</span> },
          { key: 'ip',        label: 'IP Address',        width: '130px', render: n => <span className="cell-mono">{n.ip}</span> },
          { key: 'mac',       label: 'MAC Address',       width: '160px', render: n => <span className="cell-mono" style={{ fontSize: 11.5 }}>{n.mac}</span> },
          { key: 'bandwidth', label: 'Bandwidth',         width: '100px', render: n => <span style={{ fontSize: 12 }}>{n.bandwidth}</span> },
          { key: 'actions',   label: '', width: '50px', render: () => (
            <ActionMenu actions={[{ label: 'Detach', icon: <LinkIcon />, danger: true }]} />
          )},
        ]}
        rows={networks || []}
      />
    </div>
  );
}

function VMDetailPorts({ ports }) {
  return (
    <div className="vm-dtsec">
      <div className="vm-dtsec__hdr">
        <h3 className="vm-dtsec__title">IP Ports</h3>
        <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Managed via Security Group</span>
      </div>
      <DataTable
        columns={[
          { key: 'dir',      label: 'Direction',            width: '110px', render: p => <span className="vm-port-dir" data-dir={p.dir.toLowerCase()}>{p.dir}</span> },
          { key: 'protocol', label: 'Protocol',             width: '100px', render: p => <span className="cell-mono">{p.protocol}</span> },
          { key: 'range',    label: 'Port Range',           width: '120px', render: p => <span className="cell-mono">{p.range}</span> },
          { key: 'source',   label: 'Source / Destination', render: p => <span className="cell-mono" style={{ fontSize: 12 }}>{p.source}</span> },
          { key: 'desc',     label: 'Description',          render: p => <span className="cell-muted" style={{ fontSize: 12 }}>{p.desc}</span> },
        ]}
        rows={ports || []}
      />
    </div>
  );
}

function VMDetailConsole({ logs, vmName }) {
  return (
    <div className="vm-dtsec">
      <div className="vm-dtsec__hdr">
        <h3 className="vm-dtsec__title">Serial Console Output</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="vm-dh__btn vm-dh__btn--ghost"><RefreshIcon /> Refresh</button>
          <button className="vm-dh__btn vm-dh__btn--ghost"><DownloadIcon /> Download</button>
        </div>
      </div>
      <div className="vm-console-wrap">
        <div className="vm-console-toolbar">
          <span className="vm-console-dot vm-console-dot--red" />
          <span className="vm-console-dot vm-console-dot--yellow" />
          <span className="vm-console-dot vm-console-dot--green" />
          <span className="vm-console-titlebar">console@{vmName} — serial output (read-only)</span>
        </div>
        <div className="vm-console-body">
          {(logs || []).map((line, i) => (
            <div key={i} className="vm-console-line">
              <span className="vm-console-prompt">$</span>
              <span className={
                /error|ERROR|BLOCK/.test(line) ? 'vm-console-err' :
                /warn|WARN/.test(line) ? 'vm-console-warn' : ''
              }>{line}</span>
            </div>
          ))}
          <div className="vm-console-cursor">█</div>
        </div>
      </div>
    </div>
  );
}

const MONITOR_INTERVALS = ['15m', '30m', '1h', '3h', '6h', '12h', '24h'];
const MONITOR_PTS = { '15m': 30, '30m': 30, '1h': 60, '3h': 36, '6h': 36, '12h': 48, '24h': 48 };

function VMDetailMonitoring({ vm, interval, setInterval: setIv }) {
  const n    = MONITOR_PTS[interval] || 60;
  const seed = (vm.id.charCodeAt(vm.id.length - 1) || 1);
  const cpuD   = makeMonitorData(n, 35 + seed % 20, 10, seed);
  const memD   = makeMonitorData(n, 55 + seed % 15,  7, seed + 1);
  const netIn  = makeMonitorData(n, 20 + seed % 30, 16, seed + 2);
  const netOut = makeMonitorData(n, 15 + seed % 20, 12, seed + 3);
  const stat = arr => ({
    min: Math.min(...arr).toFixed(1),
    max: Math.max(...arr).toFixed(1),
    avg: (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1),
    cur: arr[arr.length - 1].toFixed(1),
  });
  const cs = stat(cpuD), ms = stat(memD), ni = stat(netIn), no = stat(netOut);

  const StatRow = ({ items }) => (
    <div className="vm-mchart-stats">
      {items.map(({ label, val, color }) => (
        <div key={label} className="vm-mchart-stat">
          <span>{label}</span>
          <strong style={color ? { color } : {}}>{val}</strong>
        </div>
      ))}
    </div>
  );

  return (
    <div className="vm-dtsec">
      <div className="vm-dtsec__hdr">
        <h3 className="vm-dtsec__title">Resource Monitoring</h3>
        <div className="vm-mintervals">
          {MONITOR_INTERVALS.map(iv => (
            <button key={iv} className={`vm-minterval${interval === iv ? ' vm-minterval--active' : ''}`} onClick={() => setIv(iv)}>{iv}</button>
          ))}
        </div>
      </div>

      <div className="vm-mgrid">
        {/* CPU */}
        <div className="vm-mchart-card">
          <div className="vm-mchart-hdr">
            <div>
              <div className="vm-mchart-title">CPU Utilisation</div>
              <div className="vm-mchart-sub">All vCPUs average</div>
            </div>
            <div className="vm-mchart-cur" style={{ color: '#6366F1' }}>{cs.cur}%</div>
          </div>
          <div className="vm-mchart-chart"><MonitorLineChart data={cpuD} color="#6366F1" gradId="g-cpu" height={100} /></div>
          <StatRow items={[{ label: 'MIN', val: `${cs.min}%` }, { label: 'AVG', val: `${cs.avg}%` }, { label: 'MAX', val: `${cs.max}%` }]} />
        </div>

        {/* Memory */}
        <div className="vm-mchart-card">
          <div className="vm-mchart-hdr">
            <div>
              <div className="vm-mchart-title">Memory Utilisation</div>
              <div className="vm-mchart-sub">RAM usage percentage</div>
            </div>
            <div className="vm-mchart-cur" style={{ color: '#10B981' }}>{ms.cur}%</div>
          </div>
          <div className="vm-mchart-chart"><MonitorLineChart data={memD} color="#10B981" gradId="g-mem" height={100} /></div>
          <StatRow items={[{ label: 'MIN', val: `${ms.min}%` }, { label: 'AVG', val: `${ms.avg}%` }, { label: 'MAX', val: `${ms.max}%` }]} />
        </div>

        {/* Network — full width */}
        <div className="vm-mchart-card vm-mchart-card--full">
          <div className="vm-mchart-hdr">
            <div>
              <div className="vm-mchart-title">Network Traffic</div>
              <div className="vm-mchart-sub">Inbound &amp; Outbound (Mbps)</div>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div className="vm-mchart-cur" style={{ color: '#3B82F6' }}>↓ {ni.cur} Mbps</div>
              <div className="vm-mchart-cur" style={{ color: '#F59E0B' }}>↑ {no.cur} Mbps</div>
            </div>
          </div>
          <div className="vm-mchart-chart" style={{ position: 'relative' }}>
            <MonitorLineChart data={netIn}  color="#3B82F6" gradId="g-netin"  height={100} />
            <div style={{ position: 'absolute', inset: 0, opacity: 0.65 }}>
              <MonitorLineChart data={netOut} color="#F59E0B" gradId="g-netout" height={100} />
            </div>
          </div>
          <StatRow items={[
            { label: 'IN AVG',   val: `${ni.avg} Mbps`, color: '#3B82F6' },
            { label: 'IN PEAK',  val: `${ni.max} Mbps`, color: '#3B82F6' },
            { label: 'OUT AVG',  val: `${no.avg} Mbps`, color: '#F59E0B' },
            { label: 'OUT PEAK', val: `${no.max} Mbps`, color: '#F59E0B' },
          ]} />
        </div>
      </div>
    </div>
  );
}

// ── Main detail page ──────────────────────────────────────────────────────────

function VMDetailPage({ vmId, onNavigate }) {
  const vm     = SAMPLE_VMS.find(v => v.id === vmId) || SAMPLE_VMS[0];
  const detail = { ...(VM_DETAIL_DATA[vm.id] || VM_DETAIL_DATA.default) };
  const [activeTab,  setActiveTab]  = useState('overview');
  const [monitorIv,  setMonitorIv]  = useState('1h');

  // Enrich description contextually
  detail.description =
    vm.name.includes('web')     ? 'Production web server hosting the customer-facing HTTP API. Configured with Nginx reverse proxy and PM2 process manager.' :
    vm.name.includes('db')      ? 'Database primary node running MySQL 8.0 with InnoDB. Configured with binary logging enabled for replication.' :
    vm.name.includes('api')     ? 'API gateway server handling routing and load balancing for internal microservices.' :
    vm.name.includes('bastion') ? 'Hardened bastion host providing secure SSH access to private network segments.' :
    vm.name.includes('staging') ? 'Staging compute worker for pre-production workload testing and CI pipelines.' :
                                  'Compute instance in the production environment.';

  const TABS = [
    { id: 'overview',   label: 'Overview' },
    { id: 'snapshots',  label: 'Snapshots' },
    { id: 'storage',    label: 'Storage' },
    { id: 'network',    label: 'Network' },
    { id: 'ports',      label: 'Ports' },
    { id: 'console',    label: 'Console Logs' },
    { id: 'monitoring', label: 'Monitoring' },
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Compute' }, { label: 'Virtual Machines', path: 'vms' }, { label: vm.name }]}
      />

      {/* ── Header ── */}
      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon">
            <ServerSvg />
          </div>
          <div className="vm-dh__info">
            <div className="vm-dh__name-row">
              <h1 className="vm-dh__name">{vm.name}</h1>
              <StatusBadge status={vm.status} />
            </div>
            <div className="vm-dh__meta">
              <span className="vm-dh__meta-id">{vm.id}</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{vm.flavor}</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{vm.zone}</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{vm.os}</span>
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--primary"><LinkIcon /> Launch Console</button>
          <ActionMenu actions={[
            { label: 'Shutoff',      icon: <StopIcon />,    danger: true, confirm: `Shut off "${vm.name}"? The VM will be powered down immediately.` },
            { label: 'Pause',        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> },
            { label: 'Reboot',       icon: <RefreshIcon />, confirm: `Reboot "${vm.name}"? The VM will restart gracefully.` },
            { label: 'Hard Reboot',  icon: <RefreshIcon />, danger: true, confirm: `Hard reboot "${vm.name}"? This forcefully restarts the VM and may cause data loss.` },
            { label: 'Suspend',      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0"/><path d="M9 8v8M15 8v8"/></svg>, confirm: `Suspend "${vm.name}"?` },
            { label: 'Lock',         icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> },
            { label: 'separator' },
            { label: 'Resize',        icon: <ResizeIcon /> },
            { label: 'Manage Labels', icon: <TagIcon /> },
            { label: 'separator' },
            { label: 'Take Snapshot',         icon: <CopyIcon />, confirm: `Take a snapshot of "${vm.name}"?` },
            { label: 'Attach Volume',          icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg> },
            { label: 'Attach Network',         icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg> },
            { label: 'Attach Security Group',  icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
            { label: 'separator' },
            { label: 'Console',      icon: <LinkIcon /> },
            { label: 'Console Logs', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg> },
            { label: 'separator' },
            { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `Delete "${vm.name}"? This will permanently destroy the VM and all locally attached ephemeral storage. This action cannot be undone.` },
          ]} />
        </div>
      </div>

      {/* ── Tab bar ── */}
      <div className="vm-dtabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`vm-dtab${activeTab === t.id ? ' vm-dtab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >{t.label}</button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="vm-dtab-body">
        {activeTab === 'overview'   && <VMDetailOverview   vm={vm} detail={detail} />}
        {activeTab === 'snapshots'  && <VMDetailSnapshots  snapshots={detail.snapshots} />}
        {activeTab === 'storage'    && <VMDetailStorage    volumes={detail.volumes} />}
        {activeTab === 'network'    && <VMDetailNetwork    networks={detail.networks} />}
        {activeTab === 'ports'      && <VMDetailPorts      ports={detail.ports} />}
        {activeTab === 'console'    && <VMDetailConsole    logs={detail.consoleLogs} vmName={vm.name} />}
        {activeTab === 'monitoring' && <VMDetailMonitoring vm={vm} interval={monitorIv} setInterval={setMonitorIv} />}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// AUTO SCALING GROUPS
// ══════════════════════════════════════════════════════════════════════════════

const SAMPLE_ASGS = [
  { id: 'asg-001', name: 'web-prod-asg',    status: 'active',   min: 2, max: 10, current: 4, flavor: 'c2.medium', zone: 'ap-south-1a', created: 'Mar 15, 2026', metric: 'Avg CPU', scaleUp: 70, scaleDown: 30 },
  { id: 'asg-002', name: 'api-scaling-grp', status: 'active',   min: 1, max:  8, current: 3, flavor: 'c4.medium', zone: 'ap-south-1b', created: 'Apr 02, 2026', metric: 'Avg CPU', scaleUp: 65, scaleDown: 25 },
  { id: 'asg-003', name: 'worker-asg',      status: 'inactive', min: 0, max:  5, current: 0, flavor: 'c2.small',  zone: 'ap-south-1a', created: 'Apr 10, 2026', metric: 'Avg CPU', scaleUp: 80, scaleDown: 20 },
  { id: 'asg-004', name: 'batch-proc-asg',  status: 'active',   min: 1, max: 20, current: 6, flavor: 'c8.xlarge', zone: 'ap-south-1c', created: 'Apr 14, 2026', metric: 'Avg CPU', scaleUp: 60, scaleDown: 30 },
];

function AutoScalingPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_ASGS.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.zone.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'name',    label: 'Name', render: a => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{a.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{a.zone}</div>
      </div>
    )},
    { key: 'status',  label: 'Status',  width: '110px', render: a => <StatusBadge status={a.status === 'active' ? 'running' : 'stopped'} /> },
    { key: 'current', label: 'Current', width: '90px',  render: a => (
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 600, color: 'var(--color-text-primary)' }}>{a.current}</span>
    )},
    { key: 'range',   label: 'Min / Max', width: '100px', render: a => (
      <span className="cell-mono">{a.min} – {a.max}</span>
    )},
    { key: 'flavor',  label: 'Flavor',   width: '110px', render: a => <span className="cell-mono">{a.flavor}</span> },
    { key: 'metric',  label: 'Metric',   width: '130px', render: a => (
      <span style={{ fontSize: 12 }}>
        {a.metric} <span style={{ color: '#10B981', fontWeight: 600 }}>↑{a.scaleUp}%</span>{' '}
        <span style={{ color: '#EF4444', fontWeight: 600 }}>↓{a.scaleDown}%</span>
      </span>
    )},
    { key: 'created', label: 'Created',  width: '120px', render: a => <span className="cell-muted" style={{ fontSize: 12 }}>{a.created}</span> },
    { key: 'actions', label: '', width: '40px', render: () => (
      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px 6px', borderRadius: 6 }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-1)'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}>
        <DotsIcon />
      </button>
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Compute' }, { label: 'Auto Scaling Groups' }]}
      />
      <PageHeader
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>}
        title="Auto Scaling Groups"
        subtitle="Automatically adjust compute capacity to maintain performance and minimise cost"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-asg')}>
              Create Auto Scaling Group
            </Button>
          </div>
        }
      />

      {/* Metrics */}
      <div className="vm-metric-row">
        {[
          { label: 'Total Groups',    val: SAMPLE_ASGS.length,                                          accent: '#6366F1', bg: '#EEF2FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg> },
          { label: 'Active',          val: SAMPLE_ASGS.filter(a => a.status === 'active').length,        accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Total Instances', val: SAMPLE_ASGS.reduce((s, a) => s + a.current, 0),              accent: '#3B82F6', bg: '#EFF6FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
          { label: 'Max Capacity',    val: SAMPLE_ASGS.reduce((s, a) => s + a.max, 0),                  accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="filter-bar">
        <div className="filter-bar__search">
          <span className="filter-bar__search-icon"><SearchIcon /></span>
          <input className="filter-bar__search-input" placeholder="Search by name or zone…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
        <span className="filter-bar__count">{filtered.length} of {SAMPLE_ASGS.length} groups</span>
      </div>

      <DataTable columns={columns} rows={filtered} />
    </div>
  );
}

// ─── Create Auto Scaling Group ────────────────────────────────────────────────
function CreateASGPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    // Section 1
    vpc: '', az: '', subnet: '',
    // Section 2
    name: '', stepSize: 1, minSize: 1, maxSize: 1,
    // Section 3
    interval: '5', metricType: 'avg-cpu', scaleUpVal: 60, scaleDownVal: 30,
    rules: [],
    // Section 4
    sourceType: 'public', os: '', version: '', snapshot: '',
    flavorType: '', flavor: '',
    volType: 'standard', rootVol: 100,
    // Section 5
    keyPair: '', secGroup: '',
    runcmdEnabled: false, runcmd: '',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [toast,      setToast]      = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const OS_LIST = [
    { id: 'ubuntu',  name: 'Ubuntu',  versions: ['22.04 LTS', '20.04 LTS'] },
    { id: 'windows', name: 'Windows', versions: ['Server 2022', 'Server 2019'] },
    { id: 'rhel',    name: 'RHEL',    versions: ['9.2', '8.8'] },
    { id: 'debian',  name: 'Debian',  versions: ['12 Bookworm', '11 Bullseye'] },
  ];
  const FLAVOR_TYPES = [
    { id: 'compute-dense', label: 'Compute Dense',  desc: 'High vCPU density for compute-heavy workloads' },
    { id: 'general',       label: 'General Purpose', desc: 'Balanced CPU and memory for most workloads' },
    { id: 'memory',        label: 'Memory Optimized',desc: 'High memory for databases and caches' },
  ];
  const FLAVORS = [
    { id: 'ccd.micro',  type: 'compute-dense', vcpu: 1,  ram: 1,   label: 'ccd.Micro' },
    { id: 'ccd.small',  type: 'compute-dense', vcpu: 2,  ram: 2,   label: 'ccd.Small' },
    { id: 'ccd.med',    type: 'compute-dense', vcpu: 2,  ram: 4,   label: 'ccd.Med'   },
    { id: 'c2.small',   type: 'general',       vcpu: 2,  ram: 4,   label: 'c2.small'  },
    { id: 'c4.medium',  type: 'general',       vcpu: 4,  ram: 8,   label: 'c4.medium' },
    { id: 'c8.xlarge',  type: 'memory',        vcpu: 8,  ram: 32,  label: 'c8.xlarge' },
    { id: 'm4.large',   type: 'memory',        vcpu: 4,  ram: 32,  label: 'm4.large'  },
  ];
  const METRIC_TYPES = [
    { id: 'avg-cpu',    label: 'Avg CPU Utilisation (%)' },
    { id: 'avg-mem',    label: 'Avg Memory Utilisation (%)' },
    { id: 'req-per-s',  label: 'Requests per Second' },
    { id: 'net-in',     label: 'Network In (Mbps)' },
  ];
  const VOL_TYPES = [
    { id: 'standard',     label: 'Standard Storage' },
    { id: 'ssd-nvme',     label: 'SSD NVMe Premium' },
    { id: 'ssd-standard', label: 'SSD Standard' },
  ];

  const selOS     = OS_LIST.find(o => o.id === form.os);
  const selFlavor = FLAVORS.find(f => f.id === form.flavor);

  const addRule = () => {
    if (!form.metricType) return;
    const rule = {
      id: Date.now(),
      metric: METRIC_TYPES.find(m => m.id === form.metricType)?.label || form.metricType,
      scaleUp: form.scaleUpVal,
      scaleDown: form.scaleDownVal,
    };
    setF('rules', [...form.rules, rule]);
  };
  const removeRule = id => setF('rules', form.rules.filter(r => r.id !== id));

  const isFormComplete = !!(
    form.vpc && form.az && form.subnet &&
    form.name &&
    form.metricType && (form.rules.length > 0 || (form.scaleUpVal && form.scaleDownVal)) &&
    (form.sourceType === 'snapshot' ? form.snapshot : (form.os && form.version)) &&
    form.flavor &&
    form.keyPair && form.secGroup
  );

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: `Auto Scaling Group "${form.name}" created successfully.` });
      setTimeout(() => setToast(null), 5000);
    }, 2000);
  };

  const STEP_DEFS = [
    { title: 'Network Details',  sub: 'VPC, availability zone & subnet'               },
    { title: 'Basic Details',    sub: 'Name, step size, and min / max boundaries'      },
    { title: 'Scaling Policy',   sub: 'Metrics, thresholds and scale triggers'         },
    { title: 'VM Template',      sub: 'Image, flavor and root volume configuration'    },
    { title: 'Access & Security',sub: 'Key pair, security group and init script'       },
  ];

  // ── Summary rows ──
  const imageVal = form.sourceType === 'snapshot'
    ? (form.snapshot || '—')
    : (selOS && form.version ? `${selOS.name} ${form.version}` : '—');

  const SUMMARY = [
    { label: 'VPC',               value: form.vpc      || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
    { label: 'Availability Zone', value: form.az       || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
    { label: 'Subnet',            value: form.subnet   || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg> },
    { label: 'Name',              value: form.name     || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/></svg> },
    { label: 'Min / Max',         value: form.name ? `${form.minSize} / ${form.maxSize}` : '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg> },
    { label: 'Step Size',         value: form.name ? String(form.stepSize) : '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> },
    { label: 'Scaling Interval',  value: form.interval ? `${form.interval} min` : '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
    { label: 'Metric Type',       value: METRIC_TYPES.find(m => m.id === form.metricType)?.label || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
    { label: 'Scale Up / Down',   value: form.metricType ? `${form.scaleUpVal}% / ${form.scaleDownVal}%` : '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/></svg> },
    { label: 'Image',             value: imageVal, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> },
    { label: 'Flavor',            value: selFlavor ? `${selFlavor.label} · ${selFlavor.vcpu}vCPU ${selFlavor.ram}GiB` : '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg> },
    { label: 'Root Volume',       value: `${form.rootVol} GiB`, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg> },
    { label: 'Key Pair',          value: form.keyPair  || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg> },
    { label: 'Security Group',    value: form.secGroup || '—', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
  ];

  const Counter = ({ value, onChange, min = 0, max = 999 }) => (
    <div className="vm-counter">
      <button className="vm-counter__btn" onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <span className="vm-counter__val">{value}</span>
      <button className="vm-counter__btn" onClick={() => onChange(Math.min(max, value + 1))}>+</button>
    </div>
  );

  const renderSection = i => {
    switch (i) {
      // ── Section 1: Network Details ──────────────────────────────────────────
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">VPC <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.vpc} onChange={e => setF('vpc', e.target.value)}>
                <option value="">Select VPC</option>
                {['vpc-prod-main', 'vpc-dev-network', 'vpc-staging'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Availability Zone <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.az} onChange={e => setF('az', e.target.value)}>
                <option value="">Select zone</option>
                {['ap-south-1a', 'ap-south-1b', 'ap-south-1c'].map(z => <option key={z}>{z}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Subnet <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.subnet} onChange={e => setF('subnet', e.target.value)}>
                <option value="">Select subnet</option>
                {['subnet-pub-01 (10.0.1.0/24)', 'subnet-priv-01 (10.0.2.0/24)', 'subnet-priv-02 (10.0.3.0/24)'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
      );

      // ── Section 2: Basic Details ────────────────────────────────────────────
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. web-prod-asg"
                value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Step Size <span className="vm-req">*</span></label>
              <Counter value={form.stepSize} onChange={v => setF('stepSize', v)} min={1} max={20} />
              <span className="vm-field-hint">Instances added or removed per scaling event.</span>
            </div>
            <div className="vm-field">
              <label className="vm-label">Minimum Size <span className="vm-req">*</span></label>
              <Counter value={form.minSize} onChange={v => setF('minSize', Math.min(v, form.maxSize))} min={0} max={100} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Maximum Size <span className="vm-req">*</span></label>
              <Counter value={form.maxSize} onChange={v => setF('maxSize', Math.max(v, form.minSize))} min={1} max={100} />
            </div>
          </div>
        </div>
      );

      // ── Section 3: Scaling Policy ───────────────────────────────────────────
      case 2: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Scaling Interval <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.interval} onChange={e => setF('interval', e.target.value)}>
                {['1', '2', '5', '10', '15', '30'].map(v => (
                  <option key={v} value={v}>{v} min</option>
                ))}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Metric Type <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.metricType} onChange={e => setF('metricType', e.target.value)}>
                <option value="">Select metric</option>
                {METRIC_TYPES.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Scale Up Value <span className="vm-req">*</span></label>
              <Counter value={form.scaleUpVal} onChange={v => setF('scaleUpVal', Math.max(form.scaleDownVal + 1, v))} min={1} max={100} />
              <span className="vm-field-hint">Trigger upscale above this threshold.</span>
            </div>
            <div className="vm-field">
              <label className="vm-label">Scale Down Value <span className="vm-req">*</span></label>
              <Counter value={form.scaleDownVal} onChange={v => setF('scaleDownVal', Math.min(form.scaleUpVal - 1, v))} min={0} max={99} />
              <span className="vm-field-hint">Trigger downscale below this threshold.</span>
            </div>
          </div>

          {/* Add Rule */}
          <div style={{ marginTop: 20 }}>
            <button className="vm-dh__btn vm-dh__btn--primary" style={{ fontSize: 13 }}
              onClick={addRule} disabled={!form.metricType}>
              <PlusIcon /> Add Rule
            </button>
          </div>

          {/* Rules table */}
          {form.rules.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <p className="vm-label" style={{ marginBottom: 8 }}>Rules <span style={{ fontWeight: 400, color: 'var(--color-text-muted)', textTransform: 'none', letterSpacing: 0 }}>— any rule triggers scaling</span></p>
              <div className="data-table-wrap">
                <table className="data-table" style={{ fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th className="data-table__th">Metric Type</th>
                      <th className="data-table__th" style={{ width: 120 }}>Scale Up Value</th>
                      <th className="data-table__th" style={{ width: 130 }}>Scale Down Value</th>
                      <th className="data-table__th" style={{ width: 40 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.rules.map(r => (
                      <tr key={r.id}>
                        <td className="data-table__td">{r.metric}</td>
                        <td className="data-table__td"><span style={{ color: '#10B981', fontWeight: 600 }}>{r.scaleUp}</span></td>
                        <td className="data-table__td"><span style={{ color: '#EF4444', fontWeight: 600 }}>{r.scaleDown}</span></td>
                        <td className="data-table__td">
                          <button onClick={() => removeRule(r.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-error)', padding: '2px 6px', borderRadius: 4, fontSize: 14, lineHeight: 1 }}>×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      );

      // ── Section 4: VM Template ──────────────────────────────────────────────
      case 3: return (
        <div className="vm-step-body">
          {/* Image */}
          <p className="vm-step-section-label">Image</p>
          <div className="vm-radio-group" style={{ marginBottom: 16 }}>
            {[
              { id: 'public',   label: 'Public Image',   desc: 'Use a standard operating system image' },
              { id: 'snapshot', label: 'Snapshot Image', desc: 'Restore from an existing VM snapshot'  },
            ].map(t => (
              <label key={t.id} className={`vm-radio-card${form.sourceType === t.id ? ' vm-radio-card--active' : ''}`}>
                <input type="radio" name="asg-sourceType" value={t.id} checked={form.sourceType === t.id}
                  onChange={() => { setF('sourceType', t.id); setF('os', ''); setF('version', ''); setF('snapshot', ''); }}
                  className="vm-radio-card__input" />
                <span className="vm-radio-card__radio" />
                <div>
                  <span className="vm-radio-card__label">{t.label}</span>
                  <span className="vm-radio-card__desc">{t.desc}</span>
                </div>
              </label>
            ))}
          </div>

          {form.sourceType === 'public' ? (
            <div className="vm-form-grid">
              <div className="vm-field">
                <label className="vm-label">Operating System <span className="vm-req">*</span></label>
                <select className="vm-select" value={form.os} onChange={e => { setF('os', e.target.value); setF('version', ''); }}>
                  <option value="">Select OS</option>
                  {OS_LIST.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
              <div className="vm-field">
                <label className="vm-label">Version <span className="vm-req">*</span></label>
                <select className="vm-select" value={form.version} disabled={!form.os}
                  onChange={e => setF('version', e.target.value)}>
                  <option value="">Select version</option>
                  {(selOS?.versions || []).map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
          ) : (
            <div className="vm-field">
              <label className="vm-label">Snapshot <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.snapshot} onChange={e => setF('snapshot', e.target.value)}>
                <option value="">Select snapshot</option>
                {SAMPLE_SNAPSHOTS.map(s => <option key={s.id} value={s.name}>{s.name} ({s.vmName})</option>)}
              </select>
            </div>
          )}

          {/* Specifications */}
          <p className="vm-step-section-label" style={{ marginTop: 20 }}>Specifications</p>
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Type <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.flavorType}
                onChange={e => { setF('flavorType', e.target.value); setF('flavor', ''); }}>
                <option value="">Select type</option>
                {FLAVOR_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
              {form.flavorType && <span className="vm-field-hint">{FLAVOR_TYPES.find(t => t.id === form.flavorType)?.desc}</span>}
            </div>
            <div className="vm-field">
              <label className="vm-label">Flavor <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.flavor} disabled={!form.flavorType}
                onChange={e => setF('flavor', e.target.value)}>
                <option value="">Select flavor</option>
                {FLAVORS.filter(f => f.type === form.flavorType).map(f => (
                  <option key={f.id} value={f.id}>{f.label} — vCPU: {f.vcpu}, RAM: {f.ram} GiB</option>
                ))}
              </select>
            </div>
          </div>

          {/* Root Volume */}
          <p className="vm-step-section-label" style={{ marginTop: 20 }}>Root Volume</p>
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Volume Type <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.volType} onChange={e => setF('volType', e.target.value)}>
                {VOL_TYPES.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Root Volume (GiB)</label>
              <Counter value={form.rootVol} onChange={v => setF('rootVol', v)} min={20} max={2000} />
            </div>
          </div>
        </div>
      );

      // ── Section 5: Access & Security ────────────────────────────────────────
      case 4: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Key Pairs <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.keyPair} onChange={e => setF('keyPair', e.target.value)}>
                <option value="">Select key pair</option>
                {['kp-john-mbp', 'kp-sarah-laptop', 'kp-deploy-ci', 'kp-admin-prod'].map(k => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Security Groups <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.secGroup} onChange={e => setF('secGroup', e.target.value)}>
                <option value="">Select security group</option>
                {['sg-web-prod', 'sg-api-internal', 'sg-db-private', 'sg-default'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {/* runcmd toggle */}
          <div className="vm-field" style={{ marginTop: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
              <div className={`vm-toggle${form.runcmdEnabled ? ' vm-toggle--on' : ''}`}
                onClick={() => setF('runcmdEnabled', !form.runcmdEnabled)}>
                <div className="vm-toggle__thumb" />
              </div>
              <span className="vm-label" style={{ margin: 0 }}>Add runcmd Initialisation Script</span>
            </label>
          </div>
          {form.runcmdEnabled && (
            <div className="vm-field" style={{ marginTop: 12 }}>
              <label className="vm-label">Script <span className="vm-opt">(runs via cloud-init runcmd)</span></label>
              <textarea className="vm-textarea vm-textarea--code" rows={7}
                placeholder={"- apt-get update -y\n- apt-get install -y nginx\n- systemctl start nginx"}
                value={form.runcmd} onChange={e => setF('runcmd', e.target.value)} />
            </div>
          )}
        </div>
      );

      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'auto-scaling' ? 'auto-scaling' : path)}
        items={[{ label: 'Compute' }, { label: 'Auto Scaling Groups', path: 'auto-scaling' }, { label: 'Create Auto Scaling Group' }]}
      />
      <PageHeader
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>}
        title="Create Auto Scaling Group"
        subtitle="Define scaling rules, VM template and network to automate capacity management"
        showBack
        onBack={() => onNavigate('auto-scaling')}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">
                      {status === 'completed' ? '✓' : i + 1}
                    </div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 'auto', flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {renderSection(i)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Configuration Summary */}
        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>
              </svg>
            </div>
            <div>
              <h3 className="vm-summary__title">Configuration Summary</h3>
              <p className="vm-summary__subtitle">Review your scaling group details</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              onClick={handleCreate} disabled={!isFormComplete || isCreating}
            >
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Auto Scaling Group'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// VM SNAPSHOTS
// ══════════════════════════════════════════════════════════════════════════════

const SAMPLE_SNAPSHOTS = [
  { id: 'snap-001', name: 'pre-upgrade-snapshot',  vmName: 'web-prod-01', vmId: 'vm-001', size: '52 GiB', status: 'available', created: 'Apr 09, 2026', labels: ['production', 'web'],    desc: 'Before kernel upgrade to 6.5' },
  { id: 'snap-002', name: 'weekly-backup-2026-03', vmName: 'web-prod-02', vmId: 'vm-002', size: '50 GiB', status: 'available', created: 'Mar 31, 2026', labels: ['backup', 'automated'],  desc: 'Automated weekly snapshot' },
  { id: 'snap-003', name: 'db-node-pre-migration', vmName: 'db-primary',  vmId: 'vm-003', size: '80 GiB', status: 'available', created: 'Apr 12, 2026', labels: ['database', 'migration'], desc: 'Before DB migration to new schema' },
  { id: 'snap-004', name: 'api-stage-checkpoint',  vmName: 'api-server',  vmId: 'vm-004', size: '30 GiB', status: 'pending',   created: 'Apr 18, 2026', labels: [],                       desc: '' },
  { id: 'snap-005', name: 'k8s-worker-baseline',   vmName: 'k8s-node-01', vmId: 'vm-005', size: '100 GiB',status: 'available', created: 'Apr 15, 2026', labels: ['k8s', 'baseline'],       desc: 'Clean state before cluster join' },
];

function VMSnapshotsPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_SNAPSHOTS.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.vmName.toLowerCase().includes(search.toLowerCase())
  );
  const totalSize = SAMPLE_SNAPSHOTS.reduce((acc, s) => acc + parseInt(s.size), 0);

  const columns = [
    { key: 'name',    label: 'Snapshot Name', render: s => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{s.name}</div>
        {s.desc && <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{s.desc}</div>}
      </div>
    )},
    { key: 'vmName',  label: 'Virtual Machine', width: '140px', render: s => (
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
        <span style={{ fontSize: 12.5 }}>{s.vmName}</span>
      </span>
    )},
    { key: 'size',    label: 'Size',    width: '90px',  render: s => <span className="cell-mono">{s.size}</span> },
    { key: 'labels',  label: 'Labels',  width: '180px', render: s => (
      s.labels.length
        ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {s.labels.map(l => <span key={l} className="vm-tag" style={{ margin: 0 }}>{l}</span>)}
          </div>
        : <span className="cell-muted">—</span>
    )},
    { key: 'created', label: 'Created', width: '120px', render: s => <span className="cell-muted" style={{ fontSize: 12 }}>{s.created}</span> },
    { key: 'actions', label: '', width: '50px', render: s => (
      <ActionMenu actions={[
        { label: 'Edit',   icon: <EditIcon /> },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `You are about to delete '${s.name}'. This action cannot be undone.` },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Compute' }, { label: 'VM Snapshots' }]}
      />
      <PageHeader
        icon={<CopyIcon />}
        title="VM Snapshots"
        subtitle="Point-in-time copies of virtual machines for backup and recovery"
        actions={
          <Button variant="primary" icon={<PlusIcon />} onClick={() => onNavigate('create-snapshot')}>
            Create Snapshot
          </Button>
        }
      />

      {/* Metrics */}
      <div className="vm-metric-row">
        {[
          { label: 'Total Snapshots', val: SAMPLE_SNAPSHOTS.length,                                            accent: '#6366F1', bg: '#EEF2FF', icon: <CopyIcon /> },
          { label: 'Available',       val: SAMPLE_SNAPSHOTS.filter(s => s.status === 'available').length,      accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Pending',         val: SAMPLE_SNAPSHOTS.filter(s => s.status === 'pending').length,        accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
          { label: 'Total Size',      val: `${totalSize} GiB`,                                                 accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input
              className="filter-bar__search-input"
              placeholder="Search by name or virtual machine…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_SNAPSHOTS.length} snapshots</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </div>
  );
}

// ─── Create VM Snapshot ───────────────────────────────────────────────────────
function CreateSnapshotPage({ onNavigate }) {
  const [step,        setStep]       = useState(0);
  const [form,        setForm]       = useState({ name: '', vmId: '', labelsEnabled: false, labels: [] });
  const [labelInput,  setLabelInput] = useState('');
  const [isCreating,  setIsCreating] = useState(false);
  const [toast,       setToast]      = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const selVM = SAMPLE_VMS.find(v => v.id === form.vmId);

  const addLabel = () => {
    const val = labelInput.trim().replace(/,+$/, '');
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };

  const isFormComplete = !!(form.name.trim() && form.vmId);

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: `Snapshot "${form.name}" is being created.` });
      setTimeout(() => setToast(null), 5000);
    }, 2000);
  };

  const STEP_DEFS = [
    { title: 'Snapshot Details', sub: 'Name and source virtual machine', optional: false },
    { title: 'Add Labels',       sub: 'Metadata tags for organisation',  optional: true  },
  ];

  /* ─── Icon for summary rows ─── */
  const SnapIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
  const VmIcon    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
  const LabelIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;

  const SUMMARY = [
    { label: 'Snapshot Name',    value: form.name    || '—', icon: <SnapIcon /> },
    { label: 'Virtual Machine',  value: selVM ? selVM.name : '—', icon: <VmIcon /> },
    { label: 'Labels',           value: form.labelsEnabled && form.labels.length
        ? form.labels.slice(0, 3).join(', ') + (form.labels.length > 3 ? ` +${form.labels.length - 3}` : '')
        : '—', icon: <LabelIcon /> },
  ];

  const renderStepContent = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Snapshot Name <span className="vm-req">*</span></label>
              <input
                className="vm-input"
                placeholder="e.g. pre-upgrade-snapshot"
                value={form.name}
                onChange={e => setF('name', e.target.value)}
              />
              <span className="vm-field-hint">Use lowercase letters, numbers and hyphens only.</span>
            </div>
            <div className="vm-field">
              <label className="vm-label">Virtual Machine <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.vmId} onChange={e => setF('vmId', e.target.value)}>
                <option value="">Select a virtual machine</option>
                {SAMPLE_VMS.map(v => (
                  <option key={v.id} value={v.id}>{v.name} — {v.flavor} · {v.os}</option>
                ))}
              </select>
            </div>
          </div>
          {selVM && (
            <div className="vm-cred-info" style={{ marginTop: 14 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Snapshotting <strong>{selVM.name}</strong> — {selVM.flavor}, {selVM.os}, Zone {selVM.zone}. The VM will remain running during capture.
            </div>
          )}
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Add plain-text labels to categorise this snapshot for billing and filtering.</p>
          <div className="vm-label-row">
            <input
              className="vm-input"
              placeholder="e.g. production, backup, team:ops"
              value={labelInput}
              onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && labelInput.trim()) { e.preventDefault(); addLabel(); } }}
              style={{ flex: 1 }}
            />
            <button className="vm-add-btn" onClick={addLabel} disabled={!labelInput.trim()}>+ Add</button>
          </div>
          {form.labels.length > 0 && (
            <div className="vm-tag-list" style={{ marginTop: 10 }}>
              {form.labels.map((l, i) => (
                <span key={i} className="vm-tag">
                  {l}
                  <button className="vm-tag__rm" onClick={() => setF('labels', form.labels.filter((_, idx) => idx !== i))}>×</button>
                </span>
              ))}
            </div>
          )}
          <p className="vm-hint">Up to 10 labels. Press Enter or comma to add.</p>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'vm-snapshots' ? 'vm-snapshots' : path)}
        items={[{ label: 'Compute' }, { label: 'VM Snapshots', path: 'vm-snapshots' }, { label: 'Create Snapshot' }]}
      />
      <PageHeader
        icon={<CopyIcon />}
        title="Create VM Snapshot"
        subtitle="Capture a point-in-time copy of a virtual machine"
        showBack
        onBack={() => onNavigate('vm-snapshots')}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status    = i === step ? 'active' : i < step ? 'completed' : 'pending';
              const toggleKey = 'labelsEnabled';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">
                      {status === 'completed' ? '✓' : i + 1}
                    </div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF(toggleKey, !form[toggleKey]); }}>
                        <div className={`vm-toggle${form[toggleKey] ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form[toggleKey] ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !form[toggleKey]
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStepContent(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Configuration Summary */}
        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon">
              <CopyIcon />
            </div>
            <div>
              <h3 className="vm-summary__title">Snapshot Summary</h3>
              <p className="vm-summary__subtitle">Review your snapshot configuration</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              onClick={handleCreate}
              disabled={!isFormComplete || isCreating}
            >
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Snapshot'}
            </button>
            {!isFormComplete && (
              <p className="vm-summary__cta-hint">Fill all required fields to enable</p>
            )}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// OBJECT STORAGE
// ══════════════════════════════════════════════════════════════════════════════

const SAMPLE_BUCKETS = [
  {
    id: 'bkt-001', name: 'prod-assets', status: 'ready',
    size: 500, used: 142, versioning: true, warm: true,
    replType: 'local', az: 'AZ 1', created: '2 days ago', policy: 'Private',
    endpoint: 'http://10.13.38.151:10443',
    objects: [
      { name: 'shareddisk.ps1',   size: '26 KB',  modified: '4 days ago' },
      { name: 'config.json',      size: '4 KB',   modified: '1 day ago'  },
      { name: 'backup-2026.tar',  size: '1.2 GB', modified: '5 days ago' },
    ],
    accessKeys: [
      { key: '41BHGAPOLGHB127091543', status: 'active', expiry: '30th April, 2026 at 10:49 PM' },
      { key: 'K92PLMNXQ0047832765',   status: 'active', expiry: '15th May, 2026 at 08:00 AM'   },
    ],
  },
  {
    id: 'bkt-002', name: 'backup-store', status: 'ready',
    size: 1000, used: 380, versioning: false, warm: false,
    replType: 'replicated-region', az: 'AZ 1', created: '60 days ago', policy: 'Private',
    endpoint: 'http://10.13.38.152:10443',
    objects: [
      { name: 'db-dump-2026-03.sql', size: '850 MB', modified: '10 days ago' },
      { name: 'logs-march.zip',      size: '220 MB', modified: '7 days ago'  },
    ],
    accessKeys: [
      { key: 'B77QRST0912UVWX345678', status: 'active', expiry: '1st June, 2026 at 12:00 AM' },
    ],
  },
  {
    id: 'bkt-003', name: 'logs-archive', status: 'ready',
    size: 200, used: 28, versioning: true, warm: false,
    replType: 'local', az: 'AZ 2', created: '20 days ago', policy: 'Public',
    endpoint: 'http://10.13.38.153:10443',
    objects: [
      { name: 'app.log',   size: '14 MB', modified: '1 hour ago'  },
      { name: 'error.log', size: '3 MB',  modified: '30 mins ago' },
    ],
    accessKeys: [],
  },
  {
    id: 'bkt-004', name: 'media-uploads', status: 'pending',
    size: 300, used: 0, versioning: true, warm: true,
    replType: 'replicated-cross', az: 'AZ 1', created: '3 days ago', policy: 'Private',
    endpoint: 'http://10.13.38.154:10443',
    objects: [],
    accessKeys: [],
  },
];

const REPL_LABELS = {
  'local':              'Local',
  'replicated-region':  'Replicated within region',
  'replicated-cross':   'Replicated across region',
};

// ── Access Key Modal ──────────────────────────────────────────────────────────
function AccessKeyModal({ bucketName, onClose }) {
  const accessKey = '41BHGAPOLGHB' + Math.random().toString(36).slice(2,10).toUpperCase();
  const secretKey = 'sK' + Math.random().toString(36).slice(2,18).toUpperCase() + Math.random().toString(36).slice(2,10).toUpperCase();
  const url       = 'http://10.13.38.151:10443';
  const [copied, setCopied] = useState(false);

  const credText = `Access Key : ${accessKey}\nSecret Key : ${secretKey}\nURL        : ${url}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(credText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="os-modal-overlay" onClick={onClose}>
      <div className="os-modal os-modal--key" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="os-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>
            </div>
            <span className="os-modal__title">Access Key Created</span>
          </div>
          <button className="os-modal__close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="os-modal__body">
          {/* Warning banner */}
          <div className="os-key-banner">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Please copy or download the below access key — it will not be shown again.
          </div>

          {/* Credentials block */}
          <div className="os-key-block">
            {[
              { label: 'Access Key', value: accessKey, mono: true },
              { label: 'Secret Key', value: secretKey, mono: true },
              { label: 'URL',        value: url,       mono: true },
            ].map(({ label, value, mono }) => (
              <div key={label} className="os-key-row">
                <span className="os-key-row__label">{label}</span>
                <span className={`os-key-row__val${mono ? ' os-key-row__val--mono' : ''}`}>{value}</span>
              </div>
            ))}
          </div>

          {/* Expiry notice */}
          <p className="os-key-expiry">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            This key will expire in 1 month.
          </p>
        </div>

        <div className="os-modal__footer">
          <button className="vm-dh__btn vm-dh__btn--ghost" onClick={() => {
            const blob = new Blob([credText], { type: 'text/plain' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
            a.download = `${bucketName}-access-key.txt`; a.click();
          }}>
            <DownloadIcon /> Download
          </button>
          <button className="vm-dh__btn vm-dh__btn--ghost" onClick={handleCopy}>
            {copied
              ? <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied</>
              : <><CopyIcon /> Copy</>}
          </button>
          <button className="vm-dh__btn vm-dh__btn--primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ── Create Bucket Modal ───────────────────────────────────────────────────────
function CreateBucketPage({ onNavigate }) {
  const [step,       setStep]       = useState(0);
  const [form,       setForm]       = useState({
    name: '', size: 100, versioning: true, warm: true, replType: '', az: '',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [showKey,    setShowKey]    = useState(false);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const azOptions      = ['AZ 1', 'AZ 2', 'AZ 3'];
  const azLabel        = form.replType === 'replicated-region' ? 'Primary Availability Zone' : 'Availability Zone';
  const isFormComplete = !!(form.name.trim() && form.replType && form.az);

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => { setIsCreating(false); setShowKey(true); }, 1800);
  };

  const STEP_DEFS = [
    { title: 'Bucket Details',             sub: 'Name, size, versioning and storage tier'      },
    { title: 'Replication & Availability', sub: 'Replication strategy and availability zone'   },
  ];

  const BktIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/></svg>;
  const SizeIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>;
  const ReplIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>;
  const ZoneIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
  const TglIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3"/></svg>;

  const SUMMARY = [
    { label: 'Bucket Name',       value: form.name   || '—',                               icon: <BktIcon />  },
    { label: 'Size',              value: `${form.size} GiB`,                               icon: <SizeIcon /> },
    { label: 'Versioning',        value: form.versioning ? 'Enabled' : 'Disabled',         icon: <TglIcon />  },
    { label: 'Warm Tier',         value: form.warm ? 'Yes' : 'No',                         icon: <TglIcon />  },
    { label: 'Replication Type',  value: form.replType ? REPL_LABELS[form.replType] : '—', icon: <ReplIcon /> },
    { label: 'Availability Zone', value: form.az  || '—',                                  icon: <ZoneIcon /> },
  ];

  /* ── inline toggle row (consistent with other create forms) ── */
  const ToggleRow = ({ label, hint, checked, onChange }) => (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 14px',
        border: `1px solid ${checked ? 'var(--color-brand-teal)' : 'var(--color-border)'}`,
        borderRadius: 8,
        background: checked ? 'rgba(0,181,173,0.04)' : 'var(--color-surface-1)',
        cursor: 'pointer',
        transition: 'border-color 200ms, background 200ms',
      }}
      onClick={() => onChange(!checked)}>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{hint}</div>
      </div>
      <div className={`vm-toggle${checked ? ' vm-toggle--on' : ''}`} style={{ flexShrink: 0, marginLeft: 16 }}>
        <div className="vm-toggle__thumb" />
      </div>
    </div>
  );

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
            <div className="vm-field">
              <label className="vm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Name <span className="vm-req">*</span>
                <span title="Lowercase letters, numbers and hyphens only. Must be globally unique."
                  style={{ cursor: 'help', color: 'var(--color-text-muted)', display: 'flex' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </span>
              </label>
              <input className="vm-input" placeholder="e.g. test-bucket-12"
                value={form.name} onChange={e => setF('name', e.target.value)} />
              <span className="vm-field-hint">Lowercase letters, numbers and hyphens only. Must be globally unique.</span>
            </div>
            <div className="vm-field">
              <label className="vm-label">Size (GiB) <span className="vm-req">*</span></label>
              <div className="vm-counter">
                <button className="vm-counter__btn" onClick={() => setF('size', Math.max(1, form.size - 1))}>−</button>
                <span className="vm-counter__val">{form.size}</span>
                <button className="vm-counter__btn" onClick={() => setF('size', form.size + 1)}>+</button>
              </div>
            </div>
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <p className="vm-step-section-label">Storage Options</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <ToggleRow
                  label="Enable Versioning"
                  hint="Keep version history for all objects in this bucket"
                  checked={form.versioning}
                  onChange={v => setF('versioning', v)}
                />
                <ToggleRow
                  label="Warm Tier"
                  hint="Mark this bucket as warm-tier storage for frequently accessed data"
                  checked={form.warm}
                  onChange={v => setF('warm', v)}
                />
              </div>
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">Replication Type <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.replType}
                onChange={e => { setF('replType', e.target.value); setF('az', ''); }}>
                <option value="">Select replication type</option>
                <option value="local">Local</option>
                <option value="replicated-region">Replicated within region</option>
                <option value="replicated-cross">Replicated across region</option>
              </select>
            </div>
            {form.replType === 'replicated-region' && (
              <div className="vm-cred-info" style={{ gridColumn: '1 / -1', marginTop: 0 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                To switch to a different region, please change the region from the top-right corner.
              </div>
            )}
            {form.replType && (
              <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                <label className="vm-label">{azLabel} <span className="vm-req">*</span></label>
                <select className="vm-select" value={form.az} onChange={e => setF('az', e.target.value)}>
                  <option value="">Select availability zone</option>
                  {azOptions.map(az => (
                    <option key={az} value={az}>Region — Hyderabad · {az}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'object-storage' ? 'object-storage' : path)}
        items={[{ label: 'Storage' }, { label: 'Object Storage', path: 'object-storage' }, { label: 'Create Bucket' }]}
      />
      <PageHeader
        icon={<DashObjIcon />}
        title="Create Bucket"
        subtitle="Provision a new S3-compatible object storage bucket"
        showBack onBack={() => onNavigate('object-storage')}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms',
                               transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {renderStep(i)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><DashObjIcon /></div>
            <div>
              <h3 className="vm-summary__title">Bucket Summary</h3>
              <p className="vm-summary__subtitle">Review your bucket configuration</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isFormComplete || isCreating}
              onClick={handleCreate}>
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : '+ Create Bucket'}
            </button>
          </div>
        </div>
      </div>

      {showKey && (
        <AccessKeyModal
          bucketName={form.name}
          onClose={() => { setShowKey(false); onNavigate('object-storage'); }}
        />
      )}
    </div>
  );
}

// ── Object Storage listing ────────────────────────────────────────────────────
function ObjectStoragePage({ onNavigate }) {
  const [search, setSearch] = useState('');

  const filtered = SAMPLE_BUCKETS.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalGiB = SAMPLE_BUCKETS.reduce((s, b) => s + b.size, 0);
  const usedGiB  = SAMPLE_BUCKETS.reduce((s, b) => s + b.used, 0);

  const columns = [
    { key: 'name',   label: 'Bucket Name', render: b => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{b.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{b.id}</div>
      </div>
    )},
    { key: 'status', label: 'Status', width: '100px', render: b => (
      <StatusBadge status={b.status === 'ready' ? 'running' : 'pending'} />
    )},
    { key: 'usage',  label: 'Usage', width: '160px', render: b => {
      const pct = b.size > 0 ? Math.round((b.used / b.size) * 100) : 0;
      return (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4, color: 'var(--color-text-muted)' }}>
            <span>{pct}%</span><span>{b.used}/{b.size} GiB</span>
          </div>
          <div style={{ height: 5, borderRadius: 99, background: '#E2E8F0', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, borderRadius: 99, background: pct > 80 ? '#EF4444' : 'var(--color-brand-teal)', transition: 'width 0.3s' }} />
          </div>
        </div>
      );
    }},
    { key: 'repl',   label: 'Replication', width: '170px', render: b => (
      <span style={{ fontSize: 12 }}>{REPL_LABELS[b.replType]}</span>
    )},
    { key: 'az',     label: 'Zone',    width: '70px', render: b => <span className="cell-muted" style={{ fontSize: 12 }}>{b.az}</span> },
    { key: 'created',label: 'Created', width: '110px', render: b => <span className="cell-muted" style={{ fontSize: 12 }}>{b.created}</span> },
    { key: 'actions', label: '', width: '50px', render: b => (
      <ActionMenu actions={[
        { label: 'Edit',   icon: <EditIcon /> },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `You are about to delete '${b.name}'. This action cannot be undone.` },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Storage' }, { label: 'Object Storage' }]}
      />
      <PageHeader
        icon={<DashObjIcon />}
        title="Object Storage"
        subtitle="S3-compatible scalable object storage for unstructured data"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-bucket')}>
              Create Bucket
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total Buckets',  val: SAMPLE_BUCKETS.length,                                       accent: '#F59E0B', bg: '#FFFBEB', icon: <DashObjIcon /> },
          { label: 'Ready',          val: SAMPLE_BUCKETS.filter(b => b.status === 'ready').length,      accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Total Capacity', val: `${totalGiB} GiB`,                                           accent: '#6366F1', bg: '#EEF2FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg> },
          { label: 'Used Storage',   val: `${usedGiB} GiB`,                                            accent: '#3B82F6', bg: '#EFF6FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search buckets…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_BUCKETS.length} buckets</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={b => onNavigate('bucket-detail', b.id)} />
    </div>
  );
}

// ── Create Access Key Modal (with expiry selection) ───────────────────────────
function CreateAccessKeyModal({ bucketName, onClose }) {
  const [phase,   setPhase]  = useState('config'); // 'config' | 'created'
  const [expiry,  setExpiry] = useState('');
  const [copied,  setCopied] = useState(false);

  const EXPIRY_OPTS = [
    { value: '1m', label: '1 Month'  },
    { value: '3m', label: '3 Months' },
    { value: '6m', label: '6 Months' },
    { value: '1y', label: '1 Year'   },
  ];

  const accessKey  = '41BHGAPOLGHB' + Math.random().toString(36).slice(2, 10).toUpperCase();
  const secretKey  = 'sK' + Math.random().toString(36).slice(2, 18).toUpperCase() + Math.random().toString(36).slice(2, 10).toUpperCase();
  const url        = 'http://10.13.38.151:10443';
  const expiryLabel = EXPIRY_OPTS.find(o => o.value === expiry)?.label || '';
  const credText   = `Access Key : ${accessKey}\nSecret Key : ${secretKey}\nURL        : ${url}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(credText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── Phase 1: pick expiry ─────────────────────────────────── */
  if (phase === 'config') return (
    <div className="os-modal-overlay" onClick={onClose}>
      <div className="os-modal os-modal--key" onClick={e => e.stopPropagation()}>
        <div className="os-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#EFF6FF', color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>
            </div>
            <span className="os-modal__title">Create Access Key</span>
          </div>
          <button className="os-modal__close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="os-modal__body">
          <div className="vm-field">
            <label className="vm-label">Key Expiration <span className="vm-req">*</span></label>
            <select className="vm-select" value={expiry} onChange={e => setExpiry(e.target.value)}>
              <option value="">Select expiration period</option>
              {EXPIRY_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <span className="vm-field-hint">The access key will be automatically revoked after the selected period.</span>
          </div>
        </div>
        <div className="os-modal__footer">
          <button className="vm-dh__btn vm-dh__btn--ghost" onClick={onClose} style={{ marginRight: 'auto' }}>Cancel</button>
          <button
            className={`vm-dh__btn vm-dh__btn--primary${!expiry ? ' vm-summary__cta--disabled' : ''}`}
            disabled={!expiry}
            onClick={() => setPhase('created')}>
            Generate Key
          </button>
        </div>
      </div>
    </div>
  );

  /* ── Phase 2: show credentials ────────────────────────────── */
  return (
    <div className="os-modal-overlay" onClick={onClose}>
      <div className="os-modal os-modal--key" onClick={e => e.stopPropagation()}>
        <div className="os-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>
            </div>
            <span className="os-modal__title">Access Key Created</span>
          </div>
          <button className="os-modal__close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="os-modal__body">
          <div className="os-key-banner">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Please copy or download the access key now — it will not be shown again.
          </div>
          <div className="os-key-block">
            {[
              { label: 'Access Key', value: accessKey, mono: true },
              { label: 'Secret Key', value: secretKey, mono: true },
              { label: 'URL',        value: url,       mono: true },
            ].map(({ label, value, mono }) => (
              <div key={label} className="os-key-row">
                <span className="os-key-row__label">{label}</span>
                <span className={`os-key-row__val${mono ? ' os-key-row__val--mono' : ''}`}>{value}</span>
              </div>
            ))}
          </div>
          <p className="os-key-expiry">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Expires in {expiryLabel}
          </p>
        </div>
        <div className="os-modal__footer">
          <button className="vm-dh__btn vm-dh__btn--ghost" onClick={() => {
            const blob = new Blob([credText], { type: 'text/plain' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
            a.download = `${bucketName}-access-key.txt`; a.click();
          }}>
            <DownloadIcon /> Download
          </button>
          <button className="vm-dh__btn vm-dh__btn--ghost" onClick={handleCopy}>
            {copied
              ? <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied</>
              : <><CopyIcon /> Copy</>}
          </button>
          <button className="vm-dh__btn vm-dh__btn--primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

// ── Bucket Detail ─────────────────────────────────────────────────────────────
function BucketDetailPage({ bucketId, onNavigate }) {
  const bucket     = SAMPLE_BUCKETS.find(b => b.id === bucketId) || SAMPLE_BUCKETS[0];
  const [activeTab,  setActiveTab]  = useState('overview');
  const [copied,     setCopied]     = useState(false);
  const [showNewKey, setShowNewKey] = useState(false);
  const [objSearch,  setObjSearch]  = useState('');

  const pct = bucket.size > 0 ? Math.round((bucket.used / bucket.size) * 100) : 0;

  const TABS = [
    { id: 'overview', label: 'Overview'         },
    { id: 'objects',  label: 'Objects'           },
    { id: 'keys',     label: 'Access Keys'       },
  ];

  const copyEndpoint = () => {
    navigator.clipboard?.writeText(bucket.endpoint).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'object-storage' ? 'object-storage' : path)}
        items={[{ label: 'Storage' }, { label: 'Object Storage', path: 'object-storage' }, { label: bucket.name }]}
      />

      {/* ── Header ── */}
      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon" style={{ color: '#F59E0B', background: '#FFFBEB' }}>
            <DashObjIcon />
          </div>
          <div className="vm-dh__info">
            <div className="vm-dh__name-row">
              <h1 className="vm-dh__name">{bucket.name}</h1>
              <StatusBadge status={bucket.status === 'ready' ? 'running' : 'pending'} />
            </div>
            <div className="vm-dh__meta">
              {/* Usage bar inline */}
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 80, height: 6, borderRadius: 99, background: '#D1D5DB', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, borderRadius: 99, background: pct > 80 ? '#EF4444' : '#00B5AD' }} />
                </div>
                <span>{pct}% · {bucket.used}/{bucket.size} GiB</span>
              </span>
              <span className="vm-dh__meta-sep">·</span>
              {/* Endpoint */}
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                {bucket.endpoint}
                <button onClick={copyEndpoint} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '1px 3px', borderRadius: 3, display: 'flex', alignItems: 'center' }}
                  title="Copy endpoint">
                  {copied
                    ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    : <CopyIcon />}
                </button>
              </span>
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--ghost"><EditIcon /> Edit</button>
          <button className="vm-dh__btn vm-dh__btn--danger"><TrashIcon /> Delete</button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="vm-dtabs">
        {TABS.map(t => (
          <button key={t.id} className={`vm-dtab${activeTab === t.id ? ' vm-dtab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}>{t.label}
          </button>
        ))}
      </div>

      <div className="vm-dtab-body">

        {/* ── Overview ── */}
        {activeTab === 'overview' && (
          <div className="vm-bento" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <div className="vm-bento-card vm-bento-card--span2">
              <p className="vm-bento-eyebrow">Basic Information</p>
              <div className="vm-bento-kv-grid">
                {[
                  { k: 'Versioning',  v: bucket.versioning ? 'Enabled' : 'Disabled' },
                  { k: 'Policy Type', v: bucket.policy },
                  { k: 'Bucket Type', v: REPL_LABELS[bucket.replType] },
                  { k: 'Zone',        v: bucket.az },
                  { k: 'Warm Tier',   v: bucket.warm ? 'Yes' : 'No' },
                  { k: 'Size',        v: `${bucket.size} GiB` },
                  { k: 'Used',        v: `${bucket.used} GiB (${pct}%)` },
                  { k: 'Created',     v: bucket.created },
                ].map(({ k, v }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className="vm-bento-kv__val">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Objects ── */}
        {activeTab === 'objects' && (
          <div className="vm-dtsec">
            {/* Toolbar row: info banner + path navigator */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'stretch', marginBottom: 16 }}>
              <div className="os-info-banner" style={{ flex: '0 0 auto', maxWidth: '50%' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Use Standard S3 CLI tools for any operations related to objects.
              </div>
              <div className="os-path-bar" style={{ flex: 1 }}>
                <button
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '0 4px 0 0', display: 'flex', alignItems: 'center', flexShrink: 0 }}
                  title="Go up">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <span className="os-path-bar__path">/</span>
                <button className="os-path-bar__copy" title="Copy path"
                  onClick={() => navigator.clipboard?.writeText('/').catch(() => {})}>
                  <CopyIcon />
                </button>
              </div>
            </div>

            {/* Objects table */}
            {bucket.objects.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-text-muted)' }}>
                <p style={{ fontSize: 14, fontWeight: 500 }}>No objects yet</p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>Use an S3-compatible CLI to upload objects to this bucket.</p>
              </div>
            ) : (
              <DataTable
                columns={[
                  { key: 'name', label: 'Name', render: o => (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
                      <span style={{ fontWeight: 500, fontSize: 13 }}>{o.name}</span>
                    </span>
                  )},
                  { key: 'size',     label: 'Size',          width: '100px', render: o => <span className="cell-mono">{o.size}</span> },
                  { key: 'modified', label: 'Last Modified', width: '140px', render: o => <span className="cell-muted" style={{ fontSize: 12 }}>{o.modified}</span> },
                ]}
                rows={bucket.objects}
              />
            )}
          </div>
        )}

        {/* ── Access Keys ── */}
        {activeTab === 'keys' && (
          <div className="vm-dtsec">
            <div className="vm-dtsec__hdr">
              <h3 className="vm-dtsec__title">Access Keys</h3>
              <button className="vm-dh__btn vm-dh__btn--primary" onClick={() => setShowNewKey(true)}>
                <PlusIcon /> Create Access Key
              </button>
            </div>
            {bucket.accessKeys.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-text-muted)' }}>
                <p style={{ fontSize: 14, fontWeight: 500 }}>No access keys</p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>Create an access key to connect S3-compatible tools to this bucket.</p>
              </div>
            ) : (
              <DataTable
                columns={[
                  { key: 'key',    label: 'Access Key', render: k => <span className="cell-mono" style={{ fontSize: 12 }}>{k.key}</span> },
                  { key: 'status', label: 'Status', width: '100px', render: k => <StatusBadge status={k.status === 'active' ? 'running' : 'stopped'} /> },
                  { key: 'expiry', label: 'Expiry',  width: '220px', render: k => <span className="cell-muted" style={{ fontSize: 12 }}>{k.expiry}</span> },
                ]}
                rows={bucket.accessKeys}
              />
            )}
            {showNewKey && (
              <CreateAccessKeyModal bucketName={bucket.name} onClose={() => setShowNewKey(false)} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// FILE STORAGE
// ══════════════════════════════════════════════════════════════════════════════

const SAMPLE_FILE_STORAGES = [
  {
    id: 'fs-001', name: 'test_file_2', status: 'active',
    size: 2, az: 'AZ 1', description: 'demo-file',
    createdBy: 'Ashok', created: '2 days ago', updatedAt: '02 Days ago',
    accessPoints: [
      { id: 'ap-001', description: 'Primary NFS mount', protocol: 'NFSv4', createdBy: 'Ashok', created: '1 day ago' },
    ],
  },
  {
    id: 'fs-002', name: 'shared-data', status: 'active',
    size: 5, az: 'AZ 1', description: 'Shared data storage for analytics',
    createdBy: 'Rahul', created: '08 Days ago', updatedAt: '02 Days ago',
    accessPoints: [
      { id: 'ap-002', description: 'Analytics read mount', protocol: 'NFSv4', createdBy: 'Rahul', created: '7 days ago' },
      { id: 'ap-003', description: 'Write endpoint', protocol: 'NFSv3', createdBy: 'Rahul', created: '5 days ago' },
    ],
  },
  {
    id: 'fs-003', name: 'ml-datasets', status: 'active',
    size: 20, az: 'AZ 2', description: 'ML training datasets',
    createdBy: 'Priya', created: '15 Days ago', updatedAt: '05 Days ago',
    accessPoints: [],
  },
  {
    id: 'fs-004', name: 'backup-nfs', status: 'pending',
    size: 10, az: 'AZ 1', description: '',
    createdBy: 'Admin', created: '1 day ago', updatedAt: '1 day ago',
    accessPoints: [],
  },
];

// ── File Storage Listing ──────────────────────────────────────────────────────
function FileStoragePage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_FILE_STORAGES.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalGiB    = SAMPLE_FILE_STORAGES.reduce((s, f) => s + f.size, 0);
  const totalAPs    = SAMPLE_FILE_STORAGES.reduce((s, f) => s + f.accessPoints.length, 0);

  const columns = [
    { key: 'name', label: 'Name', render: f => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{f.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{f.id}</div>
      </div>
    )},
    { key: 'size', label: 'Size', width: '90px', render: f => (
      <span className="cell-mono" style={{ fontWeight: 600 }}>{f.size} GiB</span>
    )},
    { key: 'az', label: 'Availability Zone', width: '150px', render: f => (
      <span className="cell-muted" style={{ fontSize: 12 }}>{f.az}</span>
    )},
    { key: 'status', label: 'Status', width: '100px', render: f => (
      <StatusBadge status={f.status === 'active' ? 'running' : 'pending'} />
    )},
    { key: 'created',  label: 'Created',      width: '120px', render: f => <span className="cell-muted" style={{ fontSize: 12 }}>{f.created}</span> },
    { key: 'updated',  label: 'Last Updated', width: '130px', render: f => <span className="cell-muted" style={{ fontSize: 12 }}>{f.updatedAt}</span> },
    { key: 'actions',  label: '', width: '50px', render: f => (
      <ActionMenu actions={[
        { label: 'Edit',   icon: <EditIcon /> },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `You are about to delete '${f.name}'. This action cannot be undone.` },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Storage' }, { label: 'File Storage' }]}
      />
      <PageHeader
        icon={<FolderSvg />}
        title="File Storage"
        subtitle="Shared NFS file storage for multi-instance workloads"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-file-storage')}>
              Create File Storage
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total File Storage', val: SAMPLE_FILE_STORAGES.length,                                       accent: '#8B5CF6', bg: '#F5F3FF', icon: <FolderSvg /> },
          { label: 'Active',             val: SAMPLE_FILE_STORAGES.filter(f => f.status === 'active').length,    accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Total Capacity',     val: `${totalGiB} GiB`,                                                 accent: '#6366F1', bg: '#EEF2FF', icon: <StorageSvg /> },
          { label: 'Access Points',      val: totalAPs,                                                           accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search file storage…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_FILE_STORAGES.length} instances</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={f => onNavigate('file-storage-detail', f.id)} />
    </div>
  );
}

// ── Create File Storage ───────────────────────────────────────────────────────
function CreateFileStoragePage({ onNavigate }) {
  const [step,       setStep]       = useState(0);
  const [form,       setForm]       = useState({
    name: '', az: '', size: 1, description: '',
    labelsEnabled: false, labels: [],
  });
  const [labelInput, setLabelInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [toast,      setToast]      = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addLabel = () => {
    const val = labelInput.trim().replace(/,+$/, '');
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };

  const isFormComplete = !!(form.name.trim() && form.az);

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: `File storage "${form.name}" created successfully.` });
      setTimeout(() => { setToast(null); onNavigate('file-system'); }, 2000);
    }, 1800);
  };

  const AZ_OPTIONS = ['AZ 1', 'AZ 2', 'AZ 3'];

  const STEP_DEFS = [
    { title: 'File Storage Details', sub: 'Name, availability zone, size and description', optional: false },
    { title: 'Add Labels',           sub: 'Metadata tags for organisation',                optional: true  },
  ];

  const FsIconSm   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>;
  const SizeIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>;
  const ZoneIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
  const DescIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
  const LblIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;

  const SUMMARY = [
    { label: 'Name',              value: form.name        || '—', icon: <FsIconSm />   },
    { label: 'Availability Zone', value: form.az          || '—', icon: <ZoneIconSm /> },
    { label: 'Size',              value: `${form.size} GiB`,      icon: <SizeIconSm /> },
    { label: 'Description',       value: form.description || '—', icon: <DescIconSm /> },
    {
      label: 'Labels',
      value: form.labelsEnabled && form.labels.length
        ? form.labels.slice(0, 3).join(', ') + (form.labels.length > 3 ? ` +${form.labels.length - 3}` : '')
        : '—',
      icon: <LblIconSm />,
    },
  ];

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. test_file-2"
                value={form.name} onChange={e => setF('name', e.target.value)} />
              <span className="vm-field-hint">Unique identifier for this file storage instance.</span>
            </div>
            <div className="vm-field">
              <label className="vm-label">Availability Zone <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.az} onChange={e => setF('az', e.target.value)}>
                <option value="">Select availability zone</option>
                {AZ_OPTIONS.map(az => <option key={az} value={az}>{az}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Size (in GiB) <span className="vm-req">*</span></label>
              <div className="vm-counter">
                <button className="vm-counter__btn" onClick={() => setF('size', Math.max(1, form.size - 1))}>−</button>
                <span className="vm-counter__val">{form.size}</span>
                <button className="vm-counter__btn" onClick={() => setF('size', Math.min(10000, form.size + 1))}>+</button>
              </div>
              <span className="vm-field-hint">Min 1 GiB · Max 10,000 GiB</span>
            </div>
            <div className="vm-field">
              <label className="vm-label">Description</label>
              <input className="vm-input" placeholder="e.g. demo-file"
                value={form.description} onChange={e => setF('description', e.target.value)} />
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <p className="vm-step-desc">Add plain-text labels to categorise this file storage for billing and filtering.</p>
          <div className="vm-label-row">
            <input className="vm-input" placeholder="e.g. production, team:ops"
              value={labelInput} onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && labelInput.trim()) { e.preventDefault(); addLabel(); } }}
              style={{ flex: 1 }} />
            <button className="vm-add-btn" onClick={addLabel} disabled={!labelInput.trim()}>+ Add</button>
          </div>
          {form.labels.length > 0 && (
            <div className="vm-tag-list" style={{ marginTop: 10 }}>
              {form.labels.map((l, idx) => (
                <span key={idx} className="vm-tag">{l}
                  <button className="vm-tag__rm" onClick={() => setF('labels', form.labels.filter((_, i) => i !== idx))}>×</button>
                </span>
              ))}
            </div>
          )}
          <p className="vm-hint">Up to 10 labels. Press Enter or comma to add.</p>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'file-system' ? 'file-system' : path)}
        items={[{ label: 'Storage' }, { label: 'File Storage', path: 'file-system' }, { label: 'Create File Storage' }]}
      />
      <PageHeader
        icon={<FolderSvg />}
        title="Create File Storage"
        subtitle="Provision a new shared NFS file storage instance"
        showBack onBack={() => onNavigate('file-system')}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status    = i === step ? 'active' : i < step ? 'completed' : 'pending';
              const toggleKey = 'labelsEnabled';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF(toggleKey, !form[toggleKey]); }}>
                        <div className={`vm-toggle${form[toggleKey] ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form[toggleKey] ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !form[toggleKey]
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStep(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><FolderSvg /></div>
            <div>
              <h3 className="vm-summary__title">File Storage Summary</h3>
              <p className="vm-summary__subtitle">Review your configuration</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isFormComplete || isCreating}
              onClick={handleCreate}>
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : '+ Create File Storage'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── File Storage Detail ───────────────────────────────────────────────────────
function FileStorageDetailPage({ fsId, onNavigate }) {
  const fs = SAMPLE_FILE_STORAGES.find(f => f.id === fsId) || SAMPLE_FILE_STORAGES[0];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path === 'file-system' ? 'file-system' : path)}
        items={[{ label: 'Storage' }, { label: 'File Storage', path: 'file-system' }, { label: fs.name }]}
      />

      {/* ── Header ── */}
      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon" style={{ color: '#8B5CF6', background: '#F5F3FF' }}>
            <FolderSvg />
          </div>
          <div className="vm-dh__info">
            <div className="vm-dh__name-row">
              <h1 className="vm-dh__name">{fs.name}</h1>
              <StatusBadge status={fs.status === 'active' ? 'running' : 'pending'} />
            </div>
            <div className="vm-dh__meta">
              <span>{fs.az}</span>
              <span className="vm-dh__meta-sep">·</span>
              <span>{fs.size} GiB</span>
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--ghost">
            <EditIcon /> Edit
          </button>
          <button className="vm-dh__btn vm-dh__btn--danger"><TrashIcon /> Delete</button>
        </div>
      </div>

      {/* ── Bento grid (no tabs — single-page layout) ── */}
      <div className="vm-dtab-body">
        <div className="vm-bento">

          {/* Card 1 — Basic Info (span 2 of 3 cols) */}
          <div className="vm-bento-card vm-bento-card--span2">
            <p className="vm-bento-eyebrow">Basic Info</p>
            <div className="vm-bento-kv-grid">
              {[
                { k: 'Size',        v: `${fs.size} GiB`    },
                { k: 'Description', v: fs.description || '—' },
                { k: 'Created by',  v: fs.createdBy         },
                { k: 'Created',     v: fs.created           },
              ].map(({ k, v }) => (
                <div key={k} className="vm-bento-kv">
                  <span className="vm-bento-kv__label">{k}</span>
                  <span className="vm-bento-kv__val">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2 — Storage Status (1 col) */}
          <div className="vm-bento-card">
            <p className="vm-bento-eyebrow">Storage Status</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="vm-bento-kv">
                <span className="vm-bento-kv__label">Status</span>
                <span className="vm-bento-kv__val">
                  <StatusBadge status={fs.status === 'active' ? 'running' : 'pending'} />
                </span>
              </div>
              <div className="vm-bento-kv">
                <span className="vm-bento-kv__label">Availability Zone</span>
                <span className="vm-bento-kv__val">{fs.az}</span>
              </div>
            </div>
          </div>

          {/* Card 3 — Access Points (full width) */}
          <div className="vm-bento-card vm-bento-card--full">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <p className="vm-bento-eyebrow" style={{ margin: 0 }}>Access Points</p>
              <Button variant="primary" size="sm" icon={<PlusIcon />}
                onClick={() => onNavigate('add-access-point', fs.id)}>
                Add Access Point
              </Button>
            </div>
            {fs.accessPoints.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--color-text-muted)' }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ margin: '0 auto 10px', display: 'block', opacity: 0.35 }}>
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
                <p style={{ fontSize: 13.5, fontWeight: 500, margin: 0 }}>No access points</p>
                <p style={{ fontSize: 12.5, marginTop: 4, margin: '4px 0 0' }}>Add an access point to start mounting this file storage.</p>
              </div>
            ) : (
              <DataTable
                columns={[
                  { key: 'id',          label: 'Path ID',     render: ap => (
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-link)', fontFamily: 'var(--font-mono)', cursor: 'pointer' }}>{ap.id}</span>
                  )},
                  { key: 'description', label: 'Description',  render: ap => <span style={{ fontSize: 12.5 }}>{ap.description || '—'}</span> },
                  { key: 'protocol',    label: 'Protocol',  width: '90px', render: ap => (
                    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11.5, fontWeight: 600, background: '#EFF6FF', color: '#3B82F6' }}>
                      {ap.protocol}
                    </span>
                  )},
                  { key: 'createdBy',   label: 'Created by', width: '110px', render: ap => <span className="cell-muted" style={{ fontSize: 12 }}>{ap.createdBy}</span> },
                  { key: 'created',     label: 'Created',    width: '110px', render: ap => <span className="cell-muted" style={{ fontSize: 12 }}>{ap.created}</span> },
                ]}
                rows={fs.accessPoints}
              />
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

// ── Add Access Point ──────────────────────────────────────────────────────────
function AddAccessPointPage({ fsId, onNavigate }) {
  const fs = SAMPLE_FILE_STORAGES.find(f => f.id === fsId) || SAMPLE_FILE_STORAGES[0];
  const [form,       setForm]       = useState({ protocol: '', accessType: '', squash: '', description: '', skipHosts: true });
  const [isCreating, setIsCreating] = useState(false);
  const [toast,      setToast]      = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const isFormComplete = !!(form.protocol && form.accessType && form.squash);

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: 'Access point created successfully.' });
      setTimeout(() => { setToast(null); onNavigate('file-storage-detail', fs.id); }, 1800);
    }, 1500);
  };

  const ProtoIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>;
  const AccessIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
  const SquashIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
  const DescIconSm2  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
  const HostIconSm   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="8" rx="1"/><rect x="2" y="13" width="20" height="8" rx="1"/><line x1="6" y1="7" x2="6.01" y2="7" strokeWidth="3"/><line x1="6" y1="17" x2="6.01" y2="17" strokeWidth="3"/></svg>;

  const SUMMARY = [
    { label: 'Protocol',            value: form.protocol    || '—', icon: <ProtoIconSm />  },
    { label: 'Default Access Type', value: form.accessType  || '—', icon: <AccessIconSm /> },
    { label: 'Default User Squash', value: form.squash      || '—', icon: <SquashIconSm /> },
    { label: 'Description',         value: form.description || '—', icon: <DescIconSm2 /> },
    { label: 'Hosts',               value: form.skipHosts ? 'Skip (all hosts)' : 'Configured', icon: <HostIconSm /> },
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/')                  onNavigate('dashboard');
          else if (path === 'file-system')   onNavigate('file-system');
          else if (path === 'fs-detail')     onNavigate('file-storage-detail', fs.id);
          else                               onNavigate(path);
        }}
        items={[
          { label: 'Storage' },
          { label: 'File Storage',   path: 'file-system' },
          { label: fs.name,          path: 'fs-detail'   },
          { label: 'Add Access Point' },
        ]}
      />
      <PageHeader
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>}
        title="Add Access Point"
        subtitle={`Access point for: ${fs.name}`}
        showBack onBack={() => onNavigate('file-storage-detail', fs.id)}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">

            {/* Section 1 — Basic Details */}
            <div className="step-wizard__card step-wizard__card--active">
              <div className="step-wizard__header" style={{ cursor: 'default' }}>
                <div className="step-wizard__indicator">1</div>
                <div className="step-wizard__meta">
                  <span className="step-wizard__title">Basic Details</span>
                  <span className="step-wizard__subtitle">Protocol, access type, user squash and description</span>
                </div>
              </div>
              <div className="step-wizard__content">
                <div className="vm-step-body">
                  <div className="vm-form-grid">
                    <div className="vm-field">
                      <label className="vm-label">Protocol <span className="vm-req">*</span></label>
                      <select className="vm-select" value={form.protocol} onChange={e => setF('protocol', e.target.value)}>
                        <option value="">Select protocol</option>
                        <option value="NFSv4">NFSv4</option>
                        <option value="NFSv3">NFSv3</option>
                      </select>
                    </div>
                    <div className="vm-field">
                      <label className="vm-label">Default Access Type <span className="vm-req">*</span></label>
                      <select className="vm-select" value={form.accessType} onChange={e => setF('accessType', e.target.value)}>
                        <option value="">Select access type</option>
                        <option value="NoAccess">NoAccess</option>
                        <option value="ReadOnly">ReadOnly</option>
                        <option value="ReadWrite">ReadWrite</option>
                      </select>
                    </div>
                    <div className="vm-field">
                      <label className="vm-label">Default User Squash <span className="vm-req">*</span></label>
                      <select className="vm-select" value={form.squash} onChange={e => setF('squash', e.target.value)}>
                        <option value="">Select user squash</option>
                        <option value="NoSquash">NoSquash</option>
                        <option value="RootSquash">RootSquash</option>
                        <option value="AllSquash">AllSquash</option>
                      </select>
                    </div>
                    <div className="vm-field">
                      <label className="vm-label">Description</label>
                      <input className="vm-input" placeholder="Optional description for this access point"
                        value={form.description} onChange={e => setF('description', e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2 — Hosts */}
            <div className="step-wizard__card step-wizard__card--active">
              <div className="step-wizard__header" style={{ cursor: 'default' }}>
                <div className="step-wizard__indicator">2</div>
                <div className="step-wizard__meta">
                  <span className="step-wizard__title">Hosts</span>
                  <span className="step-wizard__subtitle">Optionally configure specific host access</span>
                </div>
              </div>
              <div className="step-wizard__content">
                <div className="vm-step-body">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13.5, fontWeight: 500, color: 'var(--color-text-primary)' }}>
                    <input
                      type="checkbox"
                      checked={form.skipHosts}
                      onChange={e => setF('skipHosts', e.target.checked)}
                      style={{ width: 16, height: 16, accentColor: 'var(--color-brand-teal)', cursor: 'pointer' }}
                    />
                    Skip — allow access from all hosts
                  </label>
                  {!form.skipHosts && (
                    <div className="vm-cred-info" style={{ marginTop: 14 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      Host-based access configuration can be added after creating the access point.
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Summary panel */}
        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
            </div>
            <div>
              <h3 className="vm-summary__title">Access Point Summary</h3>
              <p className="vm-summary__subtitle">For: {fs.name}</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${isCreating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isFormComplete || isCreating}
              onClick={handleCreate}>
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Access Point'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// LOAD BALANCER MODULE
// ══════════════════════════════════════════════════════════════════════════════

const SAMPLE_LBS = [
  {
    id: 'lb-001', name: 'test-LB', tier: 'Standard',
    vpc: 'default-vpc-12', vipSubnet: 'default-01', vipSubnetCidr: '10.0.0.0/26',
    status: 'active', labels: ['prod', 'primary'],
    created: '08 days ago', updatedAt: '02 days ago', ipv4: '172.30.30.11',
    vips: [
      { id: 'vip-001', status: 'active', ip: '172.30.30.11', subnet: 'default-01', secGroup: 'default-sg' },
    ],
    virtualServers: [
      {
        id: 'vs-001', name: 'test-VS1', status: 'active',
        protocol: 'HTTP', port: 80, vip: '172.30.30.11',
        routingAlgo: 'Round Robin', created: '07 days ago', updatedAt: '01 days ago',
        pool: {
          name: 'pool-12234', memberProtocol: 'HTTP',
          health: { interval: 30, pass: 3, fail: 3, urlType: 'pre-fix', url: '/api.example', responseBody: 'OK', statusCode: 200 },
          members: [
            { id: 'pm-001', member: 'test-node321', ip: '10.0.0.0/24', port: 80, weight: 1, maxConnections: 200 },
          ],
        },
        routingRules: [],
      },
    ],
  },
  {
    id: 'lb-002', name: 'staging-LB', tier: 'Standard',
    vpc: 'staging-vpc', vipSubnet: 'staging-pub', vipSubnetCidr: '10.1.0.0/24',
    status: 'active', labels: ['staging'],
    created: '30 days ago', updatedAt: '10 days ago', ipv4: '172.30.30.22',
    vips: [], virtualServers: [],
  },
  {
    id: 'lb-003', name: 'api-gateway-LB', tier: 'Premium',
    vpc: 'dev-vpc', vipSubnet: '', vipSubnetCidr: '',
    status: 'pending', labels: [],
    created: '05 days ago', updatedAt: '05 days ago', ipv4: '172.30.30.33',
    vips: [], virtualServers: [],
  },
];

// ── Load Balancer Listing ─────────────────────────────────────────────────────
function LoadBalancerPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered  = SAMPLE_LBS.filter(lb => lb.name.toLowerCase().includes(search.toLowerCase()));
  const totalVIPs = SAMPLE_LBS.reduce((s, lb) => s + lb.vips.length, 0);
  const totalVS   = SAMPLE_LBS.reduce((s, lb) => s + lb.virtualServers.length, 0);

  const LbSvg = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>;

  const columns = [
    { key: 'name', label: 'Name', render: lb => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{lb.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{lb.id}</div>
      </div>
    )},
    { key: 'tier', label: 'LB Tier', width: '110px', render: lb => (
      <span style={{ fontSize: 11.5, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: '#EFF6FF', color: '#3B82F6' }}>{lb.tier}</span>
    )},
    { key: 'vpc',       label: 'VPC',        width: '150px', render: lb => <span style={{ fontSize: 12 }}>{lb.vpc}</span> },
    { key: 'vipSubnet', label: 'VIP Subnet', width: '130px', render: lb => <span style={{ fontSize: 12 }}>{lb.vipSubnet || '—'}</span> },
    { key: 'status', label: 'Status', width: '100px', render: lb => (
      <StatusBadge status={lb.status === 'active' ? 'running' : lb.status === 'pending' ? 'pending' : 'stopped'} />
    )},
    { key: 'labels', label: 'Labels', width: '160px', render: lb => (
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {lb.labels.slice(0, 2).map(l => (
          <span key={l} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 20, background: 'var(--color-surface-1)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{l}</span>
        ))}
        {lb.labels.length > 2 && <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>+{lb.labels.length - 2}</span>}
        {lb.labels.length === 0 && <span style={{ fontSize: 11.5, color: 'var(--color-text-muted)' }}>—</span>}
      </div>
    )},
    { key: 'created', label: 'Created',      width: '115px', render: lb => <span className="cell-muted" style={{ fontSize: 12 }}>{lb.created}</span> },
    { key: 'updated', label: 'Last Updated', width: '120px', render: lb => <span className="cell-muted" style={{ fontSize: 12 }}>{lb.updatedAt}</span> },
    { key: 'actions', label: '', width: '50px', render: lb => (
      <ActionMenu actions={[
        { label: 'Edit',   icon: <EditIcon /> },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `You are about to delete '${lb.name}'. This action cannot be undone.` },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => onNavigate(path === '/' ? 'dashboard' : path)}
        items={[{ label: 'Networking' }, { label: 'Load Balancers' }]}
      />
      <PageHeader
        icon={<LbSvg />}
        title="Load Balancers"
        subtitle="Distribute incoming traffic across multiple servers for high availability"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-lb')}>
              Create Load Balancer
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total Load Balancers', val: SAMPLE_LBS.length,                                         accent: '#6366F1', bg: '#EEF2FF', icon: <LbSvg /> },
          { label: 'Active',               val: SAMPLE_LBS.filter(lb => lb.status === 'active').length,    accent: '#10B981', bg: '#ECFDF5', icon: <CheckIcon /> },
          { label: 'Total VIPs',           val: totalVIPs,                                                  accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
          { label: 'Virtual Servers',      val: totalVS,                                                    accent: '#3B82F6', bg: '#EFF6FF', icon: <NetworkSvg /> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <span className="vm-metric-card__val">{m.val}</span>
              <span className="vm-metric-card__lbl">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search load balancers…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_LBS.length} load balancers</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={lb => onNavigate('lb-detail', lb.id)} />
    </div>
  );
}

// ── Create Load Balancer ──────────────────────────────────────────────────────
function CreateLoadBalancerPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', vpc: '', vipSubnet: '', labelsEnabled: false, labels: [] });
  const [labelInput, setLabelInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [toast, setToast] = useState(null);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const vpcOptions   = SAMPLE_VPCS.map(v => v.name);
  const selectedVpc  = SAMPLE_VPCS.find(v => v.name === form.vpc);
  const subnetOptions = selectedVpc ? selectedVpc.subnets.map(s => s.name) : [];
  const selectedSubnet = selectedVpc?.subnets.find(s => s.name === form.vipSubnet);
  const isFormComplete = !!(form.name.trim() && form.vpc);

  const addLabel = () => {
    const val = labelInput.trim();
    if (!val || form.labels.includes(val) || form.labels.length >= 10) return;
    setF('labels', [...form.labels, val]);
    setLabelInput('');
  };
  const removeLabel = l => setF('labels', form.labels.filter(x => x !== l));

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: 'Load balancer created successfully.' });
      setTimeout(() => { setToast(null); onNavigate('load-balancers'); }, 1800);
    }, 1500);
  };

  const STEP_DEFS = [
    { title: 'Basic Details',    sub: 'Name your load balancer',          optional: false },
    { title: 'Network Mapping',  sub: 'VPC and VIP subnet selection',     optional: false },
    { title: 'Add Labels',       sub: 'Metadata tags for organisation',   optional: true  },
  ];

  const NameIconSm   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
  const NetIconSm    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg>;
  const SubnetIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
  const LblIconSm    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;

  const SUMMARY = [
    { label: 'Name',       value: form.name     || '—', icon: <NameIconSm />   },
    { label: 'VPC',        value: form.vpc       || '—', icon: <NetIconSm />    },
    { label: 'VIP Subnet', value: form.vipSubnet || '—', icon: <SubnetIconSm /> },
    { label: 'Labels',     value: form.labels.length > 0 ? form.labels.join(', ') : '—', icon: <LblIconSm /> },
  ];

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. test-LB"
                value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">VPC <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.vpc}
                onChange={e => { setF('vpc', e.target.value); setF('vipSubnet', ''); }}>
                <option value="">Select VPC</option>
                {vpcOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">VIP Subnet</label>
              <select className="vm-select" value={form.vipSubnet}
                onChange={e => setF('vipSubnet', e.target.value)} disabled={!form.vpc}>
                <option value="">Select subnet (optional)</option>
                {subnetOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              {selectedSubnet && (
                <span className="vm-field-hint">
                  IPv4 CIDR block: <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{selectedSubnet.cidr}</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      );
      case 2: return (
        <div className="vm-step-body">
          {form.labels.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {form.labels.map(l => (
                <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, padding: '3px 10px', borderRadius: 20, background: 'var(--color-surface-1)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                  {l}
                  <button onClick={() => removeLabel(l)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1, color: 'var(--color-text-muted)', fontSize: 14 }}>×</button>
                </span>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="vm-input" style={{ flex: 1 }} placeholder="e.g. production"
              value={labelInput} onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addLabel()} />
            <Button variant="ghost" size="sm" onClick={addLabel}
              disabled={!labelInput.trim() || form.labels.length >= 10}>Add label</Button>
          </div>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '8px 0 0' }}>Up to 10 labels. Press Enter or click Add label.</p>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/') onNavigate('dashboard');
          else if (path === 'lb-list') onNavigate('load-balancers');
          else onNavigate(path);
        }}
        items={[{ label: 'Networking' }, { label: 'Load Balancers', path: 'lb-list' }, { label: 'Create Load Balancer' }]}
      />
      <PageHeader
        icon={<NetworkSvg />}
        title="Create Load Balancer"
        subtitle="Configure a new load balancer to distribute traffic across your instances"
        showBack onBack={() => onNavigate('load-balancers')}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((def, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{def.title}</span>
                      <span className="step-wizard__subtitle">{def.sub}</span>
                    </div>
                    {def.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setF('labelsEnabled', !form.labelsEnabled); }}>
                        <div className={`vm-toggle${form.labelsEnabled ? ' vm-toggle--on' : ''}`}>
                          <div className="vm-toggle__thumb" />
                        </div>
                        <span className="vm-toggle__lbl">{form.labelsEnabled ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {def.optional && !form.labelsEnabled
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStep(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Panel */}
        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><NetworkSvg /></div>
            <div>
              <h3 className="vm-summary__title">Configuration Summary</h3>
              <p className="vm-summary__subtitle">Review your load balancer details</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(row => (
              <div key={row.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{row.icon}</span>
                <span className="vm-summary__key">{row.label}</span>
                <span className={`vm-summary__val${row.value === '—' ? ' vm-summary__val--empty' : ''}`}>{row.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${isFormComplete && !isCreating ? '' : ' vm-summary__cta--disabled'}`}
              disabled={!isFormComplete || isCreating}
              onClick={handleCreate}>
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Load Balancer'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Load Balancer Detail ──────────────────────────────────────────────────────
function LoadBalancerDetailPage({ lbId, onNavigate }) {
  const lb = SAMPLE_LBS.find(l => l.id === lbId) || SAMPLE_LBS[0];
  const [activeTab, setActiveTab] = useState('overview');

  const LbSvg = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>;

  const tabs = [
    { id: 'overview',        label: 'Overview' },
    { id: 'vips',            label: 'VIPs' },
    { id: 'virtual-servers', label: 'Virtual Servers' },
  ];

  const vipColumns = [
    { key: 'ip',       label: 'IP Address',     render: v => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 600 }}>{v.ip}</span> },
    { key: 'status',   label: 'Status',  width: '100px', render: v => <StatusBadge status={v.status === 'active' ? 'running' : 'pending'} /> },
    { key: 'subnet',   label: 'Subnet',  width: '150px', render: v => <span style={{ fontSize: 12 }}>{v.subnet}</span> },
    { key: 'secGroup', label: 'Security Group', width: '160px', render: v => <span style={{ fontSize: 12 }}>{v.secGroup}</span> },
    { key: 'actions',  label: '', width: '40px', render: () => (
      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px 6px', borderRadius: 6 }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-1)'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}>
        <DotsIcon />
      </button>
    )},
  ];

  const vsColumns = [
    { key: 'name', label: 'Name', render: vs => (
      <span style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{vs.name}</span>
    )},
    { key: 'status',   label: 'Status',   width: '100px', render: vs => <StatusBadge status={vs.status === 'active' ? 'running' : 'pending'} /> },
    { key: 'protocol', label: 'Protocol', width: '100px', render: vs => <span style={{ fontSize: 12 }}>{vs.protocol}</span> },
    { key: 'port',     label: 'Port',     width: '75px',  render: vs => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{vs.port}</span> },
    { key: 'vip',      label: 'VIP',      width: '145px', render: vs => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{vs.vip}</span> },
    { key: 'algo',     label: 'Routing Algorithm', width: '155px', render: vs => <span style={{ fontSize: 12 }}>{vs.routingAlgo}</span> },
    { key: 'created',  label: 'Created',      width: '110px', render: vs => <span className="cell-muted" style={{ fontSize: 12 }}>{vs.created}</span> },
    { key: 'updated',  label: 'Last Updated', width: '120px', render: vs => <span className="cell-muted" style={{ fontSize: 12 }}>{vs.updatedAt}</span> },
    { key: 'actions',  label: '', width: '40px', render: () => (
      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px 6px', borderRadius: 6 }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-1)'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}>
        <DotsIcon />
      </button>
    )},
  ];

  const InfoCard = ({ rows }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {rows.map(r => (
        <div key={r.label} style={{ padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface-1)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginBottom: 4 }}>{r.label}</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.value}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/') onNavigate('dashboard');
          else if (path === 'lb-list') onNavigate('load-balancers');
          else onNavigate(path);
        }}
        items={[{ label: 'Networking' }, { label: 'Load Balancers', path: 'lb-list' }, { label: lb.name }]}
      />

      <div className="vm-dh">
        <div className="vm-dh__icon"><LbSvg /></div>
        <div className="vm-dh__info">
          <div className="vm-dh__name-row">
            <h1 className="vm-dh__name">{lb.name}</h1>
            <StatusBadge status={lb.status === 'active' ? 'running' : 'pending'} />
            <span style={{ fontSize: 11.5, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: '#EFF6FF', color: '#3B82F6' }}>{lb.tier}</span>
          </div>
          <div className="vm-dh__meta">
            <span>{lb.vpc}</span>
            <span className="vm-dh__meta-sep">·</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>{lb.ipv4}</span>
            {lb.vipSubnet && <><span className="vm-dh__meta-sep">·</span><span>{lb.vipSubnet}</span></>}
            {lb.labels.length > 0 && (
              <>
                <span className="vm-dh__meta-sep">·</span>
                {lb.labels.map(l => (
                  <span key={l} style={{ fontSize: 11.5, padding: '2px 8px', borderRadius: 20, background: 'var(--color-surface-1)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{l}</span>
                ))}
              </>
            )}
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--ghost"><DotsIcon /></button>
        </div>
      </div>

      <div className="vm-dtabs">
        {tabs.map(t => (
          <button key={t.id} className={`vm-dtab${activeTab === t.id ? ' vm-dtab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="vm-dtab-body">
        {activeTab === 'overview' && (
          <div className="vm-bento" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <div className="vm-bento-card">
              <p className="vm-bento-eyebrow">Basic Details</p>
              <div className="vm-bento-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                {[
                  { k: 'Tier',         v: lb.tier },
                  { k: 'Created',      v: lb.created },
                  { k: 'Last Updated', v: lb.updatedAt },
                ].map(({ k, v }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className="vm-bento-kv__val">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="vm-bento-card">
              <p className="vm-bento-eyebrow">Network Details</p>
              <div className="vm-bento-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                {[
                  { k: 'VPC',        v: lb.vpc,                  mono: false },
                  { k: 'VIP Subnet', v: lb.vipSubnet || '—',     mono: false },
                  { k: 'IPv4',       v: lb.ipv4,                 mono: true  },
                ].map(({ k, v, mono }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className={`vm-bento-kv__val${mono ? ' vm-bento-kv__val--mono' : ''}`}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vips' && (
          <div className="vm-dtsec">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Button variant="primary" size="sm" icon={<PlusIcon />}>Attach VIP</Button>
            </div>
            {lb.vips.length === 0 ? (
              <EmptyState
                icon={<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>}
                title="No VIPs attached"
                description="Attach a Virtual IP to this load balancer to start routing traffic."
                action={<Button variant="primary" size="sm" icon={<PlusIcon />}>Attach VIP</Button>}
              />
            ) : (
              <DataTable columns={vipColumns} rows={lb.vips} />
            )}
          </div>
        )}

        {activeTab === 'virtual-servers' && (
          <div className="vm-dtsec">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('add-virtual-server', lb.id)}>
                Add Virtual Server
              </Button>
            </div>
            {lb.virtualServers.length === 0 ? (
              <EmptyState
                icon={<NetworkSvg />}
                title="No virtual servers yet"
                description="Add a virtual server to start routing traffic from your VIPs."
                action={<Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('add-virtual-server', lb.id)}>Add Virtual Server</Button>}
              />
            ) : (
              <DataTable
                columns={vsColumns}
                rows={lb.virtualServers}
                onRowClick={vs => onNavigate('vs-detail', vs.id)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Add Virtual Server ────────────────────────────────────────────────────────
function AddVirtualServerPage({ lbId, onNavigate }) {
  const lb = SAMPLE_LBS.find(l => l.id === lbId) || SAMPLE_LBS[0];
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', vip: '', protocol: '', port: '', routingAlgo: '',
    poolName: '', memberProtocol: '',
    health: { interval: '', pass: '', fail: '', urlType: '', url: '', responseBody: '', statusCode: '' },
  });
  const [newMember,    setNewMember]    = useState({ member: '', ip: '', port: '', weight: '', maxConnections: '' });
  const [savedMembers, setSavedMembers] = useState([]);
  const [poolSaved,    setPoolSaved]    = useState(false);
  const [isCreating,   setIsCreating]   = useState(false);
  const [toast,        setToast]        = useState(null);

  const setF  = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setH  = (k, v) => setForm(f => ({ ...f, health: { ...f.health, [k]: v } }));
  const setNM = (k, v) => setNewMember(nm => ({ ...nm, [k]: v }));

  const vipOptions     = lb.vips.length > 0 ? lb.vips.map(v => v.ip) : ['172.30.30.11'];
  const isFormComplete = !!(form.name.trim() && form.vip && form.protocol && form.port && form.routingAlgo && form.poolName && savedMembers.length > 0);

  const saveMember = () => {
    if (!newMember.member || !newMember.ip || !newMember.port) return;
    setSavedMembers(prev => [...prev, { ...newMember, id: `pm-${Date.now()}` }]);
    setNewMember({ member: '', ip: '', port: '', weight: '', maxConnections: '' });
  };

  const handleCreate = () => {
    if (!isFormComplete || isCreating) return;
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setToast({ type: 'success', msg: 'Virtual server created successfully.' });
      setTimeout(() => { setToast(null); onNavigate('lb-detail', lb.id); }, 1800);
    }, 1500);
  };

  const STEP_DEFS = [
    { title: 'Host Details',              sub: 'Name and VIP assignment' },
    { title: 'Listener & Routing',        sub: 'Protocol, port and routing algorithm' },
    { title: 'Pool Configuration',        sub: 'Define destination endpoint for traffic' },
  ];

  const NameIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
  const VipIconSm   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/></svg>;
  const ProtoIconSm = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h20M12 2v20"/></svg>;
  const PortIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6v6H9z"/></svg>;
  const AlgoIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
  const PoolIconSm  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>;
  const MbrIconSm   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="8" rx="1"/><rect x="2" y="13" width="20" height="8" rx="1"/></svg>;

  const SUMMARY = [
    { label: 'Name',              value: form.name       || '—', icon: <NameIconSm />  },
    { label: 'VIP',               value: form.vip        || '—', icon: <VipIconSm />   },
    { label: 'Protocol',          value: form.protocol   || '—', icon: <ProtoIconSm /> },
    { label: 'Port',              value: form.port       || '—', icon: <PortIconSm />  },
    { label: 'Routing Algorithm', value: form.routingAlgo || '—', icon: <AlgoIconSm /> },
    { label: 'Pool Name',         value: form.poolName   || '—', icon: <PoolIconSm />  },
    { label: 'Pool Members',      value: savedMembers.length > 0 ? `${savedMembers.length} member(s)` : '—', icon: <MbrIconSm /> },
  ];

  /* inline member table helper */
  const MemberTableRow = ({ isNew }) => isNew ? (
    <tr style={{ background: 'var(--color-surface-1)' }}>
      <td style={{ padding: '6px 6px' }}>
        <select className="vm-select" style={{ fontSize: 12, padding: '4px 8px' }} value={newMember.member} onChange={e => setNM('member', e.target.value)}>
          <option value="">Select node</option>
          <option value="test-node321">test-node321</option>
          <option value="test-node322">test-node322</option>
          <option value="test-node323">test-node323</option>
        </select>
      </td>
      <td style={{ padding: '6px 6px' }}>
        <select className="vm-select" style={{ fontSize: 12, padding: '4px 8px' }} value={newMember.ip} onChange={e => setNM('ip', e.target.value)}>
          <option value="">Select IP</option>
          <option value="10.0.0.0/24">10.0.0.0/24</option>
          <option value="10.0.0.64/26">10.0.0.64/26</option>
        </select>
      </td>
      <td style={{ padding: '6px 6px' }}><input className="vm-input" style={{ fontSize: 12, padding: '4px 8px', width: 64 }} type="number" placeholder="80" value={newMember.port} onChange={e => setNM('port', e.target.value)} /></td>
      <td style={{ padding: '6px 6px' }}><input className="vm-input" style={{ fontSize: 12, padding: '4px 8px', width: 52 }} type="number" placeholder="1" value={newMember.weight} onChange={e => setNM('weight', e.target.value)} /></td>
      <td style={{ padding: '6px 6px' }}><input className="vm-input" style={{ fontSize: 12, padding: '4px 8px', width: 78 }} type="number" placeholder="200" value={newMember.maxConnections} onChange={e => setNM('maxConnections', e.target.value)} /></td>
      <td style={{ padding: '6px 6px' }}><Button variant="primary" size="sm" onClick={saveMember} disabled={!newMember.member || !newMember.ip || !newMember.port}>Save</Button></td>
    </tr>
  ) : null;

  const renderStep = i => {
    switch (i) {
      case 0: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. test-VS1"
                value={form.name} onChange={e => setF('name', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">VIP <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.vip} onChange={e => setF('vip', e.target.value)}>
                <option value="">Select VIP</option>
                {vipOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
        </div>
      );
      case 1: return (
        <div className="vm-step-body">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Protocol <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.protocol} onChange={e => setF('protocol', e.target.value)}>
                <option value="">Select protocol</option>
                <option value="HTTP">HTTP</option>
                <option value="HTTPS">HTTPS</option>
                <option value="TCP">TCP</option>
              </select>
            </div>
            <div className="vm-field">
              <label className="vm-label">Port <span className="vm-req">*</span></label>
              <input className="vm-input" type="number" placeholder="e.g. 80"
                value={form.port} onChange={e => setF('port', e.target.value)} />
            </div>
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">Routing Algorithm <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.routingAlgo} onChange={e => setF('routingAlgo', e.target.value)}>
                <option value="">Select algorithm</option>
                <option value="Round Robin">Round Robin</option>
                <option value="Least Connections">Least Connections</option>
                <option value="IP Hash">IP Hash</option>
                <option value="Random">Random</option>
              </select>
            </div>
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <button
                type="button"
                style={{ fontSize: 12.5, color: 'var(--color-brand-teal)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline', fontFamily: 'var(--font-body)' }}
                onClick={() => {}}
              >
                ⚙ Advanced settings
              </button>
            </div>
          </div>
        </div>
      );
      case 2: return (
        <div className="vm-step-body">
          {/* Pool Name */}
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 12px' }}>Pool Name</h4>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <div className="vm-field" style={{ flex: 1, margin: 0 }}>
                <label className="vm-label">Pool Name <span className="vm-req">*</span></label>
                <input className="vm-input" placeholder="e.g. pool-12234"
                  value={form.poolName} onChange={e => { setF('poolName', e.target.value); setPoolSaved(false); }} />
              </div>
              <Button variant="ghost" size="sm" onClick={() => setPoolSaved(true)} disabled={!form.poolName.trim()}>Save</Button>
            </div>
            {poolSaved && form.poolName && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#10B981', display: 'flex', alignItems: 'center', gap: 4 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Pool name saved
              </div>
            )}
          </div>

          {/* Pool Member Protocol */}
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 12px' }}>Pool Member Protocol</h4>
            <div className="vm-field">
              <label className="vm-label">Protocol</label>
              <select className="vm-select" value={form.memberProtocol} onChange={e => setF('memberProtocol', e.target.value)}>
                <option value="">Select protocol</option>
                <option value="HTTP">HTTP</option>
                <option value="HTTPS">HTTPS</option>
                <option value="TCP">TCP</option>
              </select>
            </div>
          </div>

          {/* Health Check */}
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 12px' }}>Health Check</h4>
            <div className="vm-form-grid">
              <div className="vm-field">
                <label className="vm-label">Interval (sec) <span className="vm-req">*</span></label>
                <input className="vm-input" type="number" placeholder="30" value={form.health.interval} onChange={e => setH('interval', e.target.value)} />
              </div>
              <div className="vm-field">
                <label className="vm-label">Pass <span className="vm-req">*</span></label>
                <input className="vm-input" type="number" placeholder="3" value={form.health.pass} onChange={e => setH('pass', e.target.value)} />
              </div>
              <div className="vm-field">
                <label className="vm-label">Fail <span className="vm-req">*</span></label>
                <input className="vm-input" type="number" placeholder="3" value={form.health.fail} onChange={e => setH('fail', e.target.value)} />
              </div>
              <div className="vm-field">
                <label className="vm-label">URL Type <span className="vm-req">*</span></label>
                <select className="vm-select" value={form.health.urlType} onChange={e => setH('urlType', e.target.value)}>
                  <option value="">Select type</option>
                  <option value="pre-fix">pre-fix</option>
                  <option value="exact">exact</option>
                  <option value="regex">regex</option>
                </select>
              </div>
              <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                <label className="vm-label">URL <span className="vm-req">*</span></label>
                <input className="vm-input" placeholder="e.g. /api.example" value={form.health.url} onChange={e => setH('url', e.target.value)} />
              </div>
              <div className="vm-field">
                <label className="vm-label">Response Body <span className="vm-req">*</span></label>
                <input className="vm-input" placeholder="e.g. OK" value={form.health.responseBody} onChange={e => setH('responseBody', e.target.value)} />
              </div>
              <div className="vm-field">
                <label className="vm-label">Status Code <span className="vm-req">*</span></label>
                <input className="vm-input" type="number" placeholder="200" value={form.health.statusCode} onChange={e => setH('statusCode', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Pool Members inline table */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 12px' }}>Pool Members</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {['Member', 'IP', 'Port', 'Weight', 'Max Connections', ''].map(h => (
                      <th key={h} style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: 11, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {savedMembers.map(m => (
                    <tr key={m.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '8px 8px', fontWeight: 600 }}>{m.member}</td>
                      <td style={{ padding: '8px 8px', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>{m.ip}</td>
                      <td style={{ padding: '8px 8px' }}>{m.port}</td>
                      <td style={{ padding: '8px 8px' }}>{m.weight || 1}</td>
                      <td style={{ padding: '8px 8px' }}>{m.maxConnections || 200}</td>
                      <td style={{ padding: '8px 8px' }}>
                        <button title="Edit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px', borderRadius: 5, display: 'flex', alignItems: 'center' }}
                          onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-secondary)'}
                          onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}>
                          <EditIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                  <MemberTableRow isNew />
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/') onNavigate('dashboard');
          else if (path === 'lb-list') onNavigate('load-balancers');
          else if (path === 'lb-detail') onNavigate('lb-detail', lb.id);
          else onNavigate(path);
        }}
        items={[
          { label: 'Networking' },
          { label: 'Load Balancers', path: 'lb-list' },
          { label: lb.name, path: 'lb-detail' },
          { label: 'Add Virtual Server' },
        ]}
      />
      <PageHeader
        icon={<NetworkSvg />}
        title="Add Virtual Server"
        subtitle={`Virtual Server for: ${lb.name}`}
        showBack onBack={() => onNavigate('lb-detail', lb.id)}
      />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((def, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{def.title}</span>
                      <span className="step-wizard__subtitle">{def.sub}</span>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {renderStep(i)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Panel */}
        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><NetworkSvg /></div>
            <div>
              <h3 className="vm-summary__title">Configuration Summary</h3>
              <p className="vm-summary__subtitle">Review your virtual server details</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(row => (
              <div key={row.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{row.icon}</span>
                <span className="vm-summary__key">{row.label}</span>
                <span className={`vm-summary__val${row.value === '—' ? ' vm-summary__val--empty' : ''}`}>{row.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${isFormComplete && !isCreating ? '' : ' vm-summary__cta--disabled'}`}
              disabled={!isFormComplete || isCreating}
              onClick={handleCreate}>
              {isCreating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Virtual Server'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
          {toast && (
            <div className={`vm-toast vm-toast--${toast.type}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Virtual Server Detail ─────────────────────────────────────────────────────
function VirtualServerDetailPage({ vsId, onNavigate }) {
  const allVS = SAMPLE_LBS.flatMap(lb => lb.virtualServers.map(vs => ({ ...vs, lbId: lb.id, lbName: lb.name })));
  const vs    = allVS.find(v => v.id === vsId) || allVS[0];
  const lb    = SAMPLE_LBS.find(l => l.id === vs?.lbId) || SAMPLE_LBS[0];
  const [activeTab,    setActiveTab]    = useState('overview');
  const [poolExpanded, setPoolExpanded] = useState(true);

  const tabs = [
    { id: 'overview',      label: 'Overview' },
    { id: 'pool-config',   label: 'Pool Configuration' },
    { id: 'routing-rules', label: 'Routing Rules' },
  ];

  const memberColumns = [
    { key: 'member', label: 'Member',          render: m => <span style={{ fontWeight: 600, fontSize: 12.5 }}>{m.member}</span> },
    { key: 'ip',     label: 'IP',     width: '130px', render: m => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{m.ip}</span> },
    { key: 'port',   label: 'Port',   width: '70px',  render: m => <span style={{ fontSize: 12 }}>{m.port}</span> },
    { key: 'weight', label: 'Weight', width: '75px',  render: m => <span style={{ fontSize: 12 }}>{m.weight}</span> },
    { key: 'maxConn',label: 'Max Connections', width: '140px', render: m => <span style={{ fontSize: 12 }}>{m.maxConnections}</span> },
    { key: 'action', label: 'Action', width: '70px',  render: () => (
      <button title="Edit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px', borderRadius: 5, display: 'flex', alignItems: 'center' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-secondary)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}>
        <EditIcon />
      </button>
    )},
  ];

  const routeRuleColumns = [
    { key: 'ifPath', label: 'IF PATH', render: r => <span style={{ fontSize: 12 }}>{r.ifPath}</span> },
    { key: 'then',   label: 'THEN',    render: r => <span style={{ fontSize: 12 }}>{r.then}</span> },
    { key: 'ruleId', label: 'Rule ID', width: '140px', render: r => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--color-text-muted)' }}>{r.ruleId}</span> },
  ];

  const InfoCard = ({ cols = 2, rows }) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 14 }}>
      {rows.map(r => (
        <div key={r.label} style={{ padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface-1)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginBottom: 4 }}>{r.label}</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.value}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/') onNavigate('dashboard');
          else if (path === 'lb-list') onNavigate('load-balancers');
          else if (path === 'lb-detail') onNavigate('lb-detail', lb.id);
          else onNavigate(path);
        }}
        items={[
          { label: 'Networking' },
          { label: 'Load Balancers', path: 'lb-list' },
          { label: lb.name, path: 'lb-detail' },
          { label: vs?.name || 'Virtual Server' },
        ]}
      />

      <div className="vm-dh">
        <div className="vm-dh__icon"><NetworkSvg /></div>
        <div className="vm-dh__info">
          <div className="vm-dh__name-row">
            <h1 className="vm-dh__name">{vs?.name || '—'}</h1>
            <StatusBadge status={vs?.status === 'active' ? 'running' : 'pending'} />
          </div>
          <div className="vm-dh__meta">
            <span>{lb.name}</span>
            <span className="vm-dh__meta-sep">·</span>
            <span>{vs?.protocol}</span>
            <span className="vm-dh__meta-sep">·</span>
            <span>Port {vs?.port}</span>
            <span className="vm-dh__meta-sep">·</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>{vs?.vip}</span>
            <span className="vm-dh__meta-sep">·</span>
            <span>{vs?.routingAlgo}</span>
          </div>
        </div>
        <div className="vm-dh__actions">
          <button className="vm-dh__btn vm-dh__btn--ghost"><DotsIcon /></button>
        </div>
      </div>

      <div className="vm-dtabs">
        {tabs.map(t => (
          <button key={t.id} className={`vm-dtab${activeTab === t.id ? ' vm-dtab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="vm-dtab-body">
        {activeTab === 'overview' && (
          <div className="vm-bento" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <div className="vm-bento-card">
              <p className="vm-bento-eyebrow">Basic Details</p>
              <div className="vm-bento-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                {[
                  { k: 'Load Balancer', v: lb.name },
                  { k: 'Created',       v: vs?.created },
                  { k: 'Last Updated',  v: vs?.updatedAt },
                ].map(({ k, v }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className="vm-bento-kv__val">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="vm-bento-card">
              <p className="vm-bento-eyebrow">Listener & Routing</p>
              <div className="vm-bento-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                {[
                  { k: 'Protocol',          v: vs?.protocol,    mono: false },
                  { k: 'Port',              v: vs?.port,        mono: true  },
                  { k: 'VIP',               v: vs?.vip,         mono: true  },
                  { k: 'Routing Algorithm', v: vs?.routingAlgo, mono: false },
                ].map(({ k, v, mono }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className={`vm-bento-kv__val${mono ? ' vm-bento-kv__val--mono' : ''}`}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pool-config' && (
          <div className="vm-dtsec">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Button variant="primary" size="sm" onClick={() => onNavigate('configure-pool', vs?.id)}>
                Configure Pool
              </Button>
            </div>
            {vs?.pool ? (
              <div style={{ border: '1px solid var(--color-border)', borderRadius: 12, overflow: 'hidden' }}>
                <div
                  onClick={() => setPoolExpanded(p => !p)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: 'var(--color-surface-1)', cursor: 'pointer', borderBottom: poolExpanded ? '1px solid var(--color-border)' : 'none' }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--color-text-primary)' }}>{vs.pool.name}</div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    style={{ transform: poolExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 200ms', color: 'var(--color-text-muted)' }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
                {poolExpanded && <DataTable columns={memberColumns} rows={vs.pool.members} />}
              </div>
            ) : (
              <EmptyState
                icon={<NetworkSvg />}
                title="No pool configured"
                description="Configure a pool to define the destination endpoints for this virtual server."
                action={<Button variant="primary" size="sm" onClick={() => onNavigate('configure-pool', vs?.id)}>Configure Pool</Button>}
              />
            )}
          </div>
        )}

        {activeTab === 'routing-rules' && (
          <div className="vm-dtsec">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Button variant="primary" size="sm" onClick={() => onNavigate('configure-routing', vs?.id)}>
                Configure Routing Rule
              </Button>
            </div>
            {vs?.routingRules && vs.routingRules.length > 0 ? (
              <DataTable columns={routeRuleColumns} rows={vs.routingRules} />
            ) : (
              <EmptyState
                icon={<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
                title="No routing rules configured"
                description="Add routing rules to control how traffic is forwarded to your pool members."
                action={<Button variant="primary" size="sm" onClick={() => onNavigate('configure-routing', vs?.id)}>Configure Routing Rule</Button>}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Configure Pool ────────────────────────────────────────────────────────────
function ConfigurePoolPage({ vsId, onNavigate }) {
  const allVS   = SAMPLE_LBS.flatMap(lb => lb.virtualServers.map(vs => ({ ...vs, lbId: lb.id })));
  const vs      = allVS.find(v => v.id === vsId) || allVS[0];
  const lb      = SAMPLE_LBS.find(l => l.id === vs?.lbId) || SAMPLE_LBS[0];
  const ep      = vs?.pool; // existing pool

  const [form, setForm] = useState({
    poolName: ep?.name || '',
    protocol: ep?.memberProtocol || '',
    health: {
      interval:     ep?.health?.interval?.toString()     || '',
      pass:         ep?.health?.pass?.toString()         || '',
      fail:         ep?.health?.fail?.toString()         || '',
      url:          ep?.health?.url                      || '',
      responseBody: ep?.health?.responseBody             || '',
      statusCode:   ep?.health?.statusCode?.toString()   || '',
    },
  });
  const [savedMembers, setSavedMembers] = useState(ep?.members || []);
  const [newMember,    setNewMember]    = useState({ member: '', ip: '', port: '', weight: '', maxConnections: '' });
  const [toast, setToast] = useState(null);

  const setF  = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setH  = (k, v) => setForm(f => ({ ...f, health: { ...f.health, [k]: v } }));
  const setNM = (k, v) => setNewMember(nm => ({ ...nm, [k]: v }));

  const saveMember = () => {
    if (!newMember.member || !newMember.ip || !newMember.port) return;
    setSavedMembers(prev => [...prev, { ...newMember, id: `pm-${Date.now()}` }]);
    setNewMember({ member: '', ip: '', port: '', weight: '', maxConnections: '' });
    setToast({ type: 'success', msg: 'Member added.' });
    setTimeout(() => setToast(null), 2000);
  };

  const Section = ({ title, children }) => (
    <div className="step-wizard__card step-wizard__card--active" style={{ marginBottom: 16 }}>
      <div style={{ padding: '16px 20px 0' }}>
        <h3 style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>{title}</h3>
      </div>
      <div style={{ padding: '14px 20px 20px' }}>{children}</div>
    </div>
  );

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/') onNavigate('dashboard');
          else if (path === 'lb-list') onNavigate('load-balancers');
          else if (path === 'lb-detail') onNavigate('lb-detail', lb.id);
          else if (path === 'vs-detail') onNavigate('vs-detail', vs?.id);
          else onNavigate(path);
        }}
        items={[
          { label: 'Networking' },
          { label: 'Load Balancers', path: 'lb-list' },
          { label: lb.name, path: 'lb-detail' },
          { label: vs?.name || 'Virtual Server', path: 'vs-detail' },
          { label: 'Configure Pool' },
        ]}
      />
      <PageHeader
        icon={<NetworkSvg />}
        title="Configure Pool"
        subtitle={`Pool for: ${vs?.name || '—'}`}
        showBack onBack={() => onNavigate('vs-detail', vs?.id)}
      />

      <div style={{ maxWidth: 740 }}>
        <Section title="Pool Configuration">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Pool Name <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. pool-12234"
                value={form.poolName} onChange={e => setF('poolName', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Member Protocol <span className="vm-req">*</span></label>
              <select className="vm-select" value={form.protocol} onChange={e => setF('protocol', e.target.value)}>
                <option value="">Select protocol</option>
                <option value="HTTP">HTTP</option>
                <option value="HTTPS">HTTPS</option>
                <option value="TCP">TCP</option>
              </select>
            </div>
          </div>
        </Section>

        <Section title="Health Check">
          <div className="vm-form-grid">
            <div className="vm-field">
              <label className="vm-label">Interval (sec) <span className="vm-req">*</span></label>
              <input className="vm-input" type="number" placeholder="30" value={form.health.interval} onChange={e => setH('interval', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Pass <span className="vm-req">*</span></label>
              <input className="vm-input" type="number" placeholder="3" value={form.health.pass} onChange={e => setH('pass', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Fail <span className="vm-req">*</span></label>
              <input className="vm-input" type="number" placeholder="3" value={form.health.fail} onChange={e => setH('fail', e.target.value)} />
            </div>
            <div className="vm-field">
              <label className="vm-label">Status Code <span className="vm-req">*</span></label>
              <input className="vm-input" type="number" placeholder="200" value={form.health.statusCode} onChange={e => setH('statusCode', e.target.value)} />
            </div>
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">URL <span className="vm-req">*</span></label>
              <input className="vm-input" placeholder="e.g. /api.example" value={form.health.url} onChange={e => setH('url', e.target.value)} />
            </div>
            <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="vm-label">Response Body</label>
              <input className="vm-input" placeholder="e.g. OK" value={form.health.responseBody} onChange={e => setH('responseBody', e.target.value)} />
            </div>
          </div>
        </Section>

        <Section title="Pool Members">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Member', 'IP', 'Port', 'Weight', 'Max Connections', ''].map(h => (
                    <th key={h} style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {savedMembers.map(m => (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '8px 8px', fontWeight: 600 }}>{m.member}</td>
                    <td style={{ padding: '8px 8px', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>{m.ip}</td>
                    <td style={{ padding: '8px 8px' }}>{m.port}</td>
                    <td style={{ padding: '8px 8px' }}>{m.weight || 1}</td>
                    <td style={{ padding: '8px 8px' }}>{m.maxConnections || 200}</td>
                    <td style={{ padding: '8px 8px' }}>
                      <button title="Edit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '4px', borderRadius: 5, display: 'flex', alignItems: 'center' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}>
                        <EditIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Add Member row */}
          <div style={{ marginTop: 14, padding: '14px 0 0', borderTop: '1px solid var(--color-border)' }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', margin: '0 0 10px' }}>Add Member</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className="vm-field" style={{ flex: '1 1 130px', margin: 0 }}>
                <label className="vm-label">Node</label>
                <select className="vm-select" value={newMember.member} onChange={e => setNM('member', e.target.value)}>
                  <option value="">Select node</option>
                  <option value="test-node321">test-node321</option>
                  <option value="test-node322">test-node322</option>
                </select>
              </div>
              <div className="vm-field" style={{ flex: '1 1 120px', margin: 0 }}>
                <label className="vm-label">IP</label>
                <select className="vm-select" value={newMember.ip} onChange={e => setNM('ip', e.target.value)}>
                  <option value="">Select IP</option>
                  <option value="10.0.0.0/24">10.0.0.0/24</option>
                  <option value="10.0.0.64/26">10.0.0.64/26</option>
                </select>
              </div>
              <div className="vm-field" style={{ flex: '0 0 80px', margin: 0 }}>
                <label className="vm-label">Port</label>
                <input className="vm-input" type="number" placeholder="80" value={newMember.port} onChange={e => setNM('port', e.target.value)} />
              </div>
              <div className="vm-field" style={{ flex: '0 0 72px', margin: 0 }}>
                <label className="vm-label">Weight</label>
                <input className="vm-input" type="number" placeholder="1" value={newMember.weight} onChange={e => setNM('weight', e.target.value)} />
              </div>
              <div className="vm-field" style={{ flex: '0 0 100px', margin: 0 }}>
                <label className="vm-label">Max Conn.</label>
                <input className="vm-input" type="number" placeholder="200" value={newMember.maxConnections} onChange={e => setNM('maxConnections', e.target.value)} />
              </div>
              <Button variant="primary" size="sm" icon={<PlusIcon />}
                onClick={saveMember}
                disabled={!newMember.member || !newMember.ip || !newMember.port}
                style={{ flexShrink: 0, alignSelf: 'flex-end', marginBottom: 1 }}>
                Add Member
              </Button>
            </div>
          </div>
        </Section>

        {toast && (
          <div className={`vm-toast vm-toast--${toast.type}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Configure Routing ─────────────────────────────────────────────────────────
function ConfigureRoutingPage({ vsId, onNavigate }) {
  const allVS = SAMPLE_LBS.flatMap(lb => lb.virtualServers.map(vs => ({ ...vs, lbId: lb.id })));
  const vs    = allVS.find(v => v.id === vsId) || allVS[0];
  const lb    = SAMPLE_LBS.find(l => l.id === vs?.lbId) || SAMPLE_LBS[0];

  const [matchType,    setMatchType]    = useState('match');
  const [pathValue,    setPathValue]    = useState('');
  const [forwardTo,    setForwardTo]    = useState('');
  const [stagedRules,  setStagedRules]  = useState([...(vs?.routingRules || [])]);
  const [toast, setToast] = useState(null);

  const canAddRule = !!(pathValue.trim() && forwardTo);

  const addRule = () => {
    if (!canAddRule) return;
    const idx = stagedRules.length + 1;
    setStagedRules(prev => [...prev, {
      id:     `rule-${Date.now()}`,
      ifPath: `${matchType === 'match' ? 'Match Type' : 'Exact'}: ${pathValue}`,
      then:   forwardTo,
      ruleId: `rule-${idx.toString().padStart(3, '0')}`,
    }]);
    setPathValue('');
    setForwardTo('');
    setToast({ type: 'success', msg: 'Rule added.' });
    setTimeout(() => setToast(null), 2000);
  };

  const targetOptions = ['default-target 1', 'default-target 2', vs?.pool?.name].filter(Boolean);

  const ruleColumns = [
    { key: 'ifPath', label: 'IF PATH', render: r => <span style={{ fontSize: 12 }}>{r.ifPath}</span> },
    { key: 'then',   label: 'THEN',    render: r => <span style={{ fontSize: 12 }}>{r.then}</span>   },
    { key: 'ruleId', label: 'Rule ID', width: '140px', render: r => (
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--color-text-muted)' }}>{r.ruleId}</span>
    )},
  ];

  return (
    <div>
      <Breadcrumb
        onNavigate={path => {
          if (path === '/') onNavigate('dashboard');
          else if (path === 'lb-list') onNavigate('load-balancers');
          else if (path === 'lb-detail') onNavigate('lb-detail', lb.id);
          else if (path === 'vs-detail') onNavigate('vs-detail', vs?.id);
          else onNavigate(path);
        }}
        items={[
          { label: 'Networking' },
          { label: 'Load Balancers', path: 'lb-list' },
          { label: lb.name, path: 'lb-detail' },
          { label: vs?.name || 'Virtual Server', path: 'vs-detail' },
          { label: 'Configure Routing' },
        ]}
      />
      <PageHeader
        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
        title="Configure Routing"
        subtitle={`Rules for: ${vs?.name || '—'}`}
        showBack onBack={() => onNavigate('vs-detail', vs?.id)}
      />

      <div style={{ maxWidth: 740 }}>
        {/* Insert Rule */}
        <div className="step-wizard__card step-wizard__card--active" style={{ marginBottom: 16 }}>
          <div style={{ padding: '16px 20px 0' }}>
            <h3 style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>Insert Rule</h3>
          </div>
          <div style={{ padding: '14px 20px 20px' }}>
            <div className="vm-form-grid" style={{ marginBottom: 16 }}>
              <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                <label className="vm-label">IF PATH <span className="vm-req">*</span></label>
                <div style={{ display: 'flex', gap: 20, marginBottom: 10 }}>
                  {[{ value: 'match', label: 'Match Type' }, { value: 'exact', label: 'Exact' }].map(opt => (
                    <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, color: 'var(--color-text-secondary)' }}>
                      <input type="radio" name="matchType" checked={matchType === opt.value}
                        onChange={() => setMatchType(opt.value)}
                        style={{ accentColor: 'var(--color-brand-teal)' }} />
                      {opt.label}
                    </label>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--color-text-muted)', flexShrink: 0 }}>is</span>
                  <input className="vm-input" style={{ flex: 1 }} placeholder="e.g. api.example.com"
                    value={pathValue} onChange={e => setPathValue(e.target.value)} />
                </div>
              </div>
              <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
                <label className="vm-label">THEN — Forward to <span className="vm-req">*</span></label>
                <select className="vm-select" value={forwardTo} onChange={e => setForwardTo(e.target.value)}>
                  <option value="">Select forwarding target</option>
                  {targetOptions.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={addRule} disabled={!canAddRule}>Add Rule</Button>
          </div>
        </div>

        {/* Staged rules */}
        <div className="step-wizard__card step-wizard__card--active" style={{ marginBottom: 16 }}>
          <div style={{ padding: '16px 20px 0' }}>
            <h3 style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>Staged Rules</h3>
          </div>
          <div style={{ padding: '14px 20px 20px' }}>
            {stagedRules.length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                No rules added yet. Define a rule above and click Add Rule.
              </div>
            ) : (
              <DataTable columns={ruleColumns} rows={stagedRules} />
            )}
          </div>
        </div>

        {toast && (
          <div className={`vm-toast vm-toast--${toast.type}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECURITY GROUPS & NAT GATEWAY
// ══════════════════════════════════════════════════════════════════════════════

/* ── Sample data ──────────────────────────────────────────────────────────── */
const SAMPLE_SECURITY_GROUPS = [
  { id: 'sg-001', name: 'web-servers-sg',      managedBy: 'john.doe', status: 'active',  created: '2 days ago',  updated: '1 hour ago'   },
  { id: 'sg-002', name: 'db-access-sg',        managedBy: 'sarah.k',  status: 'active',  created: '5 days ago',  updated: '3 hours ago'  },
  { id: 'sg-003', name: 'lb-frontend-sg',      managedBy: 'admin',    status: 'active',  created: '1 week ago',  updated: '1 day ago'    },
  { id: 'sg-004', name: 'k8s-cluster-sg',      managedBy: 'john.doe', status: 'pending', created: '2 weeks ago', updated: '5 days ago'   },
  { id: 'sg-005', name: 'test-security-group', managedBy: 'user',     status: 'active',  created: '3 days ago',  updated: '2 hours ago'  },
];

const SG_RULES_DATA = {
  'sg-001': [
    { id: 'r001', direction: 'Inbound',  port: '80',  network: '0.0.0.0/0',    protocol: 'TCP', ipVersion: 'IPv4', created: '2 days ago', status: 'active' },
    { id: 'r002', direction: 'Inbound',  port: '443', network: '0.0.0.0/0',    protocol: 'TCP', ipVersion: 'IPv4', created: '2 days ago', status: 'active' },
    { id: 'r003', direction: 'Outbound', port: '22',  network: '10.0.0.0/8',   protocol: 'TCP', ipVersion: 'IPv4', created: '1 day ago',  status: 'active' },
  ],
  'sg-002': [
    { id: 'r004', direction: 'Inbound',  port: '5432',network: '10.0.1.0/24',  protocol: 'TCP', ipVersion: 'IPv4', created: '5 days ago', status: 'active' },
    { id: 'r005', direction: 'Inbound',  port: '3306',network: '10.0.2.0/24',  protocol: 'TCP', ipVersion: 'IPv4', created: '4 days ago', status: 'active' },
  ],
  'sg-003': [
    { id: 'r006', direction: 'Inbound',  port: '80',  network: '0.0.0.0/0',    protocol: 'TCP', ipVersion: 'IPv4', created: '1 week ago',  status: 'active' },
    { id: 'r007', direction: 'Inbound',  port: '443', network: '0.0.0.0/0',    protocol: 'TCP', ipVersion: 'IPv4', created: '1 week ago',  status: 'active' },
  ],
  'sg-004': [],
  'sg-005': [
    { id: 'r009', direction: 'Inbound',  port: '80',  network: '0.0.0.0/0',    protocol: 'TCP', ipVersion: 'IPv4', created: '3 days ago', status: 'active' },
  ],
};

const SAMPLE_NATS = [
  { id: 'nat-001', name: 'Public-IP_765', status: 'allocated', targetIp: '10.1.2.108', publicIp: '192.168.1.20', allocated: '1 day ago',   az: 'AZ1', resourceType: 'Virtual Machine', resource: 'web-prod-01'   },
  { id: 'nat-002', name: 'Public-IP_312', status: 'allocated', targetIp: '10.1.3.42',  publicIp: '192.168.1.35', allocated: '3 days ago',  az: 'AZ2', resourceType: 'Load Balancer',   resource: 'lb-prod-01'    },
  { id: 'nat-003', name: 'Public-IP_891', status: 'pending',   targetIp: '10.1.4.101', publicIp: '192.168.2.10', allocated: '1 week ago',  az: 'AZ1', resourceType: 'Virtual Machine', resource: 'db-master-01'  },
  { id: 'nat-004', name: 'Public-IP_234', status: 'allocated', targetIp: '10.2.1.55',  publicIp: '192.168.2.44', allocated: '2 weeks ago', az: 'AZ3', resourceType: 'Virtual Machine', resource: 'app-server-02' },
];

const NAT_POLICY_RULES = {
  'nat-001': [
    { id: 'pr-001', name: 'policy_rule-98', protocol: 'TCP', port: '80',  source: '10.0.0.0/24',  action: 'Allow', created: '1 day ago',    updated: '1 day ago'    },
    { id: 'pr-002', name: 'policy_rule-99', protocol: 'TCP', port: '443', source: '10.0.1.0/24',  action: 'Allow', created: '12 hours ago', updated: '12 hours ago' },
  ],
  'nat-002': [
    { id: 'pr-003', name: 'allow-http',     protocol: 'TCP', port: '80',  source: '0.0.0.0/0',    action: 'Allow', created: '3 days ago',   updated: '3 days ago'   },
  ],
  'nat-003': [],
  'nat-004': [
    { id: 'pr-004', name: 'block-dns',      protocol: 'UDP', port: '53',  source: '172.16.0.0/12',action: 'Deny',  created: '2 weeks ago',  updated: '1 week ago'   },
  ],
};

const PREDEFINED_PORT_MAP = {
  'HTTP (port 80)':   '80',
  'HTTPS (port 443)': '443',
  'SSH (port 22)':    '22',
  'Custom':           '',
};

/* ── Info notice ──────────────────────────────────────────────────────────── */
function InfoNotice({ children }) {
  return (
    <div className="portal-info-notice">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span>{children}</span>
    </div>
  );
}

/* ── Toast notification ───────────────────────────────────────────────────── */
function PortalToast({ message, onDismiss }) {
  React.useEffect(() => { const t = setTimeout(onDismiss, 3500); return () => clearTimeout(t); }, [onDismiss]);
  return (
    <div className="portal-toast portal-toast--success">
      <span className="portal-toast__icon">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </span>
      <span className="portal-toast__message">{message}</span>
      <button className="portal-toast__close" onClick={onDismiss}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  );
}

/* ── Staged Rules Table (shared) ─────────────────────────────────────────── */
function StagedRulesTable({ rules, onRemove }) {
  if (!rules.length) return null;
  return (
    <div style={{ marginTop: 16 }}>
      <p className="sg-staged-label">Staged Rules ({rules.length})</p>
      <div className="data-table-wrap">
        <table className="data-table" style={{ fontSize: 12 }}>
          <thead>
            <tr>
              <th>Protocol</th><th>IP Version</th><th>Direction</th>
              <th>Predefined Port</th><th>Port No.</th><th>Network Address</th>
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {rules.map(r => (
              <tr key={r.id}>
                <td><span className="sg-proto-badge">{r.protocol}</span></td>
                <td>{r.ipVersion}</td>
                <td><span className={`sg-dir-badge sg-dir-badge--${r.direction.toLowerCase()}`}>{r.direction}</span></td>
                <td>{r.predefinedPort}</td>
                <td><span className="cell-mono">{r.portNum || '—'}</span></td>
                <td><span className="cell-mono">{r.network}</span></td>
                <td>
                  <button className="sg-delete-rule-btn" onClick={() => onRemove(r.id)} title="Remove rule">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Rule Form Fields (shared) ───────────────────────────────────────────── */
function RuleFormFields({ ruleForm, setRF }) {
  return (
    <div className="vm-form-grid">
      <div className="vm-field">
        <label className="vm-label">Protocol <span className="vm-req">*</span></label>
        <select className="vm-select" value={ruleForm.protocol} onChange={e => setRF('protocol', e.target.value)}>
          <option value="">Select protocol</option>
          {['TCP','UDP','All TCP','All UDP','ICMP'].map(p => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="vm-field">
        <label className="vm-label">IP Version <span className="vm-req">*</span></label>
        <select className="vm-select" value={ruleForm.ipVersion} onChange={e => setRF('ipVersion', e.target.value)}>
          <option value="">Select version</option>
          {['IPv4','IPv6'].map(v => <option key={v}>{v}</option>)}
        </select>
      </div>
      <div className="vm-field">
        <label className="vm-label">Direction <span className="vm-req">*</span></label>
        <select className="vm-select" value={ruleForm.direction} onChange={e => setRF('direction', e.target.value)}>
          <option value="">Select direction</option>
          {['Inbound','Outbound'].map(d => <option key={d}>{d}</option>)}
        </select>
      </div>
      <div className="vm-field">
        <label className="vm-label">Predefined Ports <span className="vm-req">*</span></label>
        <select className="vm-select" value={ruleForm.predefinedPort} onChange={e => setRF('predefinedPort', e.target.value)}>
          <option value="">Select port</option>
          {Object.keys(PREDEFINED_PORT_MAP).map(p => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
        <label className="vm-label">Network Address <span className="vm-req">*</span></label>
        <input className="vm-input" placeholder="e.g. 0.0.0.0/0"
          value={ruleForm.network} onChange={e => setRF('network', e.target.value)} />
        <span className="vm-field-hint">Enter a valid CIDR range (e.g. 0.0.0.0/0 for all traffic).</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SECURITY GROUPS — Listing
   ═══════════════════════════════════════════════════════════════════════════ */
function SecurityGroupsPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_SECURITY_GROUPS.filter(sg =>
    sg.name.toLowerCase().includes(search.toLowerCase()) ||
    sg.managedBy.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'name', label: 'Name', render: sg => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{sg.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{sg.id}</div>
      </div>
    )},
    { key: 'managedBy', label: 'Managed By', render: sg => <span className="cell-mono">{sg.managedBy}</span> },
    { key: 'status', label: 'Status', width: '120px', render: sg => <StatusBadge status={sg.status} /> },
    { key: 'created', label: 'Created', width: '130px', render: sg => <span className="cell-muted">{sg.created}</span> },
    { key: 'updated', label: 'Last Updated', width: '130px', render: sg => <span className="cell-muted">{sg.updated}</span> },
    { key: 'actions', label: '', width: '50px', render: sg => (
      <ActionMenu actions={[
        { label: 'View Details', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>, onClick: () => onNavigate('security-group-detail', sg.id) },
        { label: 'Add Rule', icon: <PlusIcon />, onClick: () => onNavigate('create-sg-rule', sg.id) },
        { label: 'separator' },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `Delete security group "${sg.name}"? This will remove all associated rules.`, onClick: () => {} },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)} items={[{ label: 'Networking' }, { label: 'Security Groups' }]} />
      <PageHeader
        icon={<ShieldSvg />}
        title="Security Groups"
        subtitle="Virtual firewalls controlling inbound and outbound traffic"
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-security-group')}>
              Create Security Group
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total',   val: SAMPLE_SECURITY_GROUPS.length,                                          accent: '#6366F1', bg: '#EEF2FF', icon: <ShieldSvg /> },
          { label: 'Active',  val: SAMPLE_SECURITY_GROUPS.filter(s => s.status === 'active').length,       accent: '#10B981', bg: '#ECFDF5', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> },
          { label: 'Pending', val: SAMPLE_SECURITY_GROUPS.filter(s => s.status === 'pending').length,      accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <div className="vm-metric-card__val" style={{ color: m.accent }}>{m.val}</div>
              <div className="vm-metric-card__label">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search security groups…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_SECURITY_GROUPS.length} groups</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={sg => onNavigate('security-group-detail', sg.id)} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SECURITY GROUPS — Create
   ═══════════════════════════════════════════════════════════════════════════ */
function CreateSecurityGroupPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [ruleForm, setRuleFormState] = useState({ protocol: '', ipVersion: '', direction: '', predefinedPort: '', network: '' });
  const [stagedRules, setStagedRules] = useState([]);
  const [toast, setToast] = useState(null);
  const [creating, setCreating] = useState(false);
  const [rulesEnabled, setRulesEnabled] = useState(false);

  const STEP_DEFS = [
    { title: 'Basic Details',        sub: 'Name your security group',                                             optional: false },
    { title: 'Security Group Rules', sub: 'Define traffic rules — can be added or modified later',                optional: true  },
  ];

  const setRF = (k, v) => setRuleFormState(prev => ({ ...prev, [k]: v }));
  const ruleFormComplete = ruleForm.protocol && ruleForm.ipVersion && ruleForm.direction && ruleForm.predefinedPort && ruleForm.network.trim();

  const addRule = () => {
    if (!ruleFormComplete) return;
    setStagedRules(prev => [...prev, { id: `s-${Date.now()}`, ...ruleForm, portNum: PREDEFINED_PORT_MAP[ruleForm.predefinedPort] }]);
    setRuleFormState({ protocol: '', ipVersion: '', direction: '', predefinedPort: '', network: '' });
  };

  const handleCreate = () => {
    if (!name.trim() || creating) return;
    setCreating(true);
    setTimeout(() => {
      setCreating(false);
      setToast('Your Security group has been created.');
      setTimeout(() => { setToast(null); onNavigate('security-groups'); }, 2500);
    }, 1200);
  };

  const ShieldIconSm = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
  const RulesIconSm  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>;

  const SUMMARY = [
    { label: 'Name',        value: name || '—',                                                    icon: <ShieldIconSm /> },
    { label: 'Rules Count', value: stagedRules.length ? `${stagedRules.length} rule(s)` : 'None',  icon: <RulesIconSm /> },
  ];

  const isFormComplete = !!name.trim();

  const renderStepContent = i => {
    if (i === 0) return (
      <div className="vm-step-body">
        <div className="vm-form-grid">
          <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
            <label className="vm-label">Name <span className="vm-req">*</span></label>
            <input className="vm-input" placeholder="e.g. test-security-group" value={name} onChange={e => setName(e.target.value)} />
            <span className="vm-field-hint">Use a unique, descriptive name. Allowed: letters, numbers, hyphens.</span>
          </div>
        </div>
      </div>
    );
    if (i === 1) return (
      <div className="vm-step-body">
        <InfoNotice>Consumed Rules: {stagedRules.length} | Max Rule Limit: 100</InfoNotice>
        <div style={{ marginTop: 14 }}>
          <RuleFormFields ruleForm={ruleForm} setRF={setRF} />
          <button className="sg-add-rule-btn" disabled={!ruleFormComplete} onClick={addRule}>
            <PlusIcon /> Add Rule
          </button>
          <StagedRulesTable rules={stagedRules} onRemove={id => setStagedRules(prev => prev.filter(r => r.id !== id))} />
        </div>
      </div>
    );
    return null;
  };

  return (
    <div>
      {toast && <PortalToast message={toast} onDismiss={() => setToast(null)} />}
      <Breadcrumb onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)}
        items={[{ label: 'Networking' }, { label: 'Security Groups', path: 'security-groups' }, { label: 'Create Security Group' }]} />
      <PageHeader icon={<ShieldSvg />} title="Create Security Group"
        subtitle="Define a virtual firewall to control inbound and outbound traffic"
        showBack onBack={() => onNavigate('security-groups')} />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    {s.optional && (
                      <div className="vm-toggle-wrap" onClick={e => { e.stopPropagation(); setRulesEnabled(v => !v); }}>
                        <div className={`vm-toggle${rulesEnabled ? ' vm-toggle--on' : ''}`}><div className="vm-toggle__thumb" /></div>
                        <span className="vm-toggle__lbl">{rulesEnabled ? 'On' : 'Off'}</span>
                      </div>
                    )}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {s.optional && !rulesEnabled
                        ? <p className="vm-hint" style={{ margin: 0 }}>Enable the toggle above to configure this optional step.</p>
                        : renderStepContent(i)
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><ShieldSvg /></div>
            <div>
              <h3 className="vm-summary__title">Security Group Summary</h3>
              <p className="vm-summary__subtitle">Review before creating</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isFormComplete ? ' vm-summary__cta--disabled' : ''}${creating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isFormComplete || creating}
              onClick={handleCreate}>
              {creating ? <><span className="vm-cta-spinner" /> Creating…</> : 'Create Security Group'}
            </button>
            {!isFormComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SECURITY GROUPS — Detail
   ═══════════════════════════════════════════════════════════════════════════ */
function SecurityGroupDetailPage({ sgId, onNavigate }) {
  const [tab, setTab] = useState('overview');
  const sg = SAMPLE_SECURITY_GROUPS.find(s => s.id === sgId) || SAMPLE_SECURITY_GROUPS[0];
  const rules = SG_RULES_DATA[sg.id] || [];

  const ruleColumns = [
    { key: 'direction', label: 'Direction', render: r => <span className={`sg-dir-badge sg-dir-badge--${r.direction.toLowerCase()}`}>{r.direction}</span> },
    { key: 'port',      label: 'Port',      render: r => <span className="sg-port-badge">{r.port}</span> },
    { key: 'network',   label: 'Network',   render: r => <span className="cell-mono">{r.network}</span> },
    { key: 'protocol',  label: 'Protocol',  render: r => <span className="sg-proto-badge">{r.protocol}</span> },
    { key: 'ipVersion', label: 'IP Version' },
    { key: 'created',   label: 'Created',   render: r => <span className="cell-muted">{r.created}</span> },
    { key: 'status',    label: 'Status',    render: r => <StatusBadge status={r.status} /> },
    { key: 'actions',   label: '', width: '50px', render: r => (
      <ActionMenu actions={[
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: 'Delete this rule?', onClick: () => {} },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)}
        items={[{ label: 'Networking' }, { label: 'Security Groups', path: 'security-groups' }, { label: sg.name }]} />

      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon" style={{ width: 52, height: 52, background: '#F5F3FF', color: '#8B5CF6' }}>
            <ShieldSvg />
          </div>
          <div className="vm-dh__info">
            <h1 className="vm-dh__name">{sg.name}</h1>
            <div className="vm-dh__meta">
              <StatusBadge status={sg.status} />
              <span className="vm-dh__meta-sep">·</span>
              <span className="vm-dh__meta-item">Managed by <strong>{sg.managedBy}</strong></span>
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <ActionMenu actions={[
            { label: 'Add Rule', icon: <PlusIcon />, onClick: () => onNavigate('create-sg-rule', sg.id) },
            { label: 'separator' },
            { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `Delete security group "${sg.name}"?`, onClick: () => onNavigate('security-groups') },
          ]} />
        </div>
      </div>

      <div className="vm-dtabs">
        {[['overview', 'Overview'], ['rules', 'Security Group Rules']].map(([k, l]) => (
          <button key={k} className={`vm-dtab${tab === k ? ' vm-dtab--active' : ''}`} onClick={() => setTab(k)}>
            {l}{k === 'rules' && <span className="sg-tab-count">{rules.length}</span>}
          </button>
        ))}
      </div>

      <div className="vm-dtab-body">
        {tab === 'overview' && (
          <div className="vm-bento">
            {/* Card 1 — General Info (span 2) */}
            <div className="vm-bento-card vm-bento-card--span2">
              <p className="vm-bento-eyebrow">General Information</p>
              <div className="vm-bento-kv-grid">
                {[
                  { k: 'Group ID',      v: sg.id,         mono: true },
                  { k: 'Managed By',    v: sg.managedBy,  mono: true },
                  { k: 'External',      v: 'No' },
                  { k: 'Attached With', v: 'None' },
                  { k: 'Created',       v: sg.created },
                  { k: 'Last Updated',  v: sg.updated },
                ].map(({ k, v, mono }) => (
                  <div key={k} className="vm-bento-kv">
                    <span className="vm-bento-kv__label">{k}</span>
                    <span className={`vm-bento-kv__val${mono ? ' vm-bento-kv__val--mono' : ''}`}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 2 — Rules Summary */}
            <div className="vm-bento-card">
              <p className="vm-bento-eyebrow">Rules Summary</p>
              <div className="vm-bento-specs">
                {[
                  { abbr: 'IN',  label: 'Inbound Rules',  val: `${rules.filter(r => r.direction === 'Inbound').length} rules`,  color: '#10B981', bg: '#ECFDF5' },
                  { abbr: 'OUT', label: 'Outbound Rules', val: `${rules.filter(r => r.direction === 'Outbound').length} rules`, color: '#3B82F6', bg: '#EFF6FF' },
                  { abbr: 'TOT', label: 'Total Rules',    val: `${rules.length} / 100`,                                         color: '#8B5CF6', bg: '#F5F3FF' },
                ].map(s => (
                  <div key={s.label} className="vm-bento-spec">
                    <div className="vm-bento-spec__badge" style={{ background: s.bg, color: s.color }}>{s.abbr}</div>
                    <div>
                      <div className="vm-bento-spec__val">{s.val}</div>
                      <div className="vm-bento-spec__sub">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'rules' && (
          <div className="vm-dtsec">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
              <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('create-sg-rule', sg.id)}>
                Create Security Group Rule
              </Button>
            </div>
            <DataTable columns={ruleColumns} rows={rules} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SECURITY GROUPS — Create Rule
   ═══════════════════════════════════════════════════════════════════════════ */
function CreateSGRulePage({ sgId, onNavigate }) {
  const sg = SAMPLE_SECURITY_GROUPS.find(s => s.id === sgId) || SAMPLE_SECURITY_GROUPS[0];
  const existing = (SG_RULES_DATA[sg.id] || []).length;
  const [step, setStep] = useState(0);
  const [ruleForm, setRuleFormState] = useState({ protocol: '', ipVersion: '', direction: '', predefinedPort: '', network: '' });
  const [stagedRules, setStagedRules] = useState([]);
  const [toast, setToast] = useState(null);
  const [creating, setCreating] = useState(false);

  const STEP_DEFS = [
    { title: 'Rule Details', sub: 'Define the traffic rule parameters', optional: false },
  ];

  const setRF = (k, v) => setRuleFormState(prev => ({ ...prev, [k]: v }));
  const ruleFormComplete = ruleForm.protocol && ruleForm.ipVersion && ruleForm.direction && ruleForm.predefinedPort && ruleForm.network.trim();

  const addRule = () => {
    if (!ruleFormComplete) return;
    setStagedRules(prev => [...prev, { id: `s-${Date.now()}`, ...ruleForm, portNum: PREDEFINED_PORT_MAP[ruleForm.predefinedPort] }]);
    setRuleFormState({ protocol: '', ipVersion: '', direction: '', predefinedPort: '', network: '' });
  };

  const handleCreate = () => {
    if (!stagedRules.length || creating) return;
    setCreating(true);
    setTimeout(() => {
      setCreating(false);
      setToast('Your Security group rule has been created.');
      setTimeout(() => { setToast(null); onNavigate('security-group-detail', sg.id); }, 2500);
    }, 1000);
  };

  return (
    <div>
      {toast && <PortalToast message={toast} onDismiss={() => setToast(null)} />}
      <Breadcrumb
        onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)}
        items={[
          { label: 'Networking' },
          { label: 'Security Groups', path: 'security-groups' },
          { label: sg.name, onClickOverride: () => onNavigate('security-group-detail', sg.id) },
          { label: 'Create Rule' },
        ]}
      />
      <PageHeader icon={<ShieldSvg />} title="Create Security Group Rule"
        subtitle={`Add traffic rules to ${sg.name}`}
        showBack onBack={() => onNavigate('security-group-detail', sg.id)} />

      <InfoNotice>Consumed Rules: {existing + stagedRules.length} | Max Rule Limit: 100</InfoNotice>

      <div style={{ marginTop: 16 }}>
        <div className="step-wizard">
          {STEP_DEFS.map((s, i) => {
            const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
            return (
              <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                  <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                  <div className="step-wizard__meta">
                    <span className="step-wizard__title">{s.title}</span>
                    <span className="step-wizard__subtitle">{s.sub}</span>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                    style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {step === i && (
                  <div className="step-wizard__content">
                    <div className="vm-step-body">
                      <RuleFormFields ruleForm={ruleForm} setRF={setRF} />
                      <button className="sg-add-rule-btn" disabled={!ruleFormComplete} onClick={addRule}>
                        <PlusIcon /> Add Rule
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {stagedRules.length > 0 && (
          <div className="step-wizard__card" style={{ padding: '16px 18px', marginTop: 8 }}>
            <StagedRulesTable rules={stagedRules} onRemove={id => setStagedRules(prev => prev.filter(r => r.id !== id))} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
              <Button variant="primary" size="sm" disabled={creating} onClick={handleCreate}>
                {creating ? 'Creating…' : 'Create'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   NAT GATEWAY — Listing
   ═══════════════════════════════════════════════════════════════════════════ */
function NATGatewayPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_NATS.filter(n =>
    n.name.toLowerCase().includes(search.toLowerCase()) ||
    n.publicIp.includes(search) || n.targetIp.includes(search)
  );

  const columns = [
    { key: 'name', label: 'Name', render: n => (
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{n.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{n.id}</div>
      </div>
    )},
    { key: 'status',   label: 'Status',    width: '120px', render: n => <StatusBadge status={n.status} /> },
    { key: 'targetIp', label: 'Target IP', render: n => <span className="cell-mono">{n.targetIp}</span> },
    { key: 'publicIp', label: 'Public IP', render: n => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className="cell-mono">{n.publicIp}</span>
        <button className="nat-copy-btn" title="Copy public IP" onClick={e => { e.stopPropagation(); navigator.clipboard?.writeText(n.publicIp); }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        </button>
      </div>
    )},
    { key: 'allocated', label: 'Allocated', width: '130px', render: n => <span className="cell-muted">{n.allocated}</span> },
    { key: 'actions', label: '', width: '50px', render: n => (
      <ActionMenu actions={[
        { label: 'View Details',    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>, onClick: () => onNavigate('nat-detail', n.id) },
        { label: 'Add Policy Rule', icon: <PlusIcon />, onClick: () => onNavigate('add-policy-rule', n.id) },
        { label: 'separator' },
        { label: 'Release IP', icon: <TrashIcon />, danger: true, confirm: `Release public IP "${n.name}"? This will remove the allocation.`, onClick: () => {} },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)} items={[{ label: 'Security' }, { label: 'NAT Gateway' }]} />
      <PageHeader
        icon={<NetworkSvg />}
        title="NAT Gateway"
        subtitle="Manage public IP allocations for private subnet resources"
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="ghost" size="sm" icon={<RefreshIcon />}>Refresh</Button>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('allocate-public-ip')}>
              Allocate Public IPs
            </Button>
          </div>
        }
      />

      <div className="vm-metric-row">
        {[
          { label: 'Total',     val: SAMPLE_NATS.length,                                          accent: '#6366F1', bg: '#EEF2FF', icon: <NetworkSvg /> },
          { label: 'Allocated', val: SAMPLE_NATS.filter(n => n.status === 'allocated').length,    accent: '#10B981', bg: '#ECFDF5', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> },
          { label: 'Pending',   val: SAMPLE_NATS.filter(n => n.status === 'pending').length,      accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
        ].map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <div className="vm-metric-card__val" style={{ color: m.accent }}>{m.val}</div>
              <div className="vm-metric-card__label">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" placeholder="Search by name or IP…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_NATS.length} allocations</span>
        </div>
        <ListingToolbar lastRefreshed="just now" />
      </div>

      <DataTable columns={columns} rows={filtered} onRowClick={n => onNavigate('nat-detail', n.id)} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   NAT GATEWAY — Allocate Public IP
   ═══════════════════════════════════════════════════════════════════════════ */
function AllocatePublicIPPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ ipName: '', az: '', resourceType: '', resource: '', targetIp: '' });
  const [toast, setToast] = useState(null);
  const [creating, setCreating] = useState(false);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const STEP_DEFS = [
    { title: 'Basic Details',     sub: 'Name the public IP and select an availability zone', optional: false },
    { title: 'Resource Mapping',  sub: 'Link this IP to a specific resource',                optional: false },
  ];

  const RESOURCE_OPTIONS = {
    'Virtual Machine': ['web-prod-01','db-master-01','app-server-02','worker-node-01'],
    'Load Balancer':   ['lb-prod-01','lb-staging-01','lb-internal-01'],
  };
  const TARGET_IPS = {
    'web-prod-01':    ['10.1.2.108','10.1.2.109'],
    'db-master-01':   ['10.1.4.101'],
    'app-server-02':  ['10.2.1.55','10.2.1.56'],
    'worker-node-01': ['10.1.5.22'],
    'lb-prod-01':     ['10.0.1.100','10.0.1.101'],
    'lb-staging-01':  ['10.0.2.100'],
    'lb-internal-01': ['10.0.3.100'],
  };

  const isComplete = form.ipName.trim() && form.az && form.resourceType && form.resource && form.targetIp;

  const handleAllocate = () => {
    if (!isComplete || creating) return;
    setCreating(true);
    setTimeout(() => {
      setCreating(false);
      setToast('Your Public IP has been allocated successfully.');
      setTimeout(() => { setToast(null); onNavigate('nat-gateway'); }, 2500);
    }, 1200);
  };

  const IpIconSm  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>;
  const AzIconSm  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
  const ResIconSm = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;

  const SUMMARY = [
    { label: 'IP Name',           value: form.ipName       || '—', icon: <IpIconSm />  },
    { label: 'Availability Zone', value: form.az           || '—', icon: <AzIconSm />  },
    { label: 'Resource Type',     value: form.resourceType || '—', icon: <ResIconSm /> },
    { label: 'Resource',          value: form.resource     || '—', icon: <ResIconSm /> },
    { label: 'Target IP',         value: form.targetIp     || '—', icon: <IpIconSm />  },
  ];

  const renderStepContent = i => {
    if (i === 0) return (
      <div className="vm-step-body">
        <div className="vm-form-grid">
          <div className="vm-field">
            <label className="vm-label">IP Name <span className="vm-req">*</span></label>
            <input className="vm-input" placeholder="e.g. Public-IP_765" value={form.ipName} onChange={e => setF('ipName', e.target.value)} />
            <span className="vm-field-hint">A unique name to identify this public IP allocation.</span>
          </div>
          <div className="vm-field">
            <label className="vm-label">Availability Zone <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.az} onChange={e => setF('az', e.target.value)}>
              <option value="">Select zone</option>
              {['AZ1','AZ2','AZ3'].map(z => <option key={z}>{z}</option>)}
            </select>
          </div>
        </div>
      </div>
    );
    if (i === 1) return (
      <div className="vm-step-body">
        <div className="vm-form-grid">
          <div className="vm-field">
            <label className="vm-label">Resource Type <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.resourceType}
              onChange={e => { setF('resourceType', e.target.value); setF('resource', ''); setF('targetIp', ''); }}>
              <option value="">Select type</option>
              {['Virtual Machine', 'Load Balancer'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="vm-field">
            <label className="vm-label">{form.resourceType || 'Resource'} <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.resource} disabled={!form.resourceType}
              onChange={e => { setF('resource', e.target.value); setF('targetIp', ''); }}>
              <option value="">Select {form.resourceType?.toLowerCase() || 'resource'}</option>
              {(RESOURCE_OPTIONS[form.resourceType] || []).map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="vm-field" style={{ gridColumn: '1 / -1' }}>
            <label className="vm-label">Target IP <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.targetIp} disabled={!form.resource}
              onChange={e => setF('targetIp', e.target.value)}>
              <option value="">Select target IP</option>
              {(TARGET_IPS[form.resource] || []).map(ip => <option key={ip}>{ip}</option>)}
            </select>
            <span className="vm-field-hint">The internal IP of the selected resource to map to the public IP.</span>
          </div>
        </div>
      </div>
    );
    return null;
  };

  return (
    <div>
      {toast && <PortalToast message={toast} onDismiss={() => setToast(null)} />}
      <Breadcrumb onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)}
        items={[{ label: 'Security' }, { label: 'NAT Gateway', path: 'nat-gateway' }, { label: 'Allocate Public IP' }]} />
      <PageHeader icon={<NetworkSvg />} title="Allocate Public IP"
        subtitle="Map a public IP address to a private resource"
        showBack onBack={() => onNavigate('nat-gateway')} />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {renderStepContent(i)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><NetworkSvg /></div>
            <div>
              <h3 className="vm-summary__title">Allocation Summary</h3>
              <p className="vm-summary__subtitle">Review before allocating</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isComplete ? ' vm-summary__cta--disabled' : ''}${creating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isComplete || creating}
              onClick={handleAllocate}>
              {creating ? <><span className="vm-cta-spinner" /> Allocating…</> : 'Allocate'}
            </button>
            {!isComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   NAT GATEWAY — Detail
   ═══════════════════════════════════════════════════════════════════════════ */
function NATDetailPage({ natId, onNavigate }) {
  const nat = SAMPLE_NATS.find(n => n.id === natId) || SAMPLE_NATS[0];
  const rules = NAT_POLICY_RULES[nat.id] || [];

  const policyColumns = [
    { key: 'name',     label: 'Rule Name', render: r => <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: 13 }}>{r.name}</div> },
    { key: 'protocol', label: 'Protocol',  render: r => <span className="sg-proto-badge">{r.protocol}</span> },
    { key: 'port',     label: 'Port',      render: r => <span className="sg-port-badge">{r.port}</span> },
    { key: 'source',   label: 'Source',    render: r => <span className="cell-mono">{r.source}</span> },
    { key: 'action',   label: 'Action',    render: r => <span className={`nat-action-badge nat-action-badge--${r.action.toLowerCase()}`}>{r.action}</span> },
    { key: 'created',  label: 'Created',   width: '130px', render: r => <span className="cell-muted">{r.created}</span> },
    { key: 'updated',  label: 'Last Updated', width: '130px', render: r => <span className="cell-muted">{r.updated}</span> },
    { key: 'actions',  label: '', width: '50px', render: r => (
      <ActionMenu actions={[
        { label: 'Edit',   icon: <EditIcon />,  onClick: () => {} },
        { label: 'separator' },
        { label: 'Delete', icon: <TrashIcon />, danger: true, confirm: `Delete policy rule "${r.name}"?`, onClick: () => {} },
      ]} />
    )},
  ];

  return (
    <div>
      <Breadcrumb onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)}
        items={[{ label: 'Security' }, { label: 'NAT Gateway', path: 'nat-gateway' }, { label: nat.name }]} />

      <div className="vm-dh">
        <div className="vm-dh__left">
          <div className="vm-dh__icon" style={{ width: 52, height: 52, background: '#ECFDF5', color: '#10B981' }}>
            <NetworkSvg />
          </div>
          <div className="vm-dh__info">
            <h1 className="vm-dh__name">{nat.name}</h1>
            <div className="vm-dh__meta">
              <StatusBadge status={nat.status} />
              <span className="vm-dh__meta-sep">·</span>
              <span className="vm-dh__meta-item">Target: <span className="cell-mono" style={{ fontSize: 12 }}>{nat.targetIp}</span></span>
              <span className="vm-dh__meta-sep">·</span>
              <span className="vm-dh__meta-item">Public IP: <span className="cell-mono" style={{ fontSize: 12 }}>{nat.publicIp}</span></span>
              <button title="Copy public IP" className="nat-copy-btn" style={{ marginLeft: 2 }} onClick={() => navigator.clipboard?.writeText(nat.publicIp)}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
            </div>
          </div>
        </div>
        <div className="vm-dh__actions">
          <ActionMenu actions={[
            { label: 'Add Policy Rule', icon: <PlusIcon />, onClick: () => onNavigate('add-policy-rule', nat.id) },
            { label: 'separator' },
            { label: 'Release IP', icon: <TrashIcon />, danger: true, confirm: `Release public IP "${nat.name}"?`, onClick: () => onNavigate('nat-gateway') },
          ]} />
        </div>
      </div>

      <div className="vm-dtabs">
        <button className="vm-dtab vm-dtab--active">
          Policy Rules <span className="sg-tab-count">{rules.length}</span>
        </button>
      </div>

      <div className="vm-dtab-body">
        <div className="vm-dtsec">
          <InfoNotice>Please note that you can add up to 10 policy rules.</InfoNotice>
          <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '12px 0' }}>
            <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNavigate('add-policy-rule', nat.id)}>
              Create Policy Rule
            </Button>
          </div>
          <DataTable columns={policyColumns} rows={rules} />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   NAT GATEWAY — Add Policy Rule
   ═══════════════════════════════════════════════════════════════════════════ */
function AddPolicyRulePage({ natId, onNavigate }) {
  const nat = SAMPLE_NATS.find(n => n.id === natId) || SAMPLE_NATS[0];
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ ruleName: '', source: '', protocol: '', port: '', action: '' });
  const [toast, setToast] = useState(null);
  const [creating, setCreating] = useState(false);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const STEP_DEFS = [
    { title: 'Rule Info',        sub: 'Name the rule and define the traffic source',              optional: false },
    { title: 'Traffic Control',  sub: 'Set the protocol, port, and action for this rule',         optional: false },
  ];

  const isComplete = form.ruleName.trim() && form.source.trim() && form.protocol && form.port && form.action;

  const handleCreate = () => {
    if (!isComplete || creating) return;
    setCreating(true);
    setTimeout(() => {
      setCreating(false);
      setToast('Your policy rule has been created.');
      setTimeout(() => { setToast(null); onNavigate('nat-detail', nat.id); }, 2500);
    }, 1000);
  };

  const RuleIconSm  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
  const SrcIconSm   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>;
  const ProtoIconSm = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>;
  const PortIconSm  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>;
  const ActIconSm   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/></svg>;

  const SUMMARY = [
    { label: 'Rule Name', value: form.ruleName || '—', icon: <RuleIconSm /> },
    { label: 'Source',    value: form.source   || '—', icon: <SrcIconSm /> },
    { label: 'Protocol',  value: form.protocol || '—', icon: <ProtoIconSm /> },
    { label: 'Port',      value: form.port     || '—', icon: <PortIconSm /> },
    { label: 'Action',    value: form.action   || '—', icon: <ActIconSm /> },
  ];

  const renderStepContent = i => {
    if (i === 0) return (
      <div className="vm-step-body">
        <div className="vm-form-grid">
          <div className="vm-field">
            <label className="vm-label">Rule Name <span className="vm-req">*</span></label>
            <input className="vm-input" placeholder="e.g. policy_rule-98" value={form.ruleName} onChange={e => setF('ruleName', e.target.value)} />
          </div>
          <div className="vm-field">
            <label className="vm-label">Source <span className="vm-req">*</span></label>
            <input className="vm-input" placeholder="e.g. 10.0.0.0/24" value={form.source} onChange={e => setF('source', e.target.value)} />
            <span className="vm-field-hint">Enter a valid CIDR notation, e.g. 10.0.0.0/24.</span>
          </div>
        </div>
      </div>
    );
    if (i === 1) return (
      <div className="vm-step-body">
        <div className="vm-form-grid">
          <div className="vm-field">
            <label className="vm-label">Protocol <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.protocol} onChange={e => setF('protocol', e.target.value)}>
              <option value="">Select protocol</option>
              {['TCP', 'UDP'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="vm-field">
            <label className="vm-label">Port <span className="vm-req">*</span></label>
            <input className="vm-input" type="number" placeholder="e.g. 80" min="1" max="65535"
              value={form.port} onChange={e => setF('port', e.target.value)} />
          </div>
          <div className="vm-field">
            <label className="vm-label">Action <span className="vm-req">*</span></label>
            <select className="vm-select" value={form.action} onChange={e => setF('action', e.target.value)}>
              <option value="">Select action</option>
              {['Allow', 'Deny'].map(a => <option key={a}>{a}</option>)}
            </select>
          </div>
        </div>
      </div>
    );
    return null;
  };

  return (
    <div>
      {toast && <PortalToast message={toast} onDismiss={() => setToast(null)} />}
      <Breadcrumb
        onNavigate={p => onNavigate(p === '/' ? 'dashboard' : p)}
        items={[
          { label: 'Security' },
          { label: 'NAT Gateway', path: 'nat-gateway' },
          { label: nat.name, onClickOverride: () => onNavigate('nat-detail', nat.id) },
          { label: 'Add Policy Rule' },
        ]}
      />
      <PageHeader icon={<NetworkSvg />} title="Add Policy Rule"
        subtitle={`Define traffic policy for ${nat.name}`}
        showBack onBack={() => onNavigate('nat-detail', nat.id)} />

      <div className="create-layout">
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(p => p === i ? -1 : i)}>
                    <div className="step-wizard__indicator">{status === 'completed' ? '✓' : i + 1}</div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft: 8, flexShrink: 0, transition: 'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color: 'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {renderStepContent(i)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon"><NetworkSvg /></div>
            <div>
              <h3 className="vm-summary__title">Policy Rule Summary</h3>
              <p className="vm-summary__subtitle">Review before adding</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!isComplete ? ' vm-summary__cta--disabled' : ''}${creating ? ' vm-summary__cta--loading' : ''}`}
              disabled={!isComplete || creating}
              onClick={handleCreate}>
              {creating ? <><span className="vm-cta-spinner" /> Adding…</> : 'Add Policy Rule'}
            </button>
            {!isComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN DASHBOARDS
// ══════════════════════════════════════════════════════════════════════════════

/* ── Reusable SVG Donut Chart ──────────────────────────────────────────────── */
function DonutChart({ segments, size = 140, strokeWidth = 20, label, sublabel }) {
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  let accum = 0;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E5E7EB" strokeWidth={strokeWidth} />
        {segments.map((seg, i) => {
          const arc = (seg.value / total) * circumference;
          const dashOffset = circumference - (accum / total) * circumference;
          accum += seg.value;
          return (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none"
              stroke={seg.color} strokeWidth={strokeWidth}
              strokeDasharray={`${arc} ${circumference - arc}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>
      {(label || sublabel) && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, pointerEvents: 'none' }}>
          {label    && <span style={{ fontSize: 15, fontWeight: 800, color: '#1A2B3C', lineHeight: 1 }}>{label}</span>}
          {sublabel && <span style={{ fontSize: 10, fontWeight: 600, color: '#8FA3B1', lineHeight: 1.2, textAlign: 'center' }}>{sublabel}</span>}
        </div>
      )}
    </div>
  );
}

/* ── Legend list (shared by both screens) ──────────────────────────────────── */
function DonutLegend({ segments, cols = 1 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '6px 20px' }}>
      {segments.map((seg, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ width: 9, height: 9, borderRadius: 2, background: seg.color, flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: 11.5, color: '#4B6278', fontWeight: 500, whiteSpace: 'nowrap' }}>{seg.label}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#1A2B3C', marginLeft: 4 }}>{seg.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Shared page header (title block + download/refresh) ───────────────────── */
function AdminPageHeader({ eyebrow, title, sub1, sub2, onRefresh, refreshing }) {
  return (
    <div className="adm-page-header">
      <div className="adm-page-header__left">
        <span className="section-eyebrow">{eyebrow}</span>
        <h2 className="adm-page-header__title">{title}</h2>
        {sub1 && <p className="adm-page-header__sub">{sub1}</p>}
        {sub2 && <p className="adm-page-header__sub">{sub2}</p>}
      </div>
      <div className="adm-page-header__actions">
        <button className="adm-btn-download">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <button className={`adm-btn-refresh${refreshing ? ' adm-btn-refresh--spin' : ''}`} onClick={onRefresh} title="Refresh">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SCREEN 1 — Performance Overview
   ════════════════════════════════════════════════════════════ */
function AdminPerformancePage() {
  const [showAZ,     setShowAZ]     = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); };

  const METRICS = [
    { label: 'ORGANISATIONS', value: '150',    accent: '#009B88', bg: '#ECFDF5', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
    { label: 'PROJECTS',      value: '1,500',  accent: '#3B82F6', bg: '#EFF6FF', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg> },
    { label: 'USERS',         value: '15,000', accent: '#8B5CF6', bg: '#F5F3FF', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> },
    { label: 'RESOURCES',     value: '20,000', accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
  ];

  const COMPUTE_SEGS    = [{ label: 'Virtual Machines', value: 8500, color: '#3B82F6' }, { label: 'Kubernetes', value: 3200, color: '#8B5CF6' }];
  const STORAGE_SEGS    = [{ label: 'Volumes', value: 5400, color: '#F59E0B' }, { label: 'File Storage', value: 2100, color: '#06B6D4' }, { label: 'Object Storage', value: 3800, color: '#10B981' }];
  const NETWORKING_SEGS = [{ label: 'VPCs', value: 1200, color: '#10B981' }, { label: 'Load Balancers', value: 800, color: '#EC4899' }];

  const AZ = {
    compute: {
      'AZ-1': [{ label: 'Virtual Machines', value: 3000, color: '#3B82F6' }, { label: 'Kubernetes', value: 1200, color: '#8B5CF6' }],
      'AZ-2': [{ label: 'Virtual Machines', value: 3500, color: '#3B82F6' }, { label: 'Kubernetes', value: 1400, color: '#8B5CF6' }],
      'AZ-3': [{ label: 'Virtual Machines', value: 2000, color: '#3B82F6' }, { label: 'Kubernetes', value: 600,  color: '#8B5CF6' }],
    },
    storage: {
      'AZ-1': [{ label: 'Volumes', value: 1800, color: '#F59E0B' }, { label: 'File Storage', value: 700, color: '#06B6D4' }, { label: 'Object Storage', value: 1300, color: '#10B981' }],
      'AZ-2': [{ label: 'Volumes', value: 2200, color: '#F59E0B' }, { label: 'File Storage', value: 900, color: '#06B6D4' }, { label: 'Object Storage', value: 1500, color: '#10B981' }],
      'AZ-3': [{ label: 'Volumes', value: 1400, color: '#F59E0B' }, { label: 'File Storage', value: 500, color: '#06B6D4' }, { label: 'Object Storage', value: 1000, color: '#10B981' }],
    },
    networking: {
      'AZ-1': [{ label: 'VPCs', value: 420, color: '#10B981' }, { label: 'Load Balancers', value: 280, color: '#EC4899' }],
      'AZ-2': [{ label: 'VPCs', value: 500, color: '#10B981' }, { label: 'Load Balancers', value: 320, color: '#EC4899' }],
      'AZ-3': [{ label: 'VPCs', value: 280, color: '#10B981' }, { label: 'Load Balancers', value: 200, color: '#EC4899' }],
    },
  };

  const RESOURCES = [
    { key: 'compute',    label: 'COMPUTE',    segs: COMPUTE_SEGS,    bg: '#EFF6FF', color: '#3B82F6', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
    { key: 'storage',    label: 'STORAGE',    segs: STORAGE_SEGS,    bg: '#FFFBEB', color: '#F59E0B', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg> },
    { key: 'networking', label: 'NETWORKING', segs: NETWORKING_SEGS, bg: '#ECFDF5', color: '#10B981', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M5 17l7-6 7 6"/></svg> },
  ];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Admin Analytics"
        title="Your Performance at a Glance"
        sub1="A consolidated view of platform-wide activity across all organisations and tenants."
        sub2="Data refreshes every 15 minutes. Last updated: today at 09:45."
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      {/* ── Metric Cards ── */}
      <div className="adm-metric-row">
        {METRICS.map(m => (
          <div key={m.label} className="adm-metric-card" style={{ '--adm-accent': m.accent, '--adm-accent-bg': m.bg }}>
            <div className="adm-metric-card__top">
              <span className="adm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</span>
              <span className="adm-metric-card__badge" style={{ background: m.bg, color: m.accent }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                Live
              </span>
            </div>
            <span className="adm-metric-card__value">{m.value}</span>
            <span className="adm-metric-card__label">{m.label}</span>
          </div>
        ))}
      </div>

      {/* ── Resources Section ── */}
      <div className="adm-section-header">
        <div>
          <h3 className="adm-section-title">Resources</h3>
          <p className="adm-section-sub">Platform-wide resource distribution across compute, storage, and networking.</p>
        </div>
        <label className="adm-toggle-wrap">
          <span className="adm-toggle-label">Show AZ breakdown</span>
          <button
            className={`adm-toggle${showAZ ? ' adm-toggle--on' : ''}`}
            onClick={() => setShowAZ(v => !v)}
            role="switch"
            aria-checked={showAZ}
          >
            <span className="adm-toggle__knob" />
          </button>
        </label>
      </div>

      <div className="adm-resource-row">
        {RESOURCES.map(res => (
          <div key={res.key} className="adm-resource-card">
            <div className="adm-resource-card__head" style={{ background: res.bg, borderBottomColor: res.color + '30' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="adm-resource-card__head-icon" style={{ background: res.color + '22', color: res.color }}>{res.icon}</span>
                <span className="adm-resource-card__head-label" style={{ color: res.color }}>{res.label}</span>
              </div>
              <span className="adm-resource-card__total" style={{ color: res.color }}>
                {res.segs.reduce((s, x) => s + x.value, 0).toLocaleString()} total
              </span>
            </div>

            {!showAZ ? (
              <div className="adm-resource-card__body">
                <DonutChart segments={res.segs} size={140} strokeWidth={22}
                  label={res.segs.reduce((s, x) => s + x.value, 0).toLocaleString()}
                  sublabel="Total" />
                <DonutLegend segments={res.segs} />
              </div>
            ) : (
              <div className="adm-resource-card__az-list">
                {['AZ-1', 'AZ-2', 'AZ-3'].map(az => (
                  <div key={az} className="adm-az-block">
                    <span className="adm-az-block__label" style={{ color: res.color, background: res.bg }}>{az}</span>
                    <div className="adm-resource-card__body">
                      <DonutChart segments={AZ[res.key][az]} size={110} strokeWidth={18}
                        label={AZ[res.key][az].reduce((s, x) => s + x.value, 0).toLocaleString()}
                        sublabel="Total" />
                      <DonutLegend segments={AZ[res.key][az]} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SCREEN 2 — Provider Ecosystem & Hypervisors
   ════════════════════════════════════════════════════════════ */
function ProviderEcosystemPage() {
  const [az,         setAz]         = useState('az-1');
  const [azOpen,     setAzOpen]     = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); };

  const PROVIDER_SEGS = [
    { label: 'Cloudlets',          value: 1200, color: '#3B82F6' },
    { label: 'Provider Clusters',  value: 850,  color: '#8B5CF6' },
    { label: 'Storage Providers',  value: 620,  color: '#F59E0B' },
    { label: 'ITSM Providers',     value: 310,  color: '#10B981' },
    { label: 'Backup Providers',   value: 180,  color: '#EC4899' },
    { label: 'CMDB Providers',     value: 140,  color: '#06B6D4' },
  ];
  const PROVIDER_TOTAL = PROVIDER_SEGS.reduce((s, x) => s + x.value, 0);

  const PROVIDER_ICONS = [
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>,
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>,
  ];

  const AZ_DATA = {
    'az-1': { total: 45, cloudlets: [
      { id: 1, name: 'Cloudlet 1', hv: 8,  vcpuUsed: 191, vcpuTotal: 112, pct: 72 },
      { id: 2, name: 'Cloudlet 2', hv: 6,  vcpuUsed: 145, vcpuTotal: 96,  pct: 58 },
      { id: 3, name: 'Cloudlet 3', hv: 7,  vcpuUsed: 210, vcpuTotal: 128, pct: 82 },
      { id: 4, name: 'Cloudlet 4', hv: 5,  vcpuUsed: 88,  vcpuTotal: 80,  pct: 35 },
      { id: 5, name: 'Cloudlet 5', hv: 8,  vcpuUsed: 176, vcpuTotal: 112, pct: 67 },
      { id: 6, name: 'Cloudlet 6', hv: 4,  vcpuUsed: 62,  vcpuTotal: 64,  pct: 28 },
      { id: 7, name: 'Cloudlet 7', hv: 4,  vcpuUsed: 120, vcpuTotal: 64,  pct: 90 },
      { id: 8, name: 'Cloudlet 8', hv: 3,  vcpuUsed: 55,  vcpuTotal: 48,  pct: 46 },
    ]},
    'az-2': { total: 38, cloudlets: [
      { id: 1, name: 'Cloudlet 1', hv: 7,  vcpuUsed: 160, vcpuTotal: 112, pct: 65 },
      { id: 2, name: 'Cloudlet 2', hv: 5,  vcpuUsed: 110, vcpuTotal: 80,  pct: 48 },
      { id: 3, name: 'Cloudlet 3', hv: 6,  vcpuUsed: 190, vcpuTotal: 96,  pct: 79 },
      { id: 4, name: 'Cloudlet 4', hv: 4,  vcpuUsed: 72,  vcpuTotal: 64,  pct: 32 },
      { id: 5, name: 'Cloudlet 5', hv: 6,  vcpuUsed: 148, vcpuTotal: 96,  pct: 62 },
      { id: 6, name: 'Cloudlet 6', hv: 4,  vcpuUsed: 58,  vcpuTotal: 64,  pct: 25 },
      { id: 7, name: 'Cloudlet 7', hv: 3,  vcpuUsed: 98,  vcpuTotal: 48,  pct: 88 },
      { id: 8, name: 'Cloudlet 8', hv: 3,  vcpuUsed: 45,  vcpuTotal: 48,  pct: 40 },
    ]},
    'az-3': { total: 27, cloudlets: [
      { id: 1, name: 'Cloudlet 1', hv: 5,  vcpuUsed: 120, vcpuTotal: 80,  pct: 55 },
      { id: 2, name: 'Cloudlet 2', hv: 4,  vcpuUsed: 95,  vcpuTotal: 64,  pct: 52 },
      { id: 3, name: 'Cloudlet 3', hv: 4,  vcpuUsed: 140, vcpuTotal: 64,  pct: 77 },
      { id: 4, name: 'Cloudlet 4', hv: 3,  vcpuUsed: 55,  vcpuTotal: 48,  pct: 31 },
      { id: 5, name: 'Cloudlet 5', hv: 4,  vcpuUsed: 112, vcpuTotal: 64,  pct: 60 },
      { id: 6, name: 'Cloudlet 6', hv: 3,  vcpuUsed: 40,  vcpuTotal: 48,  pct: 22 },
      { id: 7, name: 'Cloudlet 7', hv: 2,  vcpuUsed: 78,  vcpuTotal: 32,  pct: 85 },
      { id: 8, name: 'Cloudlet 8', hv: 2,  vcpuUsed: 35,  vcpuTotal: 32,  pct: 42 },
    ]},
  };

  const currentAZ  = AZ_DATA[az];
  const AZ_OPTIONS = ['az-1', 'az-2', 'az-3'];

  /* Cloudlet donut segments (right panel) */
  const CLOUDLET_COLORS = ['#3B82F6','#8B5CF6','#F59E0B','#10B981','#EC4899','#06B6D4','#EF4444','#F97316'];
  const cloudletSegs = currentAZ.cloudlets.map((c, i) => ({ label: c.name, value: c.hv, color: CLOUDLET_COLORS[i] }));

  return (
    <div>
      <AdminPageHeader
        eyebrow="Admin Analytics"
        title="Your Provider Ecosystem"
        sub1="An overview of all connected infrastructure providers, hypervisors, and cloudlets across your platform."
        sub2="Includes direct integrations, external clusters, and managed service endpoints."
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      {/* ── Providers Card ── */}
      <div className="adm-card adm-providers-card">
        <div className="adm-providers-card__left">
          <DonutChart segments={PROVIDER_SEGS} size={180} strokeWidth={26}
            label="110"
            sublabel="Total Providers" />
          <DonutLegend segments={PROVIDER_SEGS} cols={2} />
        </div>
        <div className="adm-providers-card__divider" />
        <div className="adm-providers-card__right">
          <div className="adm-providers-summary__head">
            <span className="adm-providers-summary__title">Provider Summary</span>
            <span className="adm-providers-summary__total">Total Providers: <strong>110</strong></span>
          </div>
          <div className="adm-providers-grid">
            {PROVIDER_SEGS.map((seg, i) => (
              <div key={i} className={`adm-providers-item${i % 2 === 1 ? ' adm-providers-item--right' : ''}`}>
                <span className="adm-providers-item__icon" style={{ color: seg.color, background: seg.color + '18' }}>{PROVIDER_ICONS[i]}</span>
                <span className="adm-providers-item__label">{seg.label}</span>
                <span className="adm-providers-item__count">{seg.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Hypervisors Section ── */}
      <div className="adm-section-header" style={{ marginTop: 28 }}>
        <div>
          <h3 className="adm-section-title">Hypervisors Overview</h3>
          <p className="adm-section-sub">Cloudlet-wise hypervisor counts, vCPU utilisation, and availability zone distribution.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#1A2B3C' }}>Total Hypervisors: <span style={{ color: '#009B88' }}>110</span></span>
          {/* AZ dropdown */}
          <div style={{ position: 'relative' }}>
            <button className="adm-az-dropdown" onClick={() => setAzOpen(v => !v)}>
              Availability Zone: <strong>{az.toUpperCase()}</strong>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            {azOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 299 }} onClick={() => setAzOpen(false)} />
                <div className="adm-az-dropdown__menu">
                  {AZ_OPTIONS.map(opt => (
                    <button key={opt} className={`adm-az-dropdown__item${az === opt ? ' adm-az-dropdown__item--active' : ''}`}
                      onClick={() => { setAz(opt); setAzOpen(false); }}>
                      {opt.toUpperCase()}
                      {az === opt && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── AZ sub-header ── */}
      <div className="adm-az-subheader">
        <span className="adm-az-subheader__label">Cloudlet-wise Breakdown</span>
        <span className="adm-az-subheader__total">
          Total Hypervisors in <strong>{az.toUpperCase()}</strong>:&nbsp;
          <span className="adm-az-subheader__num">{currentAZ.total}</span>
        </span>
      </div>

      {/* ── Cloudlet grid + donut ── */}
      <div className="adm-hv-layout">
        <div className="adm-cloudlet-grid">
          {currentAZ.cloudlets.map((cl, i) => {
            const level    = cl.pct >= 80 ? 'high' : cl.pct >= 55 ? 'mid' : 'low';
            const barColor = level === 'high' ? '#EF4444' : level === 'mid' ? '#F59E0B' : '#10B981';
            const barBg    = level === 'high' ? '#FEE2E2' : level === 'mid' ? '#FEF3C7' : '#D1FAE5';
            const clColor  = CLOUDLET_COLORS[i];
            return (
              <div key={cl.id} className="adm-cloudlet-card" style={{ borderLeftColor: clColor }}>
                <div className="adm-cloudlet-card__head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="adm-cloudlet-card__cloud-icon" style={{ color: clColor, background: clColor + '1A' }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
                    </span>
                    <span className="adm-cloudlet-card__name">{cl.name}</span>
                  </div>
                  <button className="adm-cloudlet-card__link-btn" title="View details">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  </button>
                </div>
                <div className="adm-cloudlet-card__stats">
                  <div className="adm-cloudlet-card__stat-pill">
                    <span className="adm-cloudlet-card__stat-label">Hypervisors</span>
                    <span className="adm-cloudlet-card__stat-num" style={{ color: clColor }}>{cl.hv}</span>
                  </div>
                  <div className="adm-cloudlet-card__stat-pill adm-cloudlet-card__stat-pill--usage">
                    <span className="adm-cloudlet-card__stat-label">vCPU {cl.vcpuUsed}/{cl.vcpuTotal}</span>
                    <span className="adm-cloudlet-card__pct" style={{ color: barColor, background: barBg }}>{cl.pct}%</span>
                  </div>
                </div>
                <div className="adm-cloudlet-bar-track" style={{ background: barBg }}>
                  <div className="adm-cloudlet-bar-fill" style={{ width: `${cl.pct}%`, background: barColor }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: AZ Distribution donut */}
        <div className="adm-card adm-az-donut-card">
          <div className="adm-az-donut-card__head">
            <h4 className="adm-az-donut-card__title">{az.toUpperCase()} Distribution</h4>
            <span className="adm-az-donut-card__sub">{currentAZ.total} hypervisors</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '18px 0 16px' }}>
            <DonutChart segments={cloudletSegs} size={175} strokeWidth={24}
              label={currentAZ.total.toString()}
              sublabel="Total HVs" />
          </div>
          <DonutLegend segments={cloudletSegs} cols={2} />
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   ADMIN DASHBOARDS — Tab wrapper
   ════════════════════════════════════════════════════════════ */
function AdminDashboardsPage({ onNavigate }) {
  const [tab, setTab] = useState('performance');

  return (
    <div>
      {/* Breadcrumb */}
      <div className="portal-breadcrumb">
        <span className="portal-breadcrumb__item portal-breadcrumb__item--current">Admin Dashboards</span>
      </div>

      {/* Tab bar */}
      <div className="adm-tab-bar">
        <button className={`adm-tab${tab === 'performance' ? ' adm-tab--active' : ''}`} onClick={() => setTab('performance')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          Performance Overview
        </button>
        <button className={`adm-tab${tab === 'providers' ? ' adm-tab--active' : ''}`} onClick={() => setTab('providers')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
          Provider Ecosystem
        </button>
      </div>

      {/* Tab content */}
      <div className="adm-tab-content">
        {tab === 'performance' ? <AdminPerformancePage /> : <ProviderEcosystemPage />}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════════════════════
// SUPPORT CENTRE
// ══════════════════════════════════════════════════════════════════════════════

// ─── Shared priority / status helpers ────────────────────────────────────────
const PRIORITY_STYLE = {
  critical: { bg: '#FEE2E2', color: '#DC2626' },
  high:     { bg: '#FEF3C7', color: '#D97706' },
  medium:   { bg: '#DBEAFE', color: '#2563EB' },
  low:      { bg: '#F1F5F9', color: '#64748B' },
};
function TicketPriorityBadge({ priority }) {
  const s = PRIORITY_STYLE[priority] || PRIORITY_STYLE.low;
  return (
    <span className="supp-priority-badge" style={{ background: s.bg, color: s.color }}>
      {priority}
    </span>
  );
}
function TicketStatusBadge({ status }) {
  return <span className={`supp-status-badge supp-status-badge--${status}`}>{status}</span>;
}

// ─── Support Overview Page ────────────────────────────────────────────────────
function SupportOverviewPage({ onNavigate }) {
  const STATS = [
    { val: '14', label: 'Open Tickets',      accent: '#6366F1', bg: '#EEF2FF', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg> },
    { val: '3',     label: 'Critical',         accent: '#EF4444', bg: '#FEF2F2', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
    { val: '98.2%', label: 'SLA Compliance',   accent: '#10B981', bg: '#ECFDF5', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> },
    { val: '2h 14m',label: 'Avg. First Reply', accent: '#F59E0B', bg: '#FFFBEB', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
  ];

  const recent = SAMPLE_TICKETS.filter(t => t.status !== 'done').slice(0, 5);

  return (
    <div>
      {/* Page header */}
      <div className="supp-page-hdr">
        <div>
          <h1 className="supp-page-hdr__title">Support Centre</h1>
          <p className="supp-page-hdr__sub">View and manage your support requests</p>
        </div>
        <button className="supp-raise-cta" onClick={() => onNavigate('raise-ticket')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Raise a Ticket
        </button>
      </div>

      {/* Metric cards — same pattern as VM/VPC listing pages */}
      <div className="vm-metric-row">
        {STATS.map(m => (
          <div key={m.label} className="vm-metric-card" style={{ borderTopColor: m.accent }}>
            <div className="vm-metric-card__icon" style={{ background: m.bg, color: m.accent }}>{m.icon}</div>
            <div className="vm-metric-card__body">
              <div className="vm-metric-card__val" style={{ color: m.accent }}>{m.val}</div>
              <div className="vm-metric-card__label">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent open tickets */}
      <div className="supp-recent-section">
        <div className="supp-recent-hdr">
          <div>
            <h2 className="supp-recent-hdr__title">Ticket Overview</h2>
            <p className="supp-recent-hdr__sub">{recent.length} active tickets requiring attention</p>
          </div>
          <button className="supp-recent-hdr__link" onClick={() => onNavigate('support-tickets')}>
            View All Tickets →
          </button>
        </div>
        <div className="supp-ticket-list">
          {recent.map(t => {
            const pStyle = PRIORITY_STYLE[t.priority] || PRIORITY_STYLE.low;
            return (
              <div key={t.id} className="supp-ticket-row">
                {/* Priority accent bar */}
                <div className="supp-ticket-row__accent" style={{ background: pStyle.color }} />
                {/* Main info */}
                <div className="supp-ticket-row__left">
                  <div className="supp-ticket-row__topline">
                    <span className="supp-ticket-row__id">{t.id}</span>
                    <TicketStatusBadge status={t.status} />
                    <span className="supp-ticket-row__cat-tag">{t.category}</span>
                  </div>
                  <span className="supp-ticket-row__subject">{t.subject}</span>
                  <span className="supp-ticket-row__meta">{t.subCategory}{t.resource && t.resource !== '—' ? ` · ${t.resource}` : ''}</span>
                </div>
                {/* Right: priority + time */}
                <div className="supp-ticket-row__right">
                  <TicketPriorityBadge priority={t.priority} />
                  <span className="supp-ticket-row__time">{t.updatedAt}</span>
                </div>
                {/* Chevron */}
                <svg className="supp-ticket-row__chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Support Tickets List Page ────────────────────────────────────────────────
function SupportTicketsPage({ onNavigate }) {
  const [search, setSearch] = useState('');
  const filtered = SAMPLE_TICKETS.filter(t =>
    t.subject.toLowerCase().includes(search.toLowerCase()) ||
    t.id.toLowerCase().includes(search.toLowerCase()) ||
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: 'id', label: 'Ticket ID', width: '110px',
      render: t => <span className="cell-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-link)' }}>{t.id}</span>,
    },
    { key: 'category',    label: 'Category',     width: '130px', render: t => <span>{t.category}</span> },
    { key: 'subCategory', label: 'Sub Category', width: '150px', render: t => <span className="cell-muted" style={{ fontSize: 12 }}>{t.subCategory}</span> },
    { key: 'resource',    label: 'Resource',     width: '140px', render: t => <span className="cell-mono" style={{ fontSize: 12 }}>{t.resource}</span> },
    { key: 'subject',     label: 'Subject',      render: t => <span style={{ fontWeight: 500 }}>{t.subject}</span> },
    {
      key: 'status', label: 'Status', width: '100px',
      render: t => <TicketStatusBadge status={t.status} />,
    },
    { key: 'createdAt',  label: 'Created At',    width: '130px', render: t => <span className="cell-muted" style={{ fontSize: 12 }}>{t.createdAt}</span> },
    { key: 'updatedAt',  label: 'Last Updated',  width: '130px', render: t => <span className="cell-muted" style={{ fontSize: 12 }}>{t.updatedAt}</span> },
    {
      key: 'actions', label: '', width: '50px',
      render: t => (
        <ActionMenu actions={[
          { label: 'View Details', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> },
          { label: 'separator' },
          { label: 'Close Ticket', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>, confirm: `Close ticket "${t.id}"?` },
          { label: 'Delete',       icon: <TrashIcon />, danger: true, confirm: `Delete ticket "${t.id}"? This cannot be undone.` },
        ]} />
      ),
    },
  ];

  return (
    <div>
      <div className="supp-page-hdr">
        <div>
          <h1 className="supp-page-hdr__title">Tickets</h1>
          <p className="supp-page-hdr__sub">{SAMPLE_TICKETS.length} total tickets · {SAMPLE_TICKETS.filter(t => t.status === 'open' || t.status === 'pending').length} open</p>
        </div>
        <button className="supp-raise-cta" onClick={() => onNavigate('raise-ticket')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Raise a Ticket
        </button>
      </div>

      <div className="listing-header">
        <div className="filter-bar">
          <div className="filter-bar__search">
            <span className="filter-bar__search-icon"><SearchIcon /></span>
            <input className="filter-bar__search-input" value={search}
              onChange={e => setSearch(e.target.value)} placeholder="Search by subject, ID or category…" />
          </div>
          <Button variant="ghost" size="sm" icon={<FilterIcon />}>Filter</Button>
          <span className="filter-bar__count">{filtered.length} of {SAMPLE_TICKETS.length} tickets</span>
        </div>
        <ListingToolbar />
      </div>

      <DataTable columns={columns} rows={filtered}
        emptyTitle="No tickets found"
        emptyMessage="Try adjusting your search or raise a new ticket."
        emptyCta="Raise a Ticket"
        onEmptyCta={() => onNavigate('raise-ticket')}
      />
    </div>
  );
}

// ─── Raise a Ticket (2-step form) ─────────────────────────────────────────────
const TICKET_CATEGORIES = {
  Compute:    { subCategories: ['Virtual Machines', 'Kubernetes', 'Auto Scaling', 'Snapshots', 'Baremetal'] },
  Storage:    { subCategories: ['Volumes', 'Object Storage', 'File System', 'Volume Snapshots'] },
  Networking: { subCategories: ['VPC', 'Security Groups', 'Load Balancer', 'NAT Gateway'] },
  Security:   { subCategories: ['Security Groups', 'Firewall Rules', 'Identity & Access'] },
  Billing:    { subCategories: ['Invoice', 'Subscription', 'Refund Request'] },
  Quota:      { subCategories: ['Compute Quota', 'Storage Quota', 'Network Quota'] },
  Other:      { subCategories: ['General', 'Documentation', 'Feature Request'] },
};

function RaiseTicketPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    subject: '', project: 'uhc-uat', category: '', subCategory: '', resource: '', priority: '',
    description: '', files: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const subCats = form.category ? (TICKET_CATEGORIES[form.category]?.subCategories || []) : [];
  const step1Complete = !!(form.subject && form.category && form.subCategory && form.priority);
  const step2Complete = form.description.trim().length >= 20;
  const formComplete  = step1Complete && step2Complete;
  const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

  const handleSubmit = () => {
    if (!formComplete) return;
    setSubmitting(true);
    setTimeout(() => { setSubmitting(false); onNavigate('support-tickets'); }, 1200);
  };

  const STEP_DEFS = [
    { title: 'Basic Details',              sub: 'Subject, category, and priority' },
    { title: 'Description & Attachments',  sub: 'Describe the issue in detail'    },
  ];

  const SUMMARY = [
    { label: 'Subject',      value: form.subject     || '—', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/></svg> },
    { label: 'Project',      value: form.project,            icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg> },
    { label: 'Category',     value: form.category    || '—', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="9" height="9"/><rect x="13" y="3" width="9" height="9"/><rect x="2" y="14" width="9" height="9"/><rect x="13" y="14" width="9" height="9"/></svg> },
    { label: 'Sub Category', value: form.subCategory || '—', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg> },
    { label: 'Resource',     value: form.resource    || '—', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
    { label: 'Priority',     value: form.priority    || '—', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
  ];

  const renderStepContent = (i) => {
    if (i === 0) return (
      <div className="vm-step-body">
        <div className="vm-grid-2">
          {/* Subject — full width */}
          <div className="vm-field vm-field--full">
            <label className="vm-label">Subject <span className="vm-req">*</span></label>
            <input className="vm-input" placeholder="Briefly describe your issue…"
              value={form.subject} onChange={e => setF('subject', e.target.value)} />
          </div>
          {/* Project — locked */}
          <div className="vm-field">
            <label className="vm-label">Project <span className="vm-req">*</span></label>
            <div className="vm-input" style={{ display:'flex', alignItems:'center', gap:8, background:'var(--color-surface-1)', color:'var(--color-text-secondary)', cursor:'default' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              {form.project}
            </div>
          </div>
          {/* Category */}
          <div className="vm-field">
            <label className="vm-label">Category <span className="vm-req">*</span></label>
            <select className="vm-input" style={{ appearance:'auto' }} value={form.category}
              onChange={e => { setF('category', e.target.value); setF('subCategory', ''); setF('resource', ''); }}>
              <option value="">Select category</option>
              {Object.keys(TICKET_CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {/* Sub-Category */}
          <div className="vm-field">
            <label className="vm-label">Sub Category <span className="vm-req">*</span></label>
            <select className="vm-input" style={{ appearance:'auto' }} value={form.subCategory}
              onChange={e => { setF('subCategory', e.target.value); setF('resource', ''); }}
              disabled={!form.category}>
              <option value="">Select sub-category</option>
              {subCats.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          {/* Resource */}
          <div className="vm-field">
            <label className="vm-label">Resource <span className="vm-opt">(optional)</span></label>
            <input className="vm-input" placeholder="e.g. web-prod-01"
              value={form.resource} onChange={e => setF('resource', e.target.value)} />
          </div>
          {/* Priority */}
          <div className="vm-field">
            <label className="vm-label">Priority <span className="vm-req">*</span></label>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:2 }}>
              {PRIORITIES.map(p => (
                <button key={p}
                  className={`supp-priority-pill supp-priority-pill--${p.toLowerCase()}${form.priority === p ? ' supp-priority-pill--active' : ''}`}
                  onClick={() => setF('priority', p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
    if (i === 1) return (
      <div className="vm-step-body">
        <div className="vm-field" style={{ marginBottom:18 }}>
          <label className="vm-label">Description <span className="vm-req">*</span></label>
          <p className="vm-hint" style={{ marginBottom:6 }}>Provide steps to reproduce, error messages, and affected resources.</p>
          <textarea className="vm-textarea" rows={7}
            placeholder="Describe your issue in detail…"
            value={form.description} onChange={e => setF('description', e.target.value)} />
          <span style={{ fontSize:11, color:'var(--color-text-muted)', marginTop:4, display:'block' }}>
            {form.description.length} chars {form.description.length < 20 ? '(min 20 required)' : '✓'}
          </span>
        </div>
        <div className="vm-field">
          <label className="vm-label">Attachments <span className="vm-opt">(optional)</span></label>
          <div className="supp-dropzone">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color:'var(--color-text-muted)' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <p className="supp-dropzone__text">Drag &amp; drop files here or</p>
            <button className="supp-dropzone__btn">Browse Files</button>
            <p className="supp-dropzone__hint">PNG, JPG, PDF, LOG — max 10 MB each</p>
          </div>
        </div>
      </div>
    );
    return null;
  };

  return (
    <div>
      <Breadcrumb
        onNavigate={p => onNavigate(p === '/' ? 'support-overview' : p)}
        items={[{ label: 'Support Centre', path: 'support-overview' }, { label: 'Raise a Ticket' }]}
      />
      <PageHeader
        icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>}
        title="Raise a Ticket"
        subtitle="Describe your issue and our team will respond shortly"
        showBack
        onBack={() => onNavigate('support-overview')}
      />

      <div className="create-layout">
        {/* Left — step wizard */}
        <div className="create-main">
          <div className="step-wizard">
            {STEP_DEFS.map((s, i) => {
              const status = i === step ? 'active' : i < step ? 'completed' : 'pending';
              return (
                <div key={i} className={`step-wizard__card step-wizard__card--${status}`}>
                  <button className="step-wizard__header" onClick={() => setStep(i)}>
                    <div className="step-wizard__indicator">
                      {status === 'completed' ? '✓' : i + 1}
                    </div>
                    <div className="step-wizard__meta">
                      <span className="step-wizard__title">{s.title}</span>
                      <span className="step-wizard__subtitle">{s.sub}</span>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ marginLeft:8, flexShrink:0, transition:'transform 200ms', transform: step === i ? 'rotate(180deg)' : 'none', color:'var(--color-text-muted)' }}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {step === i && (
                    <div className="step-wizard__content">
                      {renderStepContent(i)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right — summary panel (same as vm-summary) */}
        <div className="vm-summary">
          <div className="vm-summary__head">
            <div className="vm-summary__head-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div>
              <h3 className="vm-summary__title">Request Summary</h3>
              <p className="vm-summary__subtitle">Live preview of your ticket</p>
            </div>
          </div>
          <div className="vm-summary__rows">
            {SUMMARY.map(r => (
              <div key={r.label} className="vm-summary__row">
                <span className="vm-summary__row-icon">{r.icon}</span>
                <span className="vm-summary__key">{r.label}</span>
                <span className={`vm-summary__val${r.value === '—' ? ' vm-summary__val--empty' : ''}`}>{r.value}</span>
              </div>
            ))}
          </div>
          <div className="vm-summary__footer">
            <button
              className={`vm-summary__cta${!formComplete ? ' vm-summary__cta--disabled' : ''}${submitting ? ' vm-summary__cta--loading' : ''}`}
              onClick={handleSubmit} disabled={!formComplete || submitting}>
              {submitting ? <><span className="vm-cta-spinner" /> Submitting…</> : 'Raise Ticket'}
            </button>
            {!formComplete && <p className="vm-summary__cta-hint">Fill all required fields to enable</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ROOT COMPONENT
// ══════════════════════════════════════════════════════════════════════════════

export function ServicePortal() {
  const [activeId,       setActiveId]       = useState('dashboard');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [collapsed,      setCollapsed]      = useState(false);
  const [adminMode,      setAdminMode]      = useState(false);
  const [supportMode,    setSupportMode]    = useState(false);

  const SUPPORT_IDS = new Set(['support', 'support-overview', 'support-tickets', 'raise-ticket']);

  const handleNavigate = (_path, id) => setActiveId(id);
  const navigate = (id, itemId = null) => {
    setActiveId(id);
    if (itemId !== null) setSelectedItemId(itemId);
    // Auto-enter / exit support mode based on destination
    if (SUPPORT_IDS.has(id)) setSupportMode(true);
  };

  const renderPage = () => {
    switch (activeId) {
      // ── Support Centre ─────────────────────────────────────────
      case 'support':
      case 'support-overview': return <SupportOverviewPage onNavigate={navigate} />;
      case 'support-tickets':  return <SupportTicketsPage  onNavigate={navigate} />;
      case 'raise-ticket':     return <RaiseTicketPage     onNavigate={navigate} />;
      // ──────────────────────────────────────────────────────────
      case 'dashboard':        return <DashboardPage      onNavigate={navigate} />;
      case 'vms':              return <VirtualMachinesPage onNavigate={navigate} />;
      case 'vm-detail':        return <VMDetailPage        vmId={selectedItemId}  onNavigate={navigate} />;
      case 'create-vm':        return <CreateVMPage        onNavigate={navigate} />;
      case 'volumes':          return <VolumesPage          onNavigate={navigate} />;
      case 'volume-detail':    return <VolumeDetailPage    volId={selectedItemId} onNavigate={navigate} />;
      case 'create-volume':    return <CreateVolumePage     onNavigate={navigate} />;
      case 'k8s':              return <KubernetesPage      onNavigate={navigate} />;
      case 'vpc':              return <NetworkingPage       onNavigate={navigate} />;
      case 'create-vpc':       return <CreateVPCPage        onNavigate={navigate} />;
      case 'vpc-detail':       return <VPCDetailPage        vpcId={selectedItemId}    onNavigate={navigate} />;
      case 'add-cidrs':        return <AddCIDRsPage         vpcId={selectedItemId}    onNavigate={navigate} />;
      case 'create-subnet':    return <CreateSubnetPage     vpcId={selectedItemId}    onNavigate={navigate} />;
      case 'subnet-detail':    return <SubnetDetailPage     subnetId={selectedItemId} onNavigate={navigate} />;
      case 'projects':         return <ProjectsPage        onNavigate={navigate} />;
      case 'monitoring':       return <MonitoringPage      onNavigate={navigate} />;
      case 'metering':         return <MeteringPage        onNavigate={navigate} />;

      case 'auto-scaling':     return <AutoScalingPage    onNavigate={navigate} />;
      case 'create-asg':       return <CreateASGPage      onNavigate={navigate} />;
      case 'slurm':            return <GenericPage title="Slurm Clusters"        subtitle="High-performance computing clusters for batch and HPC workloads" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="9" height="9" rx="1"/><rect x="13" y="2" width="9" height="9" rx="1"/><rect x="2" y="13" width="9" height="9" rx="1"/><rect x="13" y="13" width="9" height="9" rx="1"/></svg>} ctaLabel="Create Slurm Cluster" onNavigate={navigate} />;
      case 'baremetal':        return <GenericPage title="Baremetal Servers"     subtitle="Dedicated physical servers for high-performance and isolated workloads" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="8" rx="1"/><rect x="2" y="13" width="20" height="8" rx="1"/><line x1="6" y1="7" x2="6.01" y2="7" strokeWidth="3"/><line x1="6" y1="17" x2="6.01" y2="17" strokeWidth="3"/></svg>} ctaLabel="Provision Server" onNavigate={navigate} />;

      case 'vm-snapshots':     return <VMSnapshotsPage    onNavigate={navigate} />;
      case 'create-snapshot':  return <CreateSnapshotPage onNavigate={navigate} />;
      case 'volume-snapshots':     return <VolumeSnapshotsPage    onNavigate={navigate} />;
      case 'create-vol-snapshot':  return <CreateVolumeSnapshotPage onNavigate={navigate} />;
      case 'object-storage':   return <ObjectStoragePage  onNavigate={navigate} />;
      case 'create-bucket':    return <CreateBucketPage   onNavigate={navigate} />;
      case 'bucket-detail':    return <BucketDetailPage   bucketId={selectedItemId} onNavigate={navigate} />;
      case 'file-system':
      case 'file-storage':          return <FileStoragePage        onNavigate={navigate} />;
      case 'create-file-storage':   return <CreateFileStoragePage  onNavigate={navigate} />;
      case 'file-storage-detail':   return <FileStorageDetailPage  fsId={selectedItemId}  onNavigate={navigate} />;
      case 'add-access-point':      return <AddAccessPointPage     fsId={selectedItemId}  onNavigate={navigate} />;
      case 'object-storage-archival': return <GenericPage title="Object Storage Archival" subtitle="Long-term archival storage at reduced cost"     icon={<StorageSvg />}    ctaLabel="Create Archive"        onNavigate={navigate} />;
      case 'container-registry': return <GenericPage title="Container Registry" subtitle="Store and manage Docker container images"                 icon={<ContainerSvg />}  ctaLabel="Create Registry"       onNavigate={navigate} />;
      case 'security-groups':        return <SecurityGroupsPage        onNavigate={navigate} />;
      case 'create-security-group':  return <CreateSecurityGroupPage  onNavigate={navigate} />;
      case 'security-group-detail':  return <SecurityGroupDetailPage  sgId={selectedItemId}  onNavigate={navigate} />;
      case 'create-sg-rule':         return <CreateSGRulePage         sgId={selectedItemId}  onNavigate={navigate} />;
      case 'load-balancers':     return <LoadBalancerPage         onNavigate={navigate} />;
      case 'create-lb':          return <CreateLoadBalancerPage  onNavigate={navigate} />;
      case 'lb-detail':          return <LoadBalancerDetailPage  lbId={selectedItemId}  onNavigate={navigate} />;
      case 'add-virtual-server': return <AddVirtualServerPage    lbId={selectedItemId}  onNavigate={navigate} />;
      case 'vs-detail':          return <VirtualServerDetailPage vsId={selectedItemId}  onNavigate={navigate} />;
      case 'configure-pool':     return <ConfigurePoolPage       vsId={selectedItemId}  onNavigate={navigate} />;
      case 'configure-routing':  return <ConfigureRoutingPage    vsId={selectedItemId}  onNavigate={navigate} />;
      case 'nat-gateway':        return <NATGatewayPage      onNavigate={navigate} />;
      case 'allocate-public-ip': return <AllocatePublicIPPage onNavigate={navigate} />;
      case 'nat-detail':         return <NATDetailPage        natId={selectedItemId} onNavigate={navigate} />;
      case 'add-policy-rule':    return <AddPolicyRulePage    natId={selectedItemId} onNavigate={navigate} />;
      case 'security':         return <GenericPage title="Cyber Security"     subtitle="VAPT, WAAP and SOC services for comprehensive threat protection" icon={<ShieldSvg />} ctaLabel="Request Service"       onNavigate={navigate} />;
      case 'managed-database': return <GenericPage title="Managed Database"   subtitle="Fully managed MongoDB with automated scaling and built-in backup" icon={<StorageSvg />} ctaLabel="Create Database"      onNavigate={navigate} />;
      case 'dns':              return <GenericPage title="DNS Management"     subtitle="Manage DNS zones and resource records for domain resolution" icon={<NetworkSvg />}    ctaLabel="Create DNS Zone"       onNavigate={navigate} />;
      case 'quota':            return <GenericPage title="Quota"              subtitle="View quota utilisation and request increases"               icon={<ActivitySvg />}                                    onNavigate={navigate} />;
      case 'users':            return <GenericPage title="Users"              subtitle="Manage user access and roles within this project"           icon={<UsersIcon />}                                      onNavigate={navigate} />;
      case 'cloud-accounts':   return <GenericPage title="Cloud Accounts"     subtitle="Connect external cloud provider credentials"                icon={<NetworkSvg />}    ctaLabel="Add Cloud Account"     onNavigate={navigate} />;
      case 'tenant-dashboard':   return <GenericPage title="Tenant Dashboard"   subtitle="Centralised activity log for all events in this tenant"    icon={<DashboardSvg />}                                   onNavigate={navigate} />;
      case 'admin-dashboards':   return <AdminDashboardsPage onNavigate={navigate} />;
      default:                   return <DashboardPage onNavigate={navigate} />;
    }
  };

  return (
    <div className="app-shell">
      {supportMode ? (
        <SupportSidebar
          activeId={activeId}
          onNavigate={(id) => { setActiveId(id); }}
          onBack={() => { setSupportMode(false); setActiveId('dashboard'); }}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(p => !p)}
        />
      ) : (
        <Sidebar
          activeId={activeId}
          onNavigate={handleNavigate}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(p => !p)}
          adminMode={adminMode}
        />
      )}
      <div className="app-main">
        <Header
          organization={{ name: 'Acme Corp', projectName: 'Production' }}
          region={{ flag: '🇮🇳', label: 'ap-south-1' }}
          user={{ initials: 'JD', name: 'John Doe' }}
          onAdminToggle={setAdminMode}
        />
        <main className="app-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default ServicePortal;
