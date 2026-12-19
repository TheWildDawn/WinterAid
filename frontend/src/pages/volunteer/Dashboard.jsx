import { Link } from 'react-router-dom';
import { MapPin, Package, Truck, UserRound } from 'lucide-react';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';

const pretty = (value) => value
  ? String(value).toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  : 'Not provided';

export default function VolunteerDashboard() {
  const { profile } = useWinterAidAuth();
  const volunteer = profile?.volunteerProfile;

  const phoneVerified = volunteer?.phoneVerificationStatus === 'VERIFIED';
  const volunteerActive = volunteer?.status === 'ACTIVE' || volunteer?.status === 'VERIFIED';
  const canClaimTasks = phoneVerified && volunteerActive;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>Volunteer Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 5 }}>
          Welcome{profile?.fullName ? `, ${profile.fullName}` : ''}.
        </p>
      </div>

      {!canClaimTasks && (
        <div className="card" style={{ padding: 20, borderLeft: '4px solid #d97706' }}>
          <h2 style={{ fontSize: 17, fontWeight: 750, color: '#92400e' }}>
            Volunteer verification pending
          </h2>
          <p style={{ marginTop: 8, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            Your volunteer profile has been saved. Phone verification has not been completed yet.
            You can view your profile, but claiming delivery tasks will remain unavailable until
            your phone number and volunteer status are verified.
          </p>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        <div className="card" style={{ padding: 20 }}>
          <UserRound size={21} color="var(--primary)" />
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 12 }}>Volunteer Status</div>
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 5 }}>{pretty(volunteer?.status)}</div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <Package size={21} color="var(--primary)" />
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 12 }}>Carrying Capacity</div>
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 5 }}>
            {volunteer?.carryingCapacityKg ?? '—'} kg
          </div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <Truck size={21} color="var(--primary)" />
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 12 }}>Transport Mode</div>
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 5 }}>{pretty(volunteer?.transportMode)}</div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <MapPin size={21} color="var(--primary)" />
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 12 }}>Service Area</div>
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 5 }}>{volunteer?.serviceArea || '—'}</div>
        </div>
      </div>

      <div className="card" style={{ padding: 22 }}>
        <h2 style={{ fontSize: 18, fontWeight: 750 }}>Your next steps</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>
          <Link to="/volunteer/profile" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            View registered profile
          </Link>
          {canClaimTasks ? (
            <Link to="/volunteer/tasks" style={{ color: 'var(--primary)', fontWeight: 700 }}>
              Find delivery tasks
            </Link>
          ) : (
            <span style={{ color: 'var(--text-secondary)' }} title="Available after verification">
              Find delivery tasks (locked pending verification)
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
