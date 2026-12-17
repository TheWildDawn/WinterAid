import { Lock } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype bulk dispatches
const DISPATCHES = [
  { id: 'BD-4889', shelter: 'Hope Street Shelter', items: '450x Blankets, 150x Thermals', date: 'Dec 17, 2026', status: 'dispatched' },
  { id: 'BD-4892', shelter: 'Northside Night Shelter', items: '200x Jackets, 100x Sleeping Bags', date: 'Scheduled Dec 18', status: 'pending' },
  { id: 'BD-4876', shelter: 'Riverview Shelter', items: '120x Gloves, 80x Wool Hats', date: 'Dec 15, 2026', status: 'received' },
];

export default function Dispatches() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Dispatches (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Track outbound bulk shipments from this collection centre to verified shelters.
          </p>
        </div>
        <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
          <Lock size={15} /> Create Dispatch (Pending)
        </Button>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>Dispatch ID</th>
              <th style={{ padding: '10px 8px' }}>Destination Shelter</th>
              <th style={{ padding: '10px 8px' }}>Items</th>
              <th style={{ padding: '10px 8px' }}>Date</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {DISPATCHES.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                <td style={{ padding: '14px 8px', fontWeight: 500 }}>{row.shelter}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.items}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.date}</td>
                <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}