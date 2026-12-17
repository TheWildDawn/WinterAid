import { Camera, Lock, MapPin } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype volunteer proof submissions awaiting shelter review (no beneficiary PII)
const PROOFS = [
  {
    id: 'WA-8422',
    name: 'Marcus Vance',
    area: 'Zone B — Shelter Annex',
    items: '12 Blankets, 4 Jackets',
    timestamp: 'Dec 17, 2026 • 14:22 IST (Simulated)',
    coords: '23.5204° N, 87.3119° E (Simulated)',
    status: 'pending',
  },
  {
    id: 'WA-8410',
    name: 'Elena Rostova',
    area: 'Elderly Relief Station',
    items: '8 Blankets, 6 Thermal Packs',
    timestamp: 'Dec 17, 2026 • 12:05 IST (Simulated)',
    coords: '23.5311° N, 87.3022° E (Simulated)',
    status: 'pending',
  },
];

export default function ProofReview() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Review Delivery Proofs (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Last-mile volunteer delivery proofs awaiting shelter review. GPS/location is supporting evidence, not conclusive proof. Approve/Flag actions are pending backend integration.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        {PROOFS.map((proof) => (
          <div key={proof.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '15px' }}>{proof.name} • #{proof.id}</span>
              <StatusBadge status={proof.status} />
            </div>

            <div
              style={{
                height: '120px',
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
              }}
            >
              <Camera size={22} color="var(--primary)" />
              <span>Simulated delivery photo preview</span>
            </div>

            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{proof.area} • {proof.items}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              <strong>Submitted:</strong> {proof.timestamp}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={14} /> {proof.coords}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Note: Location data is supporting evidence only, not conclusive proof of handoff.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '6px' }}>
              <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ justifyContent: 'center', opacity: 0.75, cursor: 'not-allowed' }}>
                <Lock size={14} /> Approve (Pending)
              </Button>
              <Button type="button" variant="danger" disabled title="Pending backend integration" style={{ justifyContent: 'center', opacity: 0.75, cursor: 'not-allowed' }}>
                <Lock size={14} /> Flag (Pending)
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}