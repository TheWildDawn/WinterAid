import { useWinterAidAuth } from '../../context/useWinterAidAuth';

const pretty = (value) => {
  if (!value) return 'Not provided';
  return String(value)
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

function Detail({ label, value }) {
  return (
    <div style={{ padding: 14, border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 650, color: 'var(--text-primary)', overflowWrap: 'anywhere' }}>
        {value ?? 'Not provided'}
      </div>
    </div>
  );
}

export default function VolunteerProfile() {
  const { profile, profileStatus, auth } = useWinterAidAuth();

  if (profileStatus === 'loading') {
    return <div>Loading your volunteer profile...</div>;
  }

  const volunteer = profile?.volunteerProfile;

  if (!volunteer) {
    return (
      <div className="card">
        <h2>Volunteer profile not found</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
          This account has not completed volunteer registration.
        </p>
      </div>
    );
  }

  const phoneVerified = volunteer.phoneVerificationStatus === 'VERIFIED';
  const active = volunteer.status === 'ACTIVE' || volunteer.status === 'VERIFIED';

  return (
    <div style={{ maxWidth: 850, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 23, fontWeight: 800 }}>Volunteer Profile</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
          These details are loaded from your WinterAid account.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          <span style={{
            padding: '6px 11px',
            borderRadius: 20,
            background: active ? '#dcfce7' : '#fef3c7',
            color: active ? '#166534' : '#92400e',
            fontSize: 12,
            fontWeight: 700,
          }}>
            {pretty(volunteer.status)}
          </span>
          <span style={{
            padding: '6px 11px',
            borderRadius: 20,
            background: phoneVerified ? '#dcfce7' : '#fef3c7',
            color: phoneVerified ? '#166534' : '#92400e',
            fontSize: 12,
            fontWeight: 700,
          }}>
            Phone: {phoneVerified ? 'Verified' : 'Verification pending'}
          </span>
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 17, marginBottom: 16 }}>Personal Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Detail label="Full Name" value={profile?.fullName || 'Not provided'} />
          <Detail label="Email" value={auth?.user?.profile?.email || 'Not provided'} />
          <Detail label="Mobile Number" value={volunteer.phoneNumber} />
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 17, marginBottom: 16 }}>Volunteer Preferences</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Detail label="Carrying Capacity" value={`${volunteer.carryingCapacityKg ?? 'Not provided'} kg`} />
          <Detail label="Transport Mode" value={pretty(volunteer.transportMode)} />
          <Detail label="Preferred Service Area" value={volunteer.serviceArea} />
        </div>
      </div>

      <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
        Profile editing is not enabled yet. Your registered information is shown read-only to avoid unsaved changes.
      </p>
    </div>
  );
}
