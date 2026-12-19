import { useAuth } from 'react-oidc-context';
import { Navigate } from 'react-router-dom';

export default function AdminLogin() {
  const auth = useAuth();
  if (auth.isAuthenticated) return <Navigate to="/admin/dashboard" replace />;
  return <section className="card" style={{ maxWidth: 460, margin: '32px auto', padding: 28 }}>
    <h1 style={{ fontSize: 25, fontWeight: 800 }}>WinterAid Admin Portal</h1>
    <p style={{ color: 'var(--text-secondary)', marginTop: 10, lineHeight: 1.6 }}>Administrator accounts are provisioned manually. Public admin registration is disabled. Sign in using an account that has been assigned an authorised admin role.</p>
    {auth.error && <p role="alert" style={{ color: 'var(--status-danger-text)', marginTop: 12 }}>{auth.error.message}</p>}
    <button type="button" onClick={() => auth.signinRedirect()} disabled={auth.isLoading} style={{ marginTop: 22, width: '100%', padding: 12, borderRadius: 8, fontWeight: 700, background: 'var(--primary)', color: '#fff' }}>Continue to secure admin sign in</button>
  </section>;
}
