import { Link } from 'react-router-dom';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';
import Button from '../../components/common/Button';

export default function SignUp() {
  const { signIn } = useWinterAidAuth();

  return (
    <div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>
        Create Your Account
      </h2>

      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Create one personal identity to get started with WinterAid. You can add volunteer or organisation roles later.
      </p>

      <Button
        type="button"
        variant="primary"
        onClick={signIn}
        style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
      >
        Continue with Cognito
      </Button>

      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
        Already have an account?{' '}
        <Link to="/auth/sign-in" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Sign In
        </Link>
      </p>
    </div>
  );
}