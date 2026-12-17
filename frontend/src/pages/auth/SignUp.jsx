import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';

export default function SignUp() {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/auth/workspaces');
  };

  return (
    <div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>Create Your Account</h2>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Start with one personal identity—add volunteer or organisation roles anytime.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Full Name</label>
          <input type="text" required placeholder="Your full name" style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '14px' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Mobile Number</label>
          <input type="tel" required placeholder="+91 98765 43210" style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '14px' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Email Address</label>
          <input type="email" required placeholder="you@example.org" style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '14px' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Password</label>
          <input type="password" required placeholder="Create a strong password" style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '14px' }} />
        </div>

        <Button type="submit" variant="primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '6px' }}>
          Create Account
        </Button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
        Already have an account?{' '}
        <Link to="/auth/sign-in" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Sign In
        </Link>
      </p>
    </div>
  );
}