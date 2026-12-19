import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { registerOrganisation } from '../../services/api';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';

export default function RegisterOrganisation() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { accessToken } = useWinterAidAuth();
  const requestedType = params.get('type') === 'collection_centre' ? 'COLLECTION_CENTRE' : 'SHELTER';
  const [form, setForm] = useState({ type: requestedType, name: '', email: '', registrationNumber: '', address: '', city: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const update = (e) => setForm((old) => ({ ...old, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const result = await registerOrganisation(accessToken, form);
      setSubmitted(result.organisation);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to submit organisation.');
    } finally { setLoading(false); }
  };

  if (submitted) return <section className="card" style={{ padding: 24 }}>
    <h2 style={{ fontSize: 24, fontWeight: 800 }}>Application submitted</h2>
    <p style={{ marginTop: 12 }}>Your {submitted.type === 'SHELTER' ? 'shelter' : 'collection centre'} application for <strong>{submitted.name}</strong> has been saved.</p>
    <p style={{ marginTop: 8, color: 'var(--text-secondary)' }}>Status: <strong>{submitted.verificationStatus}</strong>. Email OTP and automated verification are not enabled in this MVP. An admin must review and verify the organisation before operational access is granted.</p>
    <Link to="/auth/workspaces" style={{ display: 'inline-block', marginTop: 18, color: 'var(--primary)', fontWeight: 700 }}>Back to workspaces</Link>
  </section>;

  const inputStyle = { width: '100%', padding: '11px 12px', border: '1px solid var(--border-subtle)', borderRadius: 8, background: 'var(--bg-canvas)', color: 'var(--text-primary)', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 650, marginBottom: 6 };
  return <div>
    <h2 style={{ fontSize: 25, fontWeight: 800, marginBottom: 6 }}>Register an Organisation</h2>
    <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>Use your personal WinterAid account to apply for an organisation workspace. No separate login is created.</p>
    <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
      <div><label style={labelStyle} htmlFor="type">Organisation type</label><select id="type" name="type" value={form.type} onChange={update} style={inputStyle}><option value="SHELTER">Shelter</option><option value="COLLECTION_CENTRE">Collection Centre</option></select></div>
      <div><label style={labelStyle} htmlFor="name">Organisation name</label><input id="name" name="name" value={form.name} onChange={update} required minLength={2} maxLength={120} style={inputStyle}/></div>
      <div><label style={labelStyle} htmlFor="email">Organisation email</label><input id="email" name="email" type="email" value={form.email} onChange={update} required style={inputStyle}/></div>
      <div><label style={labelStyle} htmlFor="registrationNumber">Registration / NGO number (optional)</label><input id="registrationNumber" name="registrationNumber" value={form.registrationNumber} onChange={update} maxLength={80} style={inputStyle}/></div>
      <div><label style={labelStyle} htmlFor="address">Address</label><input id="address" name="address" value={form.address} onChange={update} required minLength={5} maxLength={300} style={inputStyle}/></div>
      <div><label style={labelStyle} htmlFor="city">City / District</label><input id="city" name="city" value={form.city} onChange={update} required minLength={2} maxLength={100} style={inputStyle}/></div>
      {error && <p role="alert" style={{ color: 'var(--status-danger-text)', fontSize: 13 }}>{error}</p>}
      <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: 12, borderRadius: 8, fontWeight: 700, opacity: loading ? .7 : 1 }}>{loading ? 'Submitting…' : 'Submit organisation application'}</button>
    </form>
  </div>;
}
