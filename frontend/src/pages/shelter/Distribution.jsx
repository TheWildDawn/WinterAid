import { Lock } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype shelter-created distribution records (aggregate counts only — no beneficiary identities)
const DISTRIBUTIONS = [
  { id: 'DST-301', date: 'Dec 16, 2026', zone: 'Main Hall — Evening Shift', items: '45 Blankets, 18 Jackets', recipients: 38, stage: 'Shelter-confirmed (demo)', status: 'delivered' },
  { id: 'DST-302', date: 'Dec 17, 2026', zone: 'Elderly Relief Annex', items: '25 Blankets, 20 Thermals', recipients: 22, stage: 'Awaiting proof review (demo)', status: 'in_progress' },
];

export default function Distribution() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Distribution Management (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Shelter-created distribution records (not automatically completed individual deliveries). Planned workflow: task creation → volunteer assignment/claiming → delivery proof submission → shelter confirmation.
          </p>
        </div>
        <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
          <Lock size={15} /> Log Distribution (Pending)
        </Button>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>ID</th>
              <th style={{ padding: '10px 8px' }}>Date</th>
              <th style={{ padding: '10px 8px' }}>Zone / Shift</th>
              <th style={{ padding: '10px 8px' }}>Items</th>
              <th style={{ padding: '10px 8px' }}>Recipient Count</th>
              <th style={{ padding: '10px 8px' }}>Workflow Stage</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {DISTRIBUTIONS.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.date}</td>
                <td style={{ padding: '14px 8px' }}>{row.zone}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.items}</td>
                <td className="tabular-nums" style={{ padding: '14px 8px' }}>{row.recipients}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)', fontSize: '12px' }}>{row.stage}</td>
                <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}