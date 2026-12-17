import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype volunteer-task associations linked to this shelter
const VOLUNTEERS = [
  { name: 'Marcus Vance', task: '#WA-8422 • Blankets & Jackets', mode: 'Two-Wheeler', capacity: '25 kg max • 8.5 kg remaining', status: 'in_progress' },
  { name: 'Elena Rostova', task: '#WA-8410 • Thermal Packs', mode: 'Car / Hatchback', capacity: '60 kg max • 45 kg remaining', status: 'delivered' },
  { name: 'Unassigned', task: '#WA-8455 • Thermal Socks Pack', mode: 'Any eligible', capacity: '6.0 kg load • Pending assignment', status: 'unassigned' },
];

export default function VolunteerManagement() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Volunteer-Task Associations (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Shows demo last-mile volunteer-task associations for this shelter. In the full workflow, OFFLINE volunteers cannot receive new tasks, but already accepted tasks are not cancelled.
        </p>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>Volunteer</th>
              <th style={{ padding: '10px 8px' }}>Task</th>
              <th style={{ padding: '10px 8px' }}>Transport Mode</th>
              <th style={{ padding: '10px 8px' }}>Capacity / Remaining (Demo)</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {VOLUNTEERS.map((v) => (
              <tr key={v.task} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '14px 8px', fontWeight: 600 }}>{v.name}</td>
                <td style={{ padding: '14px 8px' }}>{v.task}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{v.mode}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)', fontSize: '12px' }}>{v.capacity}</td>
                <td style={{ padding: '14px 8px' }}>
                  {v.status === 'unassigned' ? (
                    <span style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, backgroundColor: 'var(--status-muted-bg)', color: 'var(--status-muted-text)' }}>
                      Unassigned
                    </span>
                  ) : (
                    <StatusBadge status={v.status} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}