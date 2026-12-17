import { useState } from 'react';
import { Lock, Truck, User } from 'lucide-react';
import Button from '../../components/common/Button';

export default function VolunteerProfile() {
  const [form, setForm] = useState({
    fullName: 'Demo Volunteer',
    phone: '+91 98765 43210',
    email: 'volunteer@example.org',
    transportMode: 'two_wheeler',
    maxCapacityKg: 25,
    maxVolumeLitres: '',
    serviceArea: 'Central & North Sector',
    available: true,
  });

  const committedCapacityKg = 16.5; // Demo active assignment commitment
  const remainingCapacityKg = Math.max(0, Number((form.maxCapacityKg - committedCapacityKg).toFixed(1)));

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Volunteer Profile (Demo Data)</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Changes only update this local preview — saving is pending backend integration.
            </p>
          </div>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
              Verified Mobile Number
            </label>
            <input
              type="tel"
              readOnly
              value={form.phone}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-secondary)',
                fontSize: '13px',
              }}
            />
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Managed through your personal account settings (demo value).
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Preferred Service Area</label>
            <input
              type="text"
              value={form.serviceArea}
              onChange={(e) => update('serviceArea', e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
              <Truck size={14} color="var(--primary)" /> Transport Mode
            </label>
            <select
              value={form.transportMode}
              onChange={(e) => update('transportMode', e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', backgroundColor: '#fff', fontSize: '13px' }}
            >
              <option value="on_foot">On Foot / Backpack</option>
              <option value="bicycle">Bicycle</option>
              <option value="two_wheeler">Two-Wheeler</option>
              <option value="car">Car / Hatchback</option>
              <option value="van">Cargo Van</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Max Carrying Capacity (kg, demo)</label>
            <input
              type="number"
              min={1}
              step={1}
              value={form.maxCapacityKg}
              onChange={(e) => update('maxCapacityKg', Math.max(1, Math.floor(Number(e.target.value) || 1)))}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Max Carrying Volume (litres, optional demo)</label>
            <input
              type="number"
              min={1}
              step={1}
              value={form.maxVolumeLitres}
              onChange={(e) => update('maxVolumeLitres', e.target.value)}
              placeholder="e.g. 40"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
        </div>

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-btn)',
            backgroundColor: 'var(--bg-canvas)',
            border: '1px solid var(--border-subtle)',
            fontSize: '13px',
          }}
        >
          <strong>Remaining Carrying Capacity (Demo Values):</strong> {remainingCapacityKg} kg remaining ({form.maxCapacityKg} kg max − {committedCapacityKg} kg committed to active assignments).
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => update('available', e.target.checked)}
            />
            Mark me as available for nearby delivery tasks (demo toggle)
          </label>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', marginLeft: '22px' }}>
            Switching availability off prevents new assignments but does not cancel already accepted tasks.
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
          <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
            <Lock size={15} /> Save Profile (Backend Pending)
          </Button>
        </div>
      </div>
    </div>
  );
}