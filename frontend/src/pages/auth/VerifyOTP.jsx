import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import Button from '../../components/common/Button';

export default function VerifyOTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);

  const handleChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!digits) return;
    const next = ['', '', '', '', '', ''];
    digits.split('').forEach((d, i) => {
      next[i] = d;
    });
    setOtp(next);
    inputRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  return (
    <div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>Verify Mobile OTP</h2>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Enter the 6-digit code sent to your mobile number (Demo UI — no SMS is sent).
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', marginBottom: '20px' }}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => (inputRefs.current[i] = el)}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`OTP digit ${i + 1} of 6`}
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            className="tabular-nums"
            style={{
              height: '48px',
              textAlign: 'center',
              fontSize: '20px',
              fontWeight: 700,
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        ))}
      </div>

      <Button
        type="button"
        variant="primary"
        disabled
        title="Pending backend integration"
        style={{ width: '100%', justifyContent: 'center', padding: '12px', opacity: 0.75, cursor: 'not-allowed' }}
      >
        <Lock size={15} /> Verify OTP (Backend Pending)
      </Button>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginTop: '18px' }}>
        <Link to="/auth/sign-in" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Change number / Back to Sign In
        </Link>
        <span style={{ color: 'var(--text-secondary)' }}>Resend OTP (Pending)</span>
      </div>
    </div>
  );
}