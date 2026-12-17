import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import Button from '../../components/common/Button';

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState('');

  return (
    <div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>Forgot Password</h2>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Enter your registered email, username, or mobile number to recover access.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
            Email, Username, or Mobile Number
          </label>
          <input
            type="text"
            required
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. you@example.org"
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-subtle)',
              fontSize: '14px',
            }}
          />
        </div>

        <Button
          type="button"
          variant="primary"
          disabled
          title="Pending backend integration"
          style={{ width: '100%', justifyContent: 'center', padding: '12px', opacity: 0.75, cursor: 'not-allowed' }}
        >
          <Lock size={15} /> Send Recovery Link (Backend Pending)
        </Button>
      </div>

      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
        Remembered your password?{' '}
        <Link to="/auth/sign-in" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Sign In
        </Link>
      </p>
    </div>
  );
}