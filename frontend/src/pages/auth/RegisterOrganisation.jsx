import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Lock, Truck, Upload } from 'lucide-react';
import Button from '../../components/common/Button';

const STEPS = ['Type', 'Details', 'Docs', 'Review'];

export default function RegisterOrganisation() {
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    orgType: 'shelter',
    name: '',
    regNo: '',
    address: '',
    city: '',
    repName: '',
    repPhone: '',
    regCertFile: '',
    repIdFile: '',
    addressProofFile: '',
  });

  const update = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (error) setError('');
  };

  const handleNext = () => {
    if (step === 1) {
      if (!form.name.trim() || !form.regNo.trim() || !form.address.trim() || !form.city.trim()) {
        setError('Please enter organisation name, registration number, address, and city.');
        return;
      }
    }
    if (step === 2) {
      const digits = form.repPhone.replace(/\D/g, '');
      if (!form.repName.trim()) {
        setError('Please enter the authorised representative name.');
        return;
      }
      if (digits.length < 10) {
        setError('Please enter a valid mobile number (at least 10 digits).');
        return;
      }
    }
    setError('');
    setStep((s) => s + 1);
  };

  return (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px' }}>Register Organisation</h2>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
        This associates a new organisation with your existing personal account (it does not create a separate login). Demo wizard — submissions are disabled pending backend integration.
      </p>

      {/* Progress Stepper */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '22px' }}>
        {STEPS.map((label, idx) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div
              style={{
                height: '5px',
                borderRadius: '999px',
                backgroundColor: idx <= step ? 'var(--primary)' : 'var(--border-subtle)',
                marginBottom: '6px',
              }}
            />
            <span style={{ fontSize: '11px', fontWeight: idx === step ? 700 : 500, color: idx <= step ? 'var(--primary)' : 'var(--text-secondary)' }}>
              {idx + 1}. {label}
            </span>
          </div>
        ))}
      </div>

      {/* Step 0: Organisation Type */}
      {step === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { id: 'shelter', title: 'Shelter', desc: 'Receive bulk supplies and coordinate local beneficiary distribution.', icon: Building2 },
            { id: 'collection', title: 'Collection Centre', desc: 'Record donations, manage stock, and dispatch to verified shelters.', icon: Truck },
          ].map((opt) => {
            const Icon = opt.icon;
            const selected = form.orgType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => update('orgType', opt.id)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '14px',
                  textAlign: 'left',
                  borderRadius: 'var(--radius-card)',
                  border: `1.5px solid ${selected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  backgroundColor: selected ? 'var(--primary-soft)' : 'var(--bg-canvas)',
                }}
              >
                <Icon size={20} color="var(--primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--primary)' }}>{opt.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{opt.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Step 1: Organisation Details */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Organisation Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="e.g. Northside Night Shelter"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Registration / NGO Number *</label>
            <input
              type="text"
              required
              value={form.regNo}
              onChange={(e) => update('regNo', e.target.value)}
              placeholder="e.g. NGO-2026-1024"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Street Address *</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              placeholder="Street address"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>City / District *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              placeholder="e.g. Durgapur, West Bengal"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
        </div>
      )}

      {/* Step 2: Representative & Document Selection */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Authorised Representative Name *</label>
            <input
              type="text"
              required
              value={form.repName}
              onChange={(e) => update('repName', e.target.value)}
              placeholder="Full name"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Representative Mobile *</label>
            <input
              type="tel"
              required
              value={form.repPhone}
              onChange={(e) => update('repPhone', e.target.value)}
              placeholder="+91 98765 43210"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600 }}>
              Required Verification Documents (Selected locally only — not uploaded or stored)
            </label>
            {[
              { key: 'regCertFile', label: 'Registration Certificate' },
              { key: 'repIdFile', label: 'Authorised Representative ID' },
              { key: 'addressProofFile', label: 'Address Proof' },
            ].map((doc) => (
              <label
                key={doc.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-btn)',
                  border: '1px dashed var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                  fontSize: '12px',
                  cursor: 'pointer',
                  overflowWrap: 'anywhere',
                }}
              >
                <Upload size={15} color="var(--primary)" style={{ flexShrink: 0 }} />
                <span>
                  <strong>{doc.label}:</strong> {form[doc.key] || 'Select file...'}
                </span>
                <input
                  type="file"
                  onChange={(e) => update(doc.key, e.target.files?.[0]?.name || '')}
                  style={{ display: 'none' }}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <div
          style={{
            padding: '14px',
            borderRadius: 'var(--radius-btn)',
            border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-canvas)',
            fontSize: '13px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            overflowWrap: 'anywhere',
          }}
        >
          <div><strong>Type:</strong> {form.orgType === 'shelter' ? 'Shelter' : 'Collection Centre'}</div>
          <div><strong>Name:</strong> {form.name || 'Not entered'}</div>
          <div><strong>Reg. No:</strong> {form.regNo || 'Not entered'}</div>
          <div><strong>Location:</strong> {form.address || '—'} {form.city ? `(${form.city})` : ''}</div>
          <div><strong>Representative:</strong> {form.repName || '—'} {form.repPhone ? `• ${form.repPhone}` : ''}</div>
          <div><strong>Registration Certificate:</strong> {form.regCertFile || 'Not selected (local only)'}</div>
          <div><strong>Representative ID:</strong> {form.repIdFile || 'Not selected (local only)'}</div>
          <div><strong>Address Proof:</strong> {form.addressProofFile || 'Not selected (local only)'}</div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            marginTop: '14px',
            padding: '10px 12px',
            borderRadius: 'var(--radius-btn)',
            backgroundColor: 'var(--status-danger-bg)',
            color: 'var(--status-danger-text)',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '22px', gap: '10px', flexWrap: 'wrap' }}>
        {step > 0 ? (
          <Button type="button" variant="outline" onClick={() => { setError(''); setStep((s) => s - 1); }}>
            <ArrowLeft size={15} /> Back
          </Button>
        ) : (
          <Link to="/auth/sign-in" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)', alignSelf: 'center' }}>
            Back to Sign In
          </Link>
        )}

        {step < STEPS.length - 1 ? (
          <Button type="button" variant="primary" onClick={handleNext}>
            Next <ArrowRight size={15} />
          </Button>
        ) : (
          <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ opacity: 0.75, cursor: 'not-allowed' }}>
            <Lock size={15} /> Submit (Pending)
          </Button>
        )}
      </div>
    </div>
  );
}