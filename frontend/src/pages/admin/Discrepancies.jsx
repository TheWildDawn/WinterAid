import { Lock } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype reported discrepancies
const DISCREPANCIES = [
  {
    id: 'DIS-804',
    deliveryId: 'BD-4892',
    route: 'East Hub → Northside Night Shelter',
    detail: '20 Heavy Blankets reported short on arrival (demo value).',
    status: 'discrepancy',
  },
  {
    id: 'DIS-799',
    deliveryId: 'BD-4861',
    route: 'Central Relief Hub → St. Jude Refuge',
    detail: '5 Winter Jackets reported water-damaged in transit (demo value).',
    status: 'under_review',
  },
];

export default function Discrepancies() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Supply Discrepancies (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Bulk delivery shortages and damages reported by shelters during receipt confirmation.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {DISCREPANCIES.map((d) => (
          <div key={d.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, fontSize: '15px' }}>#{d.id} • Delivery #{d.deliveryId}</span>
                <StatusBadge status={d.status} />
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{d.route}</div>
              <div style={{ fontSize: '13px', marginTop: '4px' }}>{d.detail}</div>
            </div>
            <Button type="button" variant="outline" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
              <Lock size={14} /> Mark Resolved (Pending)
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}