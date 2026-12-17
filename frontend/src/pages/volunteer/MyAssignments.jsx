import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype volunteer assignments
const ASSIGNMENTS = [
  {
    id: 'WA-8422',
    title: 'Blankets & Jackets Drop',
    pickup: 'Central Collection Centre',
    dropoff: 'Hope Street Shelter (2.4 km)',
    items: '12 Heavy Blankets, 4 Winter Jackets',
    weightKg: 16.5,
    status: 'in_progress',
    date: 'Today, Active',
  },
  {
    id: 'WA-8398',
    title: 'Thermal Packs Delivery',
    pickup: 'North Hub',
    dropoff: 'Riverview Shelter (1.8 km)',
    items: '15 Thermal Underwear Sets',
    weightKg: 9.0,
    status: 'delivered',
    proofStatus: 'Awaiting shelter review (demo)',
    date: 'Dec 15, 2026',
  },
  {
    id: 'WA-8374',
    title: 'Winter Gloves & Hats',
    pickup: 'East Hub Collection Centre',
    dropoff: 'Station Night Shelter (1.2 km)',
    items: '20 Gloves, 20 Wool Hats',
    weightKg: 5.5,
    status: 'delivered',
    proofStatus: 'Shelter-confirmed (demo)',
    date: 'Dec 12, 2026',
  },
];

export default function MyAssignments() {
  const [tab, setTab] = useState('active');

  const visible = ASSIGNMENTS.filter((a) =>
    tab === 'active' ? a.status === 'in_progress' : a.status === 'delivered'
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>My Assignments (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Track your accepted deliveries and completed drop-offs. Shelter proof confirmation is tracked separately from delivery status.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { id: 'active', label: 'Active (1)' },
            { id: 'completed', label: 'Completed (2)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: '7px 14px',
                borderRadius: 'var(--radius-btn)',
                border: `1px solid ${tab === t.id ? 'var(--primary)' : 'var(--border-subtle)'}`,
                backgroundColor: tab === t.id ? 'var(--primary)' : 'transparent',
                color: tab === t.id ? '#fff' : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {visible.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
            No assignments in this view.
          </div>
        ) : (
          visible.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '16px',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 700, fontSize: '15px' }}>#{item.id} • {item.title}</span>
                  <StatusBadge status={item.status} />
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {item.date}{item.proofStatus ? ` • ${item.proofStatus}` : ''}
                </div>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={12} /> <strong>Pickup:</strong> {item.pickup}
                </div>
                <div><strong>Dropoff:</strong> {item.dropoff}</div>
              </div>

              <div style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Package size={14} color="var(--primary)" />
                <span>{item.items} ({item.weightKg} kg)</span>
              </div>

              <div style={{ textAlign: 'right' }}>
                {item.status === 'in_progress' ? (
                  <Link
                    to={`/volunteer/proof/${item.id}`}
                    style={{
                      display: 'inline-flex',
                      justifyContent: 'center',
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-btn)',
                      backgroundColor: 'var(--primary)',
                      color: '#fff',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    Submit Delivery Proof
                  </Link>
                ) : (
                  <Link
                    to={`/volunteer/tasks/${item.id}`}
                    style={{
                      display: 'inline-flex',
                      justifyContent: 'center',
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-btn)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--primary)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    View Task Details
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}