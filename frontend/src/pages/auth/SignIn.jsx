import { Link } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import Button from '../../components/common/Button';

export default function SignIn() {
  const auth = useAuth();

  const handleSignIn = async () => {
    try {
      await auth.signinRedirect();
    } catch (error) {
      console.error('Cognito sign-in could not be started:', error);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
        Sign In to WinterAid
      </h2>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>
        Sign in securely with your WinterAid account. Cognito will handle your credentials.
      </p>

      <Button
        type="button"
        variant="primary"
        disabled={auth.isLoading}
        onClick={handleSignIn}
        style={{ width: '100%', justifyContent: 'center', padding: 12 }}
      >
        {auth.isLoading ? 'Please wait...' : 'Continue with Cognito'}
      </Button>

      {auth.error && (
        <p role="alert" style={{ color: '#dc2626', fontSize: 13, marginTop: 14 }}>
          Authentication error: {auth.error.message}
        </p>
      )}

      <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 20 }}>
        New to WinterAid?{' '}
        <Link to="/auth/sign-up" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Create an account
        </Link>
      </p>
    </div>
  );
}
