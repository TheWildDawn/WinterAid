import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Package, Truck } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype task data
const NEARBY_TASKS = [
  {
    id: 'WA-8451',
    title: 'Shelter Blankets',
    pickup: 'North Hub Collection Centre',
    dropoff: 'Riverview Shelter (1.8 km)',
    items: '8 Blankets, 2 Thermals',
    weightKg: 11,
  },
  {
    id: 'WA-8462',
    title: 'Winter Coats Delivery',
    pickup: 'Central Depot',
    dropoff: 'Pine Ridge Shelter (3.1 km)',
    items: '14 Coats, 5 Gloves',
    weightKg: 18.5,
  },
  {
    id: 'WA-8470',
    title: 'Bulk Sleeping Bags',
    pickup: 'East Hub Collection Centre',
    dropoff: 'St. Jude Shelter (4.2 km)',
    items: '22 Sleeping Bags',
    weightKg: 30,
  },
];

export default function VolunteerDashboard() {
  const [available, setAvailable] = useState(true);

  const maxCapacityKg = 25;
  const assignedCapacityKg = 16.5;
  const remainingCapacityKg = Number((maxCapacityKg - assignedCapacityKg).toFixed(1));
  const usedCapacityPct = Math.round((assignedCapacityKg / maxCapacityKg) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Row: Availability & Capacity + KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr 1fr', gap: '16px' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--primary)' }}>Availability & Capacity</span>
            <button
              type="button"
              onClick={() => setAvailable((prev) => !prev)}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-subtle)',
                backgroundColor: available ? 'var(--primary)' : 'var(--status-muted-bg)',
                color: available ? '#fff' : 'var(--status-muted-text)',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              {available ? '● Available' : '○ Offline'}
            </button>
          </div>

          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Carrying Capacity: <strong style={{ color: 'var(--text-primary)' }}>{maxCapacityKg} kg max</strong> (Two-Wheeler)
            </div>
            <div style={{ height: '8px', backgroundColor: 'var(--bg-canvas)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: `${usedCapacityPct}%`, height: '100%', backgroundColor: 'var(--primary)', borderRadius: '999px' }} />
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              {assignedCapacityKg} kg assigned • {remainingCapacityKg} kg remaining ({usedCapacityPct}% used)
            </div>
          </div>
        </div>

        {[
          { label: 'Active Assignments', value: '1', note: 'Task #WA-8422', icon: Truck },
          { label: 'Completed Deliveries', value: '42', note: '+5 this week', icon: CheckCircle2 },
          { label: 'Total Items Delivered', value: '218', note: 'Blankets, coats, kits', icon: Package },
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

      {/* Active Delivery Spotlight */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderLeft: '4px solid var(--accent)',
          gap: '24px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h3 style={{ fontSize: '18px' }}>Active Delivery Now • Task #WA-8422</h3>
            <StatusBadge status="in_progress" />
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={15} /> Central Collection Centre → Hope Street Shelter (2.4 km away)
          </div>
          <div style={{ fontSize: '13px', marginTop: '6px' }}>
            12 Heavy Blankets, 4 Winter Jackets (16.5 kg)
          </div>
        </div>

        <Link to="/volunteer/proof">
          <Button variant="primary">
            Submit Delivery Proof <ArrowRight size={16} />
          </Button>
        </Link>
      </div>

      {/* Nearby Eligible Tasks */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px' }}>Nearby Eligible Tasks (Demo Data)</h3>
          <Link to="/volunteer/tasks" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
            View all tasks
          </Link>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {NEARBY_TASKS.map((task) => {
            const fits = task.weightKg <= remainingCapacityKg;
            const pct = Math.min(100, Math.round((task.weightKg / remainingCapacityKg) * 100));

            return (
              <div
                key={task.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 1.2fr 1fr auto',
                  gap: '16px',
                  alignItems: 'center',
                  padding: '14px',
                  borderRadius: 'var(--radius-btn)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>#{task.id} • {task.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{task.items}</div>
                </div>

                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  <div><strong>Pickup:</strong> {task.pickup}</div>
                  <div><strong>Dropoff:</strong> {task.dropoff}</div>
                </div>

                <div>
                  <div style={{ height: '6px', backgroundColor: '#e5e2d9', borderRadius: '999px', overflow: 'hidden', marginBottom: '4px' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        backgroundColor: fits ? 'var(--accent)' : 'var(--status-danger-text)',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: fits ? 'var(--text-secondary)' : 'var(--status-danger-text)', fontWeight: 600 }}>
                    {fits
                      ? `Fits remaining (${task.weightKg} / ${remainingCapacityKg} kg)`
                      : `Exceeds remaining (${task.weightKg} / ${remainingCapacityKg} kg)`}
                  </div>
                </div>

                <Button
                  type="button"
                  variant={fits ? 'primary' : 'outline'}
                  disabled={!fits}
                  title={fits ? 'Pending backend integration' : `Exceeds remaining capacity (${remainingCapacityKg} kg)`}
                  style={{ opacity: fits ? 1 : 0.55, cursor: fits ? 'not-allowed' : 'not-allowed' }}
                >
                  {fits ? 'Claim Task (Backend Pending)' : 'Too Heavy'}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}