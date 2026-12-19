import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';

export default function ProfileCompletion() {
  const {
    isAuthenticated,
    isAuthLoading,
    profileStatus,
    createProfile,
  } = useWinterAidAuth();

  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthLoading || profileStatus === 'loading') {
    return <p>Checking your account...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/sign-in" replace />;
  }

  if (profileStatus === 'loaded') {
    return <Navigate to="/auth/workspaces" replace />;
  }

  if (profileStatus === 'error') {
    return (
      <div>
        <h2>Unable to load your profile</h2>
        <p>Please try again later.</p>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const name = fullName.trim();

    if (name.length < 2 || name.length > 100) {
      setError('Your name must contain between 2 and 100 characters.');
      return;
    }

    try {
      setSubmitting(true);
      await createProfile(name);
      navigate('/auth/workspaces', { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const code = err.response?.data?.code;

      if (status === 409 || code === 'PROFILE_ALREADY_EXISTS') {
        navigate('/auth/workspaces', { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
        'Unable to create your profile. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>
        Complete Your Profile
      </h2>

      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Your Cognito account is ready. Add your name to create your WinterAid profile.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
      >
        <div>
          <label
            htmlFor="fullName"
            style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}
          >
            Full Name
          </label>

          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            minLength={2}
            maxLength={100}
            placeholder="Enter your full name"
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-subtle)',
              fontSize: '14px',
            }}
          />
        </div>

        {error && (
          <p style={{ color: 'var(--danger, #dc2626)', fontSize: '13px' }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{ width: '100%', padding: '12px', cursor: submitting ? 'wait' : 'pointer' }}
        >
          {submitting ? 'Creating Profile...' : 'Continue'}
        </button>
      </form>
    </div>
  );
}