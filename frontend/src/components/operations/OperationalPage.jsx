import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';
import {
  getInventory, addInventoryItem, createSupplyRequest, getSupplyRequests,
  createAllocation, getDeliveries, dispatchDelivery, confirmReceipt,
  createTask, getAvailableTasks, claimTask, getMyAssignments,
  updateAssignmentStatus, getProofUploadUrl, submitDeliveryProof,
  getAdminOrganisations, verifyOrganisation, getAdminProofs,
  getShelterProofs, reviewShelterProof, reviewDeliveryProof, getAuditLogs,
} from '../../services/api';

const titles = {
  collectionInventory: 'Collection Centre Inventory', shelterInventory: 'Shelter Inventory',
  shelterRequests: 'Supply Requests', collectionRequests: 'Shelter Requests',
  allocation: 'Allocate Supplies', dispatches: 'Dispatches', deliveries: 'Bulk Deliveries',
  receipt: 'Confirm Delivery Receipt', distribution: 'Create Last-Mile Task',
  tasks: 'Available Delivery Tasks', assignments: 'My Assignments', proof: 'Submit Delivery Proof',
  organisations: 'Organisation Verification', adminProofs: 'Delivery Proof Review', shelterProofs: 'Shelter Delivery Proof Review', audit: 'Audit Logs',
};
const style = { width: '100%', padding: '10px 12px', border: '1px solid var(--border-subtle)', borderRadius: 8, background: 'var(--bg-canvas)', color: 'var(--text-primary)', boxSizing: 'border-box' };
const buttonStyle = { padding: '10px 14px', border: 0, borderRadius: 8, background: 'var(--primary)', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const cardStyle = { padding: 18, border: '1px solid var(--border-subtle)', borderRadius: 12, background: 'var(--bg-canvas)' };

export default function OperationalPage({ mode }) {
  const { accessToken, profile } = useWinterAidAuth();
  const params = useParams();
  const orgType = mode.startsWith('collection') || mode === 'allocation' || mode === 'dispatches' ? 'COLLECTION_CENTRE' : 'SHELTER';
  const organisations = useMemo(() => (profile?.memberships || []).filter((m) => m.type === orgType && m.verificationStatus === 'VERIFIED' && m.membershipStatus === 'ACTIVE'), [profile, orgType]);
  const [organisationId, setOrganisationId] = useState('');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => { if (!organisationId && organisations.length) setOrganisationId(organisations[0].organisationId); }, [organisations, organisationId]);
  const set = (key) => (e) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const run = async (fn, successMessage) => {
    setBusy(true); setError(''); setNotice('');
    try { const result = await fn(); if (successMessage) setNotice(successMessage); return result; }
    catch (e) { setError(e.response?.data?.message || e.message || 'Request failed.'); return null; }
    finally { setBusy(false); }
  };
  const load = useCallback(async () => {
    if (!accessToken) return;
    let result;
    if (['collectionInventory','shelterInventory'].includes(mode) && organisationId) result = await getInventory(accessToken, organisationId, orgType);
    else if (mode === 'shelterRequests' && organisationId) result = await getSupplyRequests(accessToken, organisationId);
    else if (mode === 'collectionRequests' && organisationId) result = await getSupplyRequests(accessToken, null, organisationId);
    else if (mode === 'dispatches' && organisationId) result = await getDeliveries(accessToken, null, organisationId);
    else if (mode === 'deliveries' && organisationId) result = await getDeliveries(accessToken, organisationId);
    else if (mode === 'receipt' && organisationId) result = await getDeliveries(accessToken, organisationId);
    else if (mode === 'tasks') result = await getAvailableTasks(accessToken);
    else if (mode === 'assignments') result = await getMyAssignments(accessToken);
    else if (mode === 'organisations') result = await getAdminOrganisations(accessToken);
    else if (mode === 'adminProofs') result = await getAdminProofs(accessToken);
    else if (mode === 'audit') result = await getAuditLogs(accessToken);
    setItems(result?.items || result?.requests || result?.deliveries || result?.tasks || result?.assignments || result?.organisations || result?.proofs || result?.logs || []);
  }, [accessToken, mode, organisationId, orgType]);
  useEffect(() => { load().catch((e) => setError(e.response?.data?.message || e.message)); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    const result = await run(async () => {
      let response;
      if (mode === 'collectionInventory') response = await addInventoryItem(accessToken, { organisationId, itemName: form.itemName, category: form.category || 'GENERAL', unit: form.unit || 'pieces', quantity: Number(form.quantity) });
      if (mode === 'shelterRequests') response = await createSupplyRequest(accessToken, { shelterId: organisationId, itemName: form.itemName, quantity: Number(form.quantity), notes: form.notes || '' });
      if (mode === 'allocation') response = await createAllocation(accessToken, { collectionCentreId: organisationId, requestId: form.requestId, itemId: form.itemId, quantity: Number(form.quantity) });
      if (mode === 'dispatches') response = await dispatchDelivery(accessToken, { collectionCentreId: organisationId, requestId: form.requestId, allocationId: form.allocationId, quantity: Number(form.quantity) });
      if (mode === 'receipt') response = await confirmReceipt(accessToken, { deliveryId: form.deliveryId, receivedQuantity: Number(form.receivedQuantity), condition: form.condition || 'GOOD' });
      if (mode === 'distribution') response = await createTask(accessToken, { shelterId: organisationId, title: form.title, description: form.description, serviceArea: form.serviceArea, requiredQuantity: Number(form.requiredQuantity), unit: form.unit || 'kg' });
      return response;
    }, 'Saved successfully.');
    if (result) { setForm({}); await load(); }
  };

  const claim = async (taskId) => { const r = await run(() => claimTask(accessToken, { taskId }), 'Task claimed.'); if (r) await load(); };
  const assignmentStatus = async (assignment, status) => { const r = await run(() => updateAssignmentStatus(accessToken, { taskId: assignment.taskId, assignmentId: assignment.assignmentId, status }), `Assignment marked ${status.toLowerCase()}.`); if (r) await load(); };
  const verifyOrg = async (organisationId, verificationStatus) => { const r = await run(() => verifyOrganisation(accessToken, { organisationId, verificationStatus }), 'Organisation status updated.'); if (r) await load(); };
  const reviewProof = async (proofId, reviewStatus) => { const r = await run(() => reviewDeliveryProof(accessToken, { proofId, reviewStatus }), 'Proof review saved.'); if (r) await load(); };
  const reviewShelter = async (proofId, reviewStatus) => { const r = await run(() => reviewShelterProof(accessToken, { proofId, reviewStatus }), 'Shelter review saved.'); if (r) await load(); };

  const submitProof = async (e) => {
    e.preventDefault();
    if (!file) { setError('Choose a proof image first.'); return; }
    await run(async () => {
      if (!navigator.geolocation) throw new Error('This browser does not provide geolocation.');
      const position = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000 }));
      const taskId = params.taskId || form.taskId; const assignmentId = params.assignmentId || form.assignmentId;
      const signed = await getProofUploadUrl(accessToken, { taskId, assignmentId, contentType: file.type, sizeBytes: file.size });
      const upload = await fetch(signed.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type, 'x-amz-server-side-encryption': 'AES256' }, body: file });
      if (!upload.ok) throw new Error(`S3 upload failed (${upload.status}).`);
      return submitDeliveryProof(accessToken, { taskId, assignmentId, proofId: signed.proofId, objectKey: signed.key, latitude: position.coords.latitude, longitude: position.coords.longitude, note: form.note || '' });
    }, 'Delivery proof submitted for review.');
  };

  const needsOrg = ['collectionInventory','shelterInventory','shelterRequests','collectionRequests','allocation','dispatches','deliveries','receipt','distribution','shelterProofs'].includes(mode);
  const formFields = {
    collectionInventory: [['itemName','Item name','text'],['category','Category','text'],['unit','Unit','text'],['quantity','Quantity','number']],
    shelterRequests: [['itemName','Requested item','text'],['quantity','Quantity','number'],['notes','Notes','text']],
    allocation: [['requestId','Request ID','text'],['itemId','Collection inventory item ID','text'],['quantity','Quantity to allocate','number']],
    dispatches: [['requestId','Request ID','text'],['allocationId','Allocation ID','text'],['quantity','Quantity to dispatch','number']],
    receipt: [['deliveryId','Delivery ID','text'],['receivedQuantity','Quantity received','number'],['condition','Condition (GOOD / DAMAGED)','text']],
    distribution: [['title','Task title','text'],['description','Description','text'],['serviceArea','Service area','text'],['requiredQuantity','Required quantity','number'],['unit','Unit','text']],
  };

  return <div style={{ display: 'grid', gap: 18 }}>
    <div><h1 style={{ fontSize: 25, fontWeight: 800 }}>{titles[mode] || 'WinterAid Operations'}</h1><p style={{ color: 'var(--text-secondary)', marginTop: 5 }}>Live data from the WinterAid API. Actions are checked by the backend.</p></div>
    {needsOrg && <div style={cardStyle}><label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 7 }}>Verified organisation workspace</label>{organisations.length ? <select value={organisationId} onChange={(e) => setOrganisationId(e.target.value)} style={style}>{organisations.map((o) => <option key={o.organisationId} value={o.organisationId}>{o.name}</option>)}</select> : <p style={{ color: 'var(--text-secondary)' }}>No active verified {orgType === 'SHELTER' ? 'shelter' : 'collection centre'} membership is available. Submit an organisation application and wait for verification.</p>}</div>}
    {error && <div role="alert" style={{ ...cardStyle, borderColor: '#dc2626', color: '#b91c1c' }}>{error}</div>}
    {notice && <div role="status" style={{ ...cardStyle, color: 'var(--primary)' }}>{notice}</div>}
    {formFields[mode] && (!needsOrg || organisations.length > 0) && <form onSubmit={submit} style={{ ...cardStyle, display: 'grid', gap: 12 }}><h2 style={{ fontSize: 17, fontWeight: 750 }}>New record</h2>{formFields[mode].map(([key,label,type]) => <label key={key} style={{ display: 'grid', gap: 6, fontSize: 13, fontWeight: 650 }}>{label}<input required={key !== 'description' && key !== 'notes' && key !== 'category' && key !== 'unit'} type={type} min={type === 'number' ? '0.1' : undefined} value={form[key] || ''} onChange={set(key)} style={style}/></label>)}<button disabled={busy} style={buttonStyle}>{busy ? 'Saving…' : 'Save'}</button></form>}
    {mode === 'proof' && <form onSubmit={submitProof} style={{ ...cardStyle, display: 'grid', gap: 12 }}><label style={{ display: 'grid', gap: 6, fontSize: 13 }}>Task ID<input required value={params.taskId || form.taskId || ''} disabled={Boolean(params.taskId)} onChange={set('taskId')} style={style}/></label><label style={{ display: 'grid', gap: 6, fontSize: 13 }}>Assignment ID<input required value={params.assignmentId || form.assignmentId || ''} disabled={Boolean(params.assignmentId)} onChange={set('assignmentId')} style={style}/></label><label style={{ display: 'grid', gap: 6, fontSize: 13 }}>Delivery photo (JPEG/PNG/WebP, max 8 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} required/></label><label style={{ display: 'grid', gap: 6, fontSize: 13 }}>Note<input value={form.note || ''} onChange={set('note')} style={style}/></label><p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Location permission is required. Avoid photos showing beneficiary faces or private information.</p><button disabled={busy} style={buttonStyle}>{busy ? 'Uploading…' : 'Upload proof and submit'}</button></form>}
    {mode === 'tasks' && <div style={{ display: 'grid', gap: 10 }}>{items.map((x) => <article key={x.taskId} style={cardStyle}><strong>{x.title}</strong><p style={{ color: 'var(--text-secondary)', margin: '6px 0' }}>{x.description}</p><p>{x.serviceArea} · {x.requiredQuantity} {x.unit}</p><button onClick={() => claim(x.taskId)} disabled={busy} style={{ ...buttonStyle, marginTop: 10 }}>Claim task</button></article>)}</div>}
    {mode === 'assignments' && <div style={{ display: 'grid', gap: 10 }}>{items.map((x) => <article key={`${x.taskId}-${x.assignmentId}`} style={cardStyle}><strong>{x.taskId}</strong><p>Status: {x.status} · Quantity: {x.quantity}</p>{x.status === 'CLAIMED' && <button onClick={() => assignmentStatus(x,'PICKED_UP')} style={buttonStyle}>Confirm pickup</button>}{x.status === 'PICKED_UP' && <a href={`/volunteer/proof/${x.assignmentId}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>Submit delivery proof</a>}</article>)}</div>}
    {mode === 'organisations' && <div style={{ display: 'grid', gap: 10 }}>{items.map((x) => <article key={x.organisationId} style={cardStyle}><strong>{x.name}</strong><p>{x.type} · {x.email} · {x.verificationStatus}</p><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>{['UNDER_REVIEW','VERIFIED','REJECTED'].map((s) => <button key={s} onClick={() => verifyOrg(x.organisationId,s)} style={buttonStyle}>{s.replace('_',' ')}</button>)}</div></article>)}</div>}
    {['adminProofs','shelterProofs'].includes(mode) && <div style={{ display: 'grid', gap: 10 }}>{items.map((x) => <article key={x.proofId} style={cardStyle}><strong>Proof {x.proofId}</strong><p>Task {x.taskId} · Assignment {x.assignmentId} · Volunteer {x.volunteerId}</p><p>GPS: {x.latitude}, {x.longitude}</p>{x.viewUrl && <img src={x.viewUrl} alt="Volunteer delivery proof" style={{ width: '100%', maxWidth: 420, maxHeight: 280, objectFit: 'contain', borderRadius: 8, marginTop: 8 }} />}<div style={{ display: 'flex', gap: 8, marginTop: 10 }}><button onClick={() => mode === 'shelterProofs' ? reviewShelter(x.proofId,'APPROVED') : reviewProof(x.proofId,'APPROVED')} style={buttonStyle}>Approve</button><button onClick={() => mode === 'shelterProofs' ? reviewShelter(x.proofId,'REJECTED') : reviewProof(x.proofId,'REJECTED')} style={{ ...buttonStyle, background: '#b91c1c' }}>Reject</button></div></article>)}</div>}
    {['collectionInventory','shelterInventory','shelterRequests','collectionRequests','dispatches','deliveries','receipt','audit'].includes(mode) && <section style={{ ...cardStyle, overflowX: 'auto' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h2 style={{ fontSize: 17, fontWeight: 750 }}>Records</h2><button onClick={() => load().catch((e) => setError(e.message))} style={{ ...buttonStyle, padding: '7px 11px' }}>Refresh</button></div>{items.length === 0 ? <p style={{ color: 'var(--text-secondary)' }}>No records found.</p> : <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr>{Object.keys(items[0]).slice(0,8).map((k) => <th key={k} style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border-subtle)' }}>{k}</th>)}</tr></thead><tbody>{items.map((row,i) => <tr key={row.requestId || row.deliveryId || row.itemId || row.logId || i}>{Object.keys(items[0]).slice(0,8).map((k) => <td key={k} style={{ padding: 8, borderBottom: '1px solid var(--border-subtle)', maxWidth: 220, overflowWrap: 'anywhere' }}>{typeof row[k] === 'object' ? JSON.stringify(row[k]) : String(row[k] ?? '')}</td>)}</tr>)}</tbody></table>}</section>}
    {['volunteerManagement','donations','adminUsers','discrepancies'].includes(mode) && <section style={cardStyle}><p>This management view is not backed by a dedicated API endpoint in this MVP. No demo records are shown as real data.</p></section>}
  </div>;
}
