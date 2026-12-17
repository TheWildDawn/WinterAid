import { Link } from 'react-router-dom';
import { ClipboardList, MapPin, Package, Truck, Users } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype bulk delivery records
const BULK_DELIVERIES = [
  { id: 'BD-4892', from: 'East Hub Collection Centre', items: '450x Blankets, 150x Thermals', eta: 'Today, 15:30', status: 'pending' },
  { id: 'BD-4889', from: 'Central Relief Hub', items: '200x Jackets, 100x Sleeping Bags', eta: 'Dec 18, 18:00', status: 'dispatched' },
  { id: 'BD-4876', from: 'West Valley Depot', items: '120x Gloves, 80x Wool Hats', eta: 'Completed Dec 15', status: 'received' },
];

// Demo/prototype delivery proof submissions
const PROOFS = [
  { name: 'Marcus Vance', area: 'Zone B — Shelter Annex', items: '12 Blankets, 4 Jackets', coords: '23.5204° N, 87.3119° E' },
  { name: 'Elena Rostova', area: 'Elderly Relief Station', items: '8 Blankets, 6 Thermal Packs', coords: '23.5311° N, 87.3022° E' },
];

export default function ShelterDashboard() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {[
          { label: 'Available Stock', value: '1,420', note: '840 Blankets • 320 Jackets', icon: Package },
          { label: 'Pending Requests', value: '3', note: '2 Awaiting allocation', icon: ClipboardList },
          { label: 'Incoming Bulk Deliveries', value: '2', note: '1 Expected today', icon: Truck },
          { label: 'Active Volunteer Tasks', value: '8', note: '6 In progress • 2 Open', icon: Users },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Icon size={20} color="var(--primary)" />
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{kpi.label}</div>
              <div className="tabular-nums" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                {kpi.value}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{kpi.note}</div>
            </div>
          );
        })}
      </div>

      {/* Main Split Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.65fr 1fr', gap: '20px', alignItems: 'start' }}>
        {/* Incoming Bulk Deliveries Table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px' }}>Incoming Bulk Deliveries (Demo Data)</h3>
            <Link to="/shelter/deliveries" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
              View all
            </Link>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                  <th style={{ padding: '10px 8px' }}>ID</th>
                  <th style={{ padding: '10px 8px' }}>Collection Centre</th>
                  <th style={{ padding: '10px 8px' }}>Items</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {BULK_DELIVERIES.map((row) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                    <td style={{ padding: '14px 8px' }}>{row.from}</td>
                    <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.items}</td>
                    <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
                    <td style={{ padding: '14px 8px', textAlign: 'right' }}>
                      {row.status === 'dispatched' ? (
                        <Link to="/shelter/confirm-receipt">
                          <Button variant="primary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                            Confirm Receipt
                          </Button>
                        </Link>
                      ) : row.status === 'pending' ? (
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Awaiting dispatch</span>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{row.eta}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Proofs Awaiting Review */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px' }}>Proofs Awaiting Review (Demo Data)</h3>
            <StatusBadge status="pending" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {PROOFS.map((proof) => (
              <div
                key={proof.name}
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-btn)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '14px' }}>{proof.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{proof.area} • {proof.items}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={12} /> {proof.coords} (Matched)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '4px' }}>
                  <Button
                    type="button"
                    variant="primary"
                    disabled
                    title="Pending backend integration"
                    style={{ justifyContent: 'center', padding: '7px', fontSize: '12px', opacity: 0.7, cursor: 'not-allowed' }}
                  >
                    Approve (Pending)
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    disabled
                    title="Pending backend integration"
                    style={{ justifyContent: 'center', padding: '7px', fontSize: '12px', opacity: 0.7, cursor: 'not-allowed' }}
                  >
                    Flag (Pending)
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}