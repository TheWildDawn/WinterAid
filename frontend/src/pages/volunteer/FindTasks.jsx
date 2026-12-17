import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype task list
const TASKS = [
  { id: 'WA-8455', title: 'Thermal Socks Pack', pickup: 'North Hub', dropoff: 'Station Night Shelter (1.2 km)', items: '10 Thermal Packs', weightKg: 6.0, status: 'available' },
  { id: 'WA-8451', title: 'Shelter Blankets', pickup: 'North Hub', dropoff: 'Riverview Shelter (1.8 km)', items: '8 Blankets, 2 Thermals', weightKg: 11.0, status: 'available' },
  { id: 'WA-8462', title: 'Winter Coats Delivery', pickup: 'Central Depot', dropoff: 'Pine Ridge Shelter (3.1 km)', items: '14 Coats, 5 Gloves', weightKg: 18.5, status: 'available' },
  { id: 'WA-8470', title: 'Bulk Sleeping Bags', pickup: 'East Hub', dropoff: 'St. Jude Shelter (4.2 km)', items: '22 Sleeping Bags', weightKg: 30.0, status: 'available' },
];

export default function FindTasks() {
  const [query, setQuery] = useState('');
  const [onlyEligible, setOnlyEligible] = useState(false);

  const maxCapacityKg = 25;
  const assignedKg = 16.5;
  const remainingKg = Number((maxCapacityKg - assignedKg).toFixed(1));

  const filtered = TASKS.filter((t) => {
    const q = query.toLowerCase();
    const matchesQuery =
      t.title.toLowerCase().includes(q) ||
      t.pickup.toLowerCase().includes(q) ||
      t.dropoff.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q);
    const matchesCap = !onlyEligible || t.weightKg <= remainingKg;
    return matchesQuery && matchesCap;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Find Nearby Tasks (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Remaining capacity (demo values): <strong style={{ color: 'var(--primary)' }}>{remainingKg} kg</strong> ({assignedKg} kg assigned of {maxCapacityKg} kg max)
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search task, pickup, or shelter..."
              style={{
                padding: '8px 12px 8px 32px',
                borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border-subtle)',
                fontSize: '13px',
              }}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={onlyEligible}
              onChange={(e) => setOnlyEligible(e.target.checked)}
            />
            Eligible for my capacity only
          </label>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
            No demo tasks match your current filters.
          </div>
        ) : (
          filtered.map((task) => {
            const fits = task.weightKg <= remainingKg;
            return (
              <div
                key={task.id}
                className="card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '16px',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '15px' }}>#{task.id} • {task.title}</span>
                    <StatusBadge status={task.status} />
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{task.items}</div>
                </div>

                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={12} /> <strong>Pickup:</strong> {task.pickup}
                  </div>
                  <div><strong>Dropoff:</strong> {task.dropoff}</div>
                </div>

                <div style={{ fontSize: '12px', fontWeight: 600, color: fits ? 'var(--status-success-text)' : 'var(--status-danger-text)' }}>
                  {task.weightKg} kg {fits ? '• ✓ Eligible (fits capacity)' : '• ✗ Ineligible (exceeds remaining)'}
                </div>

                <Link
                  to={`/volunteer/tasks/${task.id}`}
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
                  View Details
                </Link>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}