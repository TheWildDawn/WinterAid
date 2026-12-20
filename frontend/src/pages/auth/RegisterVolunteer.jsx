
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import { registerVolunteer } from '../../services/api';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';

const initialForm = {
  phoneNumber: '+91',
  carryingCapacityKg: '10',
  transportMode: 'WALKING',
  serviceArea: '',
};

export default function RegisterVolunteer() {
  const auth = useAuth();
  const navigate = useNavigate();
  const { profile, profileStatus, refreshProfile } = useWinterAidAuth();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profileStatus === 'loaded' && profile?.volunteerProfile) {
      navigate('/volunteer/dashboard', { replace: true });
    }
  }, [profileStatus, profile, navigate]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!auth.isAuthenticated || !auth.user?.access_token) {
      setError('Please sign in before registering as a volunteer.');
      return;
    }

    const capacity = Number(form.carryingCapacityKg);

    if (!Number.isFinite(capacity) || capacity <= 0 || capacity > 1000) {
      setError('Enter a carrying capacity between 1 and 1000 kg.');
      return;
    }

    if (!/^\+[1-9]\d{7,14}$/.test(form.phoneNumber.trim())) {
      setError('Enter a valid international phone number, e.g. +919876543210.');
      return;
    }

    if (
      form.serviceArea.trim().length < 2 ||
      form.serviceArea.trim().length > 100
    ) {
      setError('Service area must contain between 2 and 100 characters.');
      return;
    }

    setLoading(true);

    try {
      await registerVolunteer(auth.user.access_token, {
        phoneNumber: form.phoneNumber.trim(),
        carryingCapacityKg: capacity,
        transportMode: form.transportMode,
        serviceArea: form.serviceArea.trim(),
      });

      const updatedProfile = await refreshProfile();

      if (!updatedProfile?.volunteerProfile) {
        throw new Error(
          'Registration was submitted, but the volunteer profile could not be reloaded. Please refresh the page.'
        );
      }

      navigate('/volunteer/dashboard', { replace: true });
    } catch (err) {
      if (
        err.response?.status === 409 &&
        err.response?.data?.code === 'VOLUNTEER_ALREADY_REGISTERED'
      ) {
        try {
          const existingProfile = await refreshProfile();

          if (existingProfile?.volunteerProfile) {
            navigate('/volunteer/dashboard', { replace: true });
            return;
          }
        } catch {
          // Preserve and display the original registration error.
        }
      }

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to complete volunteer registration. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = {
    width: '100%',
    padding: '11px 12px',
    border: '1px solid var(--border-subtle)',
    borderRadius: 8,
    background: 'var(--bg-canvas)',
    color: 'var(--text-primary)',
    fontSize: 14,
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 7,
    color: 'var(--text-primary)',
  };

  if (profileStatus === 'loading') {
    return <div style={{ padding: 24 }}>Loading your account...</div>;
  }

  return (
    <div>
      <h2 style={{ fontSize: 25, fontWeight: 800, marginBottom: 6 }}>
        Volunteer Registration
      </h2>

      <p
        style={{
          fontSize: 14,
          color: 'var(--text-secondary)',
          marginBottom: 22,
        }}
      >
        Tell us how you can help deliver winter supplies.
      </p>

      <div
        style={{
          padding: 13,
          borderRadius: 8,
          background: 'var(--primary-soft)',
          marginBottom: 20,
          fontSize: 13,
          lineHeight: 1.6,
          color: 'var(--text-primary)',
        }}
      >
        <strong>Hackathon demo access</strong>
        <p style={{ marginTop: 4 }}>
          Phone OTP verification is not currently enabled. Your volunteer
          profile will remain pending verification, but you can use the
          volunteer workspace during this demo.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 17 }}>
          <label htmlFor="phoneNumber" style={labelStyle}>
            Mobile Number
          </label>

          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            value={form.phoneNumber}
            onChange={updateField}
            placeholder="+919876543210"
            required
            style={fieldStyle}
          />

          <small style={{ color: 'var(--text-secondary)' }}>
            Include your country code. Entering a number does not verify it.
          </small>
        </div>

        <div style={{ marginBottom: 17 }}>
          <label htmlFor="carryingCapacityKg" style={labelStyle}>
            Carrying Capacity (kg)
          </label>

          <input
            id="carryingCapacityKg"
            name="carryingCapacityKg"
            type="number"
            min="0.5"
            max="1000"
            step="0.5"
            value={form.carryingCapacityKg}
            onChange={updateField}
            required
            style={fieldStyle}
          />
        </div>

        <div style={{ marginBottom: 17 }}>
          <label htmlFor="transportMode" style={labelStyle}>
            Transport Mode
          </label>

          <select
            id="transportMode"
            name="transportMode"
            value={form.transportMode}
            onChange={updateField}
            style={fieldStyle}
          >
            <option value="WALKING">Walking</option>
            <option value="BICYCLE">Bicycle</option>
            <option value="MOTORCYCLE">Motorcycle</option>
            <option value="CAR">Car</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label htmlFor="serviceArea" style={labelStyle}>
            Preferred Service Area
          </label>

          <input
            id="serviceArea"
            name="serviceArea"
            type="text"
            value={form.serviceArea}
            onChange={updateField}
            placeholder="Enter your city or locality"
            minLength={2}
            maxLength={100}
            required
            style={fieldStyle}
          />
        </div>

        {error && (
          <p
            role="alert"
            style={{
              color: '#dc2626',
              fontSize: 13,
              marginBottom: 15,
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !auth.isAuthenticated}
          style={{
            width: '100%',
            padding: 12,
            border: 'none',
            borderRadius: 8,
            background: 'var(--primary)',
            color: '#fff',
            fontWeight: 700,
            cursor: loading ? 'wait' : 'pointer',
            opacity: loading || !auth.isAuthenticated ? 0.6 : 1,
          }}
        >
          {loading ? 'Submitting...' : 'Submit Volunteer Registration'}
        </button>
      </form>
    </div>
  );
}
