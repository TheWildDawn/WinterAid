// Demo/prototype audit log entries
const LOGS = [
  { id: 'AUD-501', time: 'Dec 17, 2026 • 14:25', actor: 'Super Admin (Demo)', action: 'Opened verification review for Northside Night Shelter' },
  { id: 'AUD-500', time: 'Dec 17, 2026 • 13:10', actor: 'Shelter Coordinator (Demo)', action: 'Flagged delivery proof #WA-8422 for admin review' },
  { id: 'AUD-499', time: 'Dec 17, 2026 • 11:45', actor: 'Collection Centre (Demo)', action: 'Created bulk dispatch #BD-4889 to Hope Street Shelter' },
  { id: 'AUD-498', time: 'Dec 16, 2026 • 18:02', actor: 'Shelter Coordinator (Demo)', action: 'Reported discrepancy on delivery #BD-4892 (20 blankets)' },
];

export default function AuditLogs() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Audit Logs (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Read-only trail of simulated administrative and supply-chain events.
        </p>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>ID</th>
              <th style={{ padding: '10px 8px' }}>Timestamp</th>
              <th style={{ padding: '10px 8px' }}>Actor</th>
              <th style={{ padding: '10px 8px' }}>Event</th>
            </tr>
          </thead>
          <tbody>
            {LOGS.map((log) => (
              <tr key={log.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{log.id}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{log.time}</td>
                <td style={{ padding: '14px 8px', fontWeight: 500 }}>{log.actor}</td>
                <td style={{ padding: '14px 8px' }}>{log.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}