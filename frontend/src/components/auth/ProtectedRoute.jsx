
import { useAuth } from 'react-oidc-context';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.isLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        Checking your session...
      </div>
    );
  }

  if (auth.error || !auth.isAuthenticated) {
    return (
      <Navigate
        to="/auth/sign-in"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}
