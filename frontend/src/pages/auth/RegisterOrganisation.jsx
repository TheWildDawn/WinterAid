
import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { registerOrganisation } from '../../services/api';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';

export default function RegisterOrganisation() {
  const [params] = useSearchParams();
  const { accessToken } = useWinterAidAuth();

  const requestedType =
    params.get('type') === 'collection_centre'
      ? 'COLLECTION_CENTRE'
      : 'SHELTER';

  const [form, setForm] = useState({
    type: requestedType,
    name: '',
    email: '',
    registrationNumber: '',
    address: '',
    city: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const update = (e) => {
    setForm((old) => ({
      ...old,
      [e.target.name]: e.target.value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await registerOrganisation(accessToken, form);
      setSubmitted(result.organisation);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to submit organisation.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 12px',
    border: '1px solid var(--border-subtle)',
    borderRadius: 8,
    background: 'var(--bg-canvas)',
    color: 'var(--text-primary)',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 13,
    fontWeight: 650,
    marginBottom: 6,
  };

  if (submitted) {
    const isShelter = submitted.type === 'SHELTER';

    return (
      <section className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>
          Organisation registered successfully
        </h2>

        <p style={{ marginTop: 12 }}>
          Your {isShelter ? 'shelter' : 'collection centre'} application for{' '}
          <strong>{submitted.name}</strong> has been saved.
        </p>

        <p style={{ marginTop: 12, color: 'var(--text-secondary)' }}>
          Verification status:{' '}
          <strong>
            {submitted.verificationStatus || 'PENDING_EMAIL_VERIFICATION'}
          </strong>
        </p>

        <div
          style={{
            marginTop: 16,
            padding: 14,
            borderRadius: 8,
            background: 'var(--primary-soft)',
            color: 'var(--text-primary)',
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          <strong>Hackathon demo access</strong>
          <p style={{ marginTop: 5 }}>
            You can access your organisation workspace during this demo
            while verification is pending. This temporary access does not
            change your organisation's verification status.
          </p>
        </div>

        <Link
          to="/auth/workspaces"
          style={{
            display: 'inline-block',
            marginTop: 20,
            color: 'var(--primary)',
            fontWeight: 700,
          }}
        >
          Continue to workspaces
        </Link>
      </section>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: 25, fontWeight: 800, marginBottom: 6 }}>
        Register an Organisation
      </h2>

      <p
        style={{
          color: 'var(--text-secondary)',
          fontSize: 13,
          marginBottom: 20,
        }}
      >
        Use your personal WinterAid account to register an organisation
        workspace. No separate login is created.
      </p>

      <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
        <div>
          <label style={labelStyle} htmlFor="type">
            Organisation type
          </label>
          <select
            id="type"
            name="type"
            value={form.type}
            onChange={update}
            style={inputStyle}
          >
            <option value="SHELTER">Shelter</option>
            <option value="COLLECTION_CENTRE">Collection Centre</option>
          </select>
        </div>

        <div>
          <label style={labelStyle} htmlFor="name">
            Organisation name
          </label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={update}
            required
            minLength={2}
            maxLength={120}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle} htmlFor="email">
            Organisation email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            required
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle} htmlFor="registrationNumber">
            Registration / NGO number (optional)
          </label>
          <input
            id="registrationNumber"
            name="registrationNumber"
            value={form.registrationNumber}
            onChange={update}
            maxLength={80}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle} htmlFor="address">
            Address
          </label>
          <input
            id="address"
            name="address"
            value={form.address}
            onChange={update}
            required
            minLength={5}
            maxLength={300}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle} htmlFor="city">
            City / District
          </label>
          <input
            id="city"
            name="city"
            value={form.city}
            onChange={update}
            required
            minLength={2}
            maxLength={100}
            style={inputStyle}
          />
        </div>

        {error && (
          <p
            role="alert"
            style={{
              color: 'var(--status-danger-text)',
              fontSize: 13,
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{
            padding: 12,
            borderRadius: 8,
            fontWeight: 700,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Submitting...' : 'Register organisation'}
        </button>
      </form>
    </div>
  );
}
