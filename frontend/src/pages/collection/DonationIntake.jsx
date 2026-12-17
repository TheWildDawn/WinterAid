import { Lock } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype recent donation intake records
const DONATIONS = [
  { id: 'DON-901', donor: 'Community Warmth Drive', items: '350x Heavy Blankets', date: 'Dec 17, 2026', status: 'received' },
  { id: 'DON-898', donor: 'Individual Donor (Anonymous)', items: '40x Winter Jackets', date: 'Dec 16, 2026', status: 'received' },
  { id: 'DON-895', donor: 'Rotary Club Chapter', items: '200x Thermals, 100x Gloves', date: 'Dec 15, 2026', status: 'pending' },
];

export default function DonationIntake() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Donation Intake (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Pending donations have not yet been verified and must not be included in available inventory. Stock only increases after physical receipt and verification.
          </p>
        </div>
        <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
          <Lock size={15} /> Log Donation (Pending)
        </Button>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>ID</th>
              <th style={{ padding: '10px 8px' }}>Donor / Source</th>
              <th style={{ padding: '10px 8px' }}>Items</th>
              <th style={{ padding: '10px 8px' }}>Date</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {DONATIONS.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                <td style={{ padding: '14px 8px', fontWeight: 500 }}>{row.donor}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.items}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.date}</td>
                <td style={{ padding: '14px 8px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                    <StatusBadge status={row.status} />
                    {row.status === 'pending' && (
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        Unverified — excluded from available stock
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}