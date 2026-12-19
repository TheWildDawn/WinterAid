import { Link } from 'react-router-dom';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';
import Button from '../common/Button';

export default function Navbar() {
  const { isAuthenticated, isAuthLoading, signOut } = useWinterAidAuth();

  return (
    <header
      style={{
        minHeight: 72,
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 18,
        padding: '12px 48px',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <Link to="/" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>
        WinterAid
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
        <Link to="/how-it-works">How It Works</Link>
        <Link to="/impact">Impact</Link>
        <Link to="/about">About</Link>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {!isAuthLoading && isAuthenticated ? (
          <>
            <Link to="/auth/workspaces">
              <Button variant="outline">My Workspaces</Button>
            </Link>
            <Button variant="primary" onClick={signOut}>Sign Out</Button>
          </>
        ) : (
          <>
            <Link to="/auth/sign-in"><Button variant="outline">Sign In</Button></Link>
            <Link to="/auth/sign-up"><Button variant="primary">Join WinterAid</Button></Link>
          </>
        )}
      </div>
    </header>
  );
}
