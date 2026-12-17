import { Link } from 'react-router-dom';
import { AlertTriangle, CheckSquare, ShieldAlert, Truck } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype verification queue
const VERIFICATION_QUEUE = [
  { orgId: 'org-northside', name: 'Northside Night Shelter', type: 'Shelter', submitted: 'Today, 09:15', docs: '4 Documents', status: 'under_review' },
  { orgId: 'org-east-valley', name: 'East Valley Collection Hub', type: 'Collection Centre', submitted: 'Yesterday, 16:40', docs: '5 Documents', status: 'pending' },
  { orgId: 'org-st-jude', name: 'St. Jude Winter Refuge', type: 'Shelter', submitted: 'Dec 15, 11:20', docs: '3 Documents', status: 'under_review' },
  { orgId: 'org-riverview', name: 'Riverview Community Shelter', type: 'Shelter', submitted: 'Dec 14, 14:05', docs: '4 Documents', status: 'pending' },
];

// Demo/prototype anomaly alerts
const ALERTS = [
  {
    id: 'DIS-804',
    title: 'Missing Supplies Discrepancy',
    route: 'East Hub → Northside Shelter',
    detail: '40 Heavy Blankets reported missing from bulk dispatch #BD-4892.',
    status: 'discrepancy',
    to: '/admin/discrepancies',
    action: 'Investigate',
  },
  {
    id: 'WA-8422',
    title: 'Flagged GPS Proof',
    route: 'Volunteer • North Sector',
    detail: 'GPS coordinates recorded 1.4 km outside designated shelter zone.',
    status: 'flagged',
    to: '/admin/delivery-proof-review',
    action: 'Review Proof',
  },
];

const primaryLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '6px 12px',
  borderRadius: 'var(--radius-btn)',
  backgroundColor: 'var(--primary)',
  color: '#fff',
  fontSize: '12px',
  fontWeight: 600,
};

const outlineLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  padding: '7px',
  borderRadius: 'var(--radius-btn)',
  border: '1px solid var(--border-subtle)',
  backgroundColor: 'transparent',
  color: 'var(--primary)',
  fontSize: '12px',
  fontWeight: 600,
  marginTop: '4px',
};

export default function AdminDashboard() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {[
          { label: 'Pending Org Verifications', value: '12', note: '+3 submitted today', icon: CheckSquare },
          { label: 'Open Discrepancies', value: '4', note: 'Missing / damaged goods', icon: ShieldAlert },
          { label: 'Flagged Delivery Proofs', value: '7', note: 'GPS or photo mismatch', icon: AlertTriangle },
          { label: 'Active Bulk Deliveries', value: '28', note: 'En route across regions', icon: Truck },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Icon size={20} color="var(--primary)" />
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{kpi.label}</div>
              <div className="tabular-nums" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                {kpi.value}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{kpi.note}</div>
            </div>
          );
        })}
      </div>

      {/* Main Split Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.65fr 1fr', gap: '20px', alignItems: 'start' }}>
        {/* Organisation Verification Queue */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px' }}>Organisation Verification Queue (Demo Data)</h3>
            <Link to="/admin/verification" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
              View all
            </Link>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                  <th style={{ padding: '10px 8px' }}>Organisation</th>
                  <th style={{ padding: '10px 8px' }}>Type</th>
                  <th style={{ padding: '10px 8px' }}>Docs</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {VERIFICATION_QUEUE.map((org) => (
                  <tr key={org.orgId} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '14px 8px', fontWeight: 600 }}>{org.name}</td>
                    <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{org.type}</td>
                    <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{org.docs}</td>
                    <td style={{ padding: '14px 8px' }}><StatusBadge status={org.status} /></td>
                    <td style={{ padding: '14px 8px', textAlign: 'right' }}>
                      <Link to={`/admin/verification/${org.orgId}`} style={primaryLinkStyle}>
                        Review Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Anomaly Alerts */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px' }}>Anomaly Alerts (Demo Data)</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {ALERTS.map((alert) => (
              <div
                key={alert.id}
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-btn)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <StatusBadge status={alert.status} />
                  <span className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    #{alert.id}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>{alert.title}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{alert.route}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>{alert.detail}</div>
                <Link to={alert.to} style={outlineLinkStyle}>
                  {alert.action}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}