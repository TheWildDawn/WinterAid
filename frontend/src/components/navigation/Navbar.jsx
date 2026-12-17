import { Link } from 'react-router-dom';
import Button from '../common/Button';

export default function Navbar() {
  return (
    <header
      style={{
        height: '72px',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 48px',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <Link to="/" style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--primary)' }}>
        WinterAid
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '28px', fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>
        <Link to="/how-it-works">How It Works</Link>
        <Link to="/impact">Impact</Link>
        <Link to="/about">About</Link>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link to="/auth/sign-in">
          <Button variant="outline">Sign In</Button>
        </Link>
        <Link to="/auth/sign-up">
          <Button variant="primary">Join WinterAid</Button>
        </Link>
      </div>
    </header>
  );
}