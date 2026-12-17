import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype users (single-identity multi-role workspace model)
const USERS = [
  { id: 'USR-101', name: 'Sarah Jenkins', contact: 'sarah@northside.org', roles: 'Shelter Coordinator', status: 'verified' },
  { id: 'USR-102', name: 'Marcus Vance', contact: 'marcus@example.org', roles: 'Volunteer', status: 'verified' },
  { id: 'USR-103', name: 'Thomas Vance', contact: 'thomas@eastvalley.org', roles: 'Collection Centre, Volunteer', status: 'verified' },
  { id: 'USR-104', name: 'Elena Rostova', contact: 'elena@stjude.org', roles: 'Shelter Coordinator', status: 'pending' },
];

export default function Users() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>User Management (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Single-identity accounts with one or more assigned workspace roles.
        </p>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>ID</th>
              <th style={{ padding: '10px 8px' }}>Name</th>
              <th style={{ padding: '10px 8px' }}>Account</th>
              <th style={{ padding: '10px 8px' }}>Roles</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {USERS.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{u.id}</td>
                <td style={{ padding: '14px 8px', fontWeight: 600 }}>{u.name}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{u.contact}</td>
                <td style={{ padding: '14px 8px' }}>{u.roles}</td>
                <td style={{ padding: '14px 8px' }}><StatusBadge status={u.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}