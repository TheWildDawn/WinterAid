import { Camera, Lock, MapPin } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype flagged delivery proofs
const FLAGGED_PROOFS = [
  {
    id: 'WA-8422',
    volunteer: 'Marcus Vance',
    shelter: 'Hope Street Shelter',
    timestamp: 'Dec 17, 2026 • 14:22 IST (Simulated)',
    reason: 'Simulated GPS coordinates recorded outside shelter zone.',
    coords: '23.5350° N, 87.3290° E (Simulated)',
    status: 'flagged',
  },
];

export default function DeliveryProofReview() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Flagged Delivery Proof Review (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Super Admin oversight for flagged delivery proofs — this does not replace the shelter&apos;s normal delivery-proof review and confirmation workflow. GPS/location is supporting evidence only, not conclusive proof. Decisions are pending backend integration.
        </p>
      </div>

      {FLAGGED_PROOFS.map((p) => (
        <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ fontSize: '16px' }}>Task #{p.id} • {p.volunteer} → {p.shelter}</h3>
            <StatusBadge status={p.status} />
          </div>

          <div
            style={{
              height: '140px',
              borderRadius: 'var(--radius-btn)',
              border: '1px dashed var(--border-subtle)',
              backgroundColor: 'var(--bg-canvas)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              padding: '12px',
              textAlign: 'center',
            }}
          >
            <Camera size={24} color="var(--primary)" />
            <span>Simulated delivery photo preview</span>
            <span style={{ fontSize: '11px' }}>
              Privacy reminder: delivery photos should avoid identifiable beneficiary faces unless consent has been obtained.
            </span>
          </div>

          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            <strong>Submitted:</strong> {p.timestamp}
          </div>
          <div style={{ fontSize: '13px' }}>{p.reason}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} /> {p.coords}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
            <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
              <Lock size={14} /> Clear Flag & Approve (Pending)
            </Button>
            <Button type="button" variant="danger" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
              <Lock size={14} /> Uphold Flag (Pending)
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}