import { Link } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype organisations directory
const ORGS = [
  { orgId: 'org-northside', name: 'Northside Night Shelter', type: 'Shelter', city: 'Durgapur', status: 'under_review' },
  { orgId: 'org-east-valley', name: 'East Valley Collection Hub', type: 'Collection Centre', city: 'Durgapur', status: 'pending' },
  { orgId: 'org-st-jude', name: 'St. Jude Winter Refuge', type: 'Shelter', city: 'Asansol', status: 'under_review' },
  { orgId: 'org-riverview', name: 'Riverview Community Shelter', type: 'Shelter', city: 'Durgapur', status: 'pending' },
];

export default function Organisations() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Organisation Management (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Directory of partner shelters and collection centres across the platform.
        </p>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>Organisation</th>
              <th style={{ padding: '10px 8px' }}>Type</th>
              <th style={{ padding: '10px 8px' }}>City</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
              <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {ORGS.map((org) => (
              <tr key={org.orgId} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '14px 8px', fontWeight: 600 }}>{org.name}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{org.type}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{org.city}</td>
                <td style={{ padding: '14px 8px' }}><StatusBadge status={org.status} /></td>
                <td style={{ padding: '14px 8px', textAlign: 'right' }}>
                  <Link
                    to={`/admin/verification/${org.orgId}`}
                    style={{
                      display: 'inline-flex',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-btn)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--primary)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    Inspect
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}