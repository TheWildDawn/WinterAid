import { Lock } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype supply requests
const REQUESTS = [
  { id: 'SR-2084', date: 'Dec 17, 2026', items: 'Heavy Blankets (1,200), Thermals (800)', status: 'pending' },
  { id: 'SR-2075', date: 'Dec 14, 2026', items: 'Winter Jackets (200), Gloves (150)', status: 'allocated' },
  { id: 'SR-2062', date: 'Dec 10, 2026', items: 'Sleeping Bags (100)', status: 'received' },
];

export default function SupplyRequests() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Supply Requests (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Requests submitted by this shelter to verified collection centres.
          </p>
        </div>
        <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
          <Lock size={15} /> New Request (Pending)
        </Button>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>Request ID</th>
              <th style={{ padding: '10px 8px' }}>Date</th>
              <th style={{ padding: '10px 8px' }}>Requested Items</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {REQUESTS.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.date}</td>
                <td style={{ padding: '14px 8px' }}>{row.items}</td>
                <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}