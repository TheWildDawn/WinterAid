import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Camera, Lock, MapPin, ShieldAlert } from 'lucide-react';
import Button from '../../components/common/Button';

export default function DeliveryProof() {
  const [notes, setNotes] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <Link
          to="/volunteer/dashboard"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--primary)',
            marginBottom: '12px',
          }}
        >
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>

        <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Task #WA-8422 — Delivery Proof Submission</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Destination: <strong>Hope Street Shelter</strong> • 12 Heavy Blankets, 4 Winter Jackets (16.5 kg) • Demo Data
        </p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '28px' }}>
        {/* Step 1: Photo */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: 'var(--accent)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700 }}>
              1
            </span>
            <h3 style={{ fontSize: '16px' }}>Upload Delivery Photo</h3>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />

          <div
            style={{
              padding: '20px',
              borderRadius: 'var(--radius-btn)',
              border: '1px dashed var(--border-subtle)',
              backgroundColor: 'var(--bg-canvas)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected delivery proof preview"
                  style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}
                />
              ) : (
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Camera size={20} />
                </div>
              )}
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>
                  {fileName ? `Local preview: ${fileName}` : 'Select or capture handoff photo'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Previewed locally only — actual upload is pending backend integration
                </div>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
              {previewUrl ? 'Change Photo' : 'Choose File'}
            </Button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '10px',
              fontSize: '12px',
              color: 'var(--accent-text)',
              backgroundColor: 'var(--accent-soft)',
              padding: '8px 12px',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <ShieldAlert size={14} />
            Privacy reminder: Avoid capturing identifiable beneficiary faces without consent.
          </div>
        </div>

        {/* Step 2: Geolocation & Timestamp */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: 'var(--accent)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700 }}>
              2
            </span>
            <h3 style={{ fontSize: '16px' }}>Geolocation & Timestamp</h3>
          </div>
          <div
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-canvas)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '13px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={15} color="var(--primary)" /> <strong>Simulated Demo Coordinates:</strong> 23.5204° N, 87.3119° E
            </div>
            <div style={{ color: 'var(--text-secondary)' }}>
              Simulated Timestamp: Dec 17, 2026 • Real GPS verification is pending backend integration
            </div>
          </div>
        </div>

        {/* Step 3: Notes */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: 'var(--accent)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700 }}>
              3
            </span>
            <h3 style={{ fontSize: '16px' }}>Delivery Notes</h3>
          </div>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe who received the supplies, drop-off location, and item condition..."
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-subtle)',
              fontFamily: 'inherit',
              fontSize: '13px',
            }}
          />
        </div>

        {/* Submit Row */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
          <Link
            to="/volunteer/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '10px 18px',
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--primary)',
              fontSize: '14px',
              fontWeight: 600,
            }}
          >
            Cancel
          </Link>
          <Button
            type="button"
            variant="primary"
            disabled
            title="Pending backend integration"
            style={{ opacity: 0.75, cursor: 'not-allowed' }}
          >
            <Lock size={15} /> Submit Proof for Review (Pending)
          </Button>
        </div>
      </div>
    </div>
  );
}