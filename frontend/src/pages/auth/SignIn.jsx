
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import Button from '../../components/common/Button';

export default function SignIn() {
  const [method, setMethod] = useState('password');
  const auth = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (method === 'otp') {
      return;
    }

    try {
      await auth.signinRedirect();
    } catch (error) {
      console.error('Sign-in error:', error);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>
        Sign In to WinterAid
      </h2>

      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        One login for your volunteer profile and all managed organisations.
      </p>

      {/* Method Toggle */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '6px',
          padding: '4px',
          backgroundColor: 'var(--bg-canvas)',
          borderRadius: 'var(--radius-btn)',
          marginBottom: '20px',
        }}
      >
        {['password', 'otp'].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMethod(m)}
            style={{
              padding: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              backgroundColor: method === m ? 'var(--bg-surface)' : 'transparent',
              color: method === m ? 'var(--primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            {m === 'password' ? 'Username & Password' : 'Mobile OTP'}
          </button>
        ))}
      </div>

      <form noValidate onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {method === 'password' ? (
          <>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                Username or Email
              </label>
              <input
                type="text"
                required
                placeholder="e.g. aarav_relief"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-btn)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '14px',
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600 }}>
                  Password
                </label>
                <Link
                  to="/auth/forgot-password"
                  style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600 }}
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-btn)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '14px',
                }}
              />
            </div>
          </>
        ) : (
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
              Mobile OTP
            </label>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Mobile OTP sign-in is not available yet. Please use Username & Password.
            </p>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          disabled={method === 'otp' || auth.isLoading}
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '12px',
            marginTop: '4px',
          }}
        >
          {auth.isLoading ? 'Please wait...' : 'Continue with Cognito'}
        </Button>

        {auth.error && (
          <p style={{ color: 'red', fontSize: '13px' }}>
            Authentication error: {auth.error.message}
          </p>
        )}
      </form>

      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
        New to WinterAid?{' '}
        <Link
          to="/auth/sign-up"
          style={{ color: 'var(--primary)', fontWeight: 600 }}
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
