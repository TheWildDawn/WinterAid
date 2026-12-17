import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, MapPin, Package } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype task records
const TASKS = [
  { id: 'WA-8455', title: 'Thermal Socks Pack', pickup: 'North Hub Collection Centre', dropoff: 'Station Night Shelter (1.2 km)', items: '10 Thermal Packs', weightKg: 6.0, notes: 'Hand over at the side reception gate.' },
  { id: 'WA-8451', title: 'Shelter Blankets', pickup: 'North Hub Collection Centre', dropoff: 'Riverview Shelter (1.8 km)', items: '8 Blankets, 2 Thermals', weightKg: 11.0, notes: 'Ask for shift coordinator.' },
  { id: 'WA-8462', title: 'Winter Coats Delivery', pickup: 'Central Depot', dropoff: 'Pine Ridge Shelter (3.1 km)', items: '14 Coats, 5 Gloves', weightKg: 18.5, notes: 'Waterproof cover recommended.' },
  { id: 'WA-8470', title: 'Bulk Sleeping Bags', pickup: 'East Hub Collection Centre', dropoff: 'St. Jude Shelter (4.2 km)', items: '22 Sleeping Bags', weightKg: 30.0, notes: 'Requires car or cargo van.' },
];

export default function TaskDetails() {
  const { taskId } = useParams();
  const task = TASKS.find((t) => t.id === taskId);

  const maxCapacityKg = 25;
  const assignedKg = 16.5;
  const remainingKg = Number((maxCapacityKg - assignedKg).toFixed(1));

  if (!task) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '520px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 800 }}>Task Not Found</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          No demo task matches ID <strong>{taskId}</strong>.
        </p>
        <Link to="/volunteer/tasks" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
          <ArrowLeft size={15} /> Back to Find Tasks
        </Link>
      </div>
    );
  }

  const fits = task.weightKg <= remainingKg;
  const overByKg = Number((task.weightKg - remainingKg).toFixed(1));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '820px' }}>
      <Link to="/volunteer/tasks" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
        <ArrowLeft size={15} /> Back to Find Tasks
      </Link>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>#{task.id} • {task.title}</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>Demo / Prototype Task Data</p>
          </div>
          <StatusBadge status="available" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div style={{ padding: '14px', borderRadius: 'var(--radius-btn)', backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '6px' }}>
              <MapPin size={15} color="var(--primary)" /> Route
            </div>
            <div><strong>Pickup:</strong> {task.pickup}</div>
            <div style={{ marginTop: '4px' }}><strong>Dropoff:</strong> {task.dropoff}</div>
          </div>

          <div style={{ padding: '14px', borderRadius: 'var(--radius-btn)', backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '6px' }}>
              <Package size={15} color="var(--primary)" /> Load & Capacity Check
            </div>
            <div><strong>Items:</strong> {task.items}</div>
            <div style={{ marginTop: '4px' }}>
              <strong>Weight:</strong> {task.weightKg} kg (Demo remaining: {remainingKg} kg of {maxCapacityKg} kg max)
            </div>
            <div style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              Transport-mode compatibility will be verified by the backend.
            </div>
          </div>
        </div>

        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          <strong>Instructions:</strong> {task.notes}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: fits ? 'var(--status-success-text)' : 'var(--status-danger-text)' }}>
            {fits
              ? `✓ Eligible: fits within your ${remainingKg} kg remaining capacity (demo values).`
              : `✗ Ineligible: ${overByKg} kg over your ${remainingKg} kg remaining capacity (demo values).`}
          </span>

          <Button
            type="button"
            variant={fits ? 'primary' : 'outline'}
            disabled
            title={fits ? 'Pending backend integration' : 'Exceeds remaining capacity'}
            style={{ opacity: 0.75, cursor: 'not-allowed' }}
          >
            <Lock size={15} /> {fits ? 'Claim Task (Backend Pending)' : 'Exceeds Capacity'}
          </Button>
        </div>
      </div>
    </div>
  );
}