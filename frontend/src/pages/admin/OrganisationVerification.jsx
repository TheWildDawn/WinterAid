import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileText, Lock, XCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype organisation verification records
const ORGS = [
  {
    orgId: 'org-northside',
    name: 'Northside Night Shelter',
    type: 'Shelter',
    regNo: 'NGO-2024-8842-NS',
    address: '412 Elmwood Avenue, North District',
    representative: 'Sarah Jenkins (Shelter Director)',
    submitted: 'Today, 09:15',
    status: 'under_review',
    docs: ['Registration Certificate', 'Authorised Rep ID', 'Address Proof'],
  },
  {
    orgId: 'org-east-valley',
    name: 'East Valley Collection Hub',
    type: 'Collection Centre',
    regNo: 'NGO-2023-4410-EV',
    address: '88 Industrial Park Rd, East Sector',
    representative: 'Thomas Vance (Operations Lead)',
    submitted: 'Yesterday, 16:40',
    status: 'pending',
    docs: ['Registration Certificate', 'Authorised Rep ID', 'Address Proof', 'Warehouse Lease'],
  },
  {
    orgId: 'org-st-jude',
    name: 'St. Jude Winter Refuge',
    type: 'Shelter',
    regNo: 'NGO-2022-1904-SJ',
    address: '19 St. Jude Lane, Central District',
    representative: 'Elena Rostova (Coordinator)',
    submitted: 'Dec 15, 11:20',
    status: 'under_review',
    docs: ['Registration Certificate', 'Authorised Rep ID', 'Address Proof'],
  },
  {
    orgId: 'org-riverview',
    name: 'Riverview Community Shelter',
    type: 'Shelter',
    regNo: 'NGO-2025-0731-RV',
    address: '5 Riverfront Road, West District',
    representative: 'Marcus Brody (Trustee)',
    submitted: 'Dec 14, 14:05',
    status: 'pending',
    docs: ['Registration Certificate', 'Authorised Rep ID'],
  },
];

export default function OrganisationVerification() {
  const { orgId } = useParams();
  const [activeDoc, setActiveDoc] = useState(0);
  const [notes, setNotes] = useState('');
  const [checks, setChecks] = useState({
    nameMatch: false,
    regValid: false,
    addressMatch: false,
    repIdMatch: false,
  });

  // Queue list view (/admin/verification)
  if (!orgId) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="card">
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Organisation Verification Queue (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Select an organisation below to inspect submitted documents and complete the verification checklist.
          </p>
        </div>

        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                <th style={{ padding: '10px 8px' }}>Organisation</th>
                <th style={{ padding: '10px 8px' }}>Type</th>
                <th style={{ padding: '10px 8px' }}>Submitted</th>
                <th style={{ padding: '10px 8px' }}>Docs</th>
                <th style={{ padding: '10px 8px' }}>Status</th>
                <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {ORGS.map((org) => (
                <tr key={org.orgId} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '14px 8px', fontWeight: 600 }}>{org.name}</td>
                  <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{org.type}</td>
                  <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{org.submitted}</td>
                  <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{org.docs.length} Documents</td>
                  <td style={{ padding: '14px 8px' }}><StatusBadge status={org.status} /></td>
                  <td style={{ padding: '14px 8px', textAlign: 'right' }}>
                    <Link
                      to={`/admin/verification/${org.orgId}`}
                      style={{
                        display: 'inline-flex',
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-btn)',
                        backgroundColor: 'var(--primary)',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      Review Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Detail review view (/admin/verification/:orgId)
  const org = ORGS.find((o) => o.orgId === orgId);

  if (!org) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '520px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 800 }}>Organisation Not Found</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          No demo organisation record matches ID <strong>{orgId}</strong>.
        </p>
        <Link
          to="/admin/verification"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--primary)',
          }}
        >
          <ArrowLeft size={15} /> Back to Verification Queue
        </Link>
      </div>
    );
  }

  const currentDocName = org.docs[activeDoc] || org.docs[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <Link
          to="/admin/verification"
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
          <ArrowLeft size={15} /> Back to Verification Queue
        </Link>

        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800 }}>{org.name} • Registration Review</h2>
              <StatusBadge status={org.status} />
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {org.type} • Submitted {org.submitted} • Demo / Prototype Data (Super Admin view — backend authorization pending)
            </p>
          </div>
        </div>
      </div>

      {/* Split Layout: Document Viewer + Verification Checklist (stacks on smaller screens) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        {/* Left: Tabbed Document Viewer */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '16px' }}>Submitted Documentation (Simulated Preview)</h3>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            {org.docs.map((doc, idx) => (
              <button
                key={doc}
                type="button"
                onClick={() => setActiveDoc(idx)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-btn)',
                  border: `1px solid ${activeDoc === idx ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  backgroundColor: activeDoc === idx ? 'var(--primary-soft)' : 'transparent',
                  color: activeDoc === idx ? 'var(--primary)' : 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {doc}
              </button>
            ))}
          </div>

          <div
            style={{
              minHeight: '320px',
              borderRadius: 'var(--radius-btn)',
              border: '1px dashed var(--border-subtle)',
              backgroundColor: 'var(--bg-canvas)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              padding: '32px',
              textAlign: 'center',
            }}
          >
            <FileText size={40} color="var(--primary)" />
            <div style={{ fontWeight: 700, fontSize: '15px' }}>{currentDocName}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '340px' }}>
              Simulated document preview for <strong>{org.name}</strong> ({org.regNo}). Real file viewing is pending backend storage integration.
            </div>
          </div>
        </div>

        {/* Right: Checklist & Decision Actions */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '16px' }}>Organisation Verification Checklist</h3>

          <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
            <div><strong>Reg. No:</strong> {org.regNo}</div>
            <div><strong>Address:</strong> {org.address}</div>
            <div><strong>Representative:</strong> {org.representative}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
            {[
              { key: 'nameMatch', label: 'Legal name matches submitted certificate' },
              { key: 'regValid', label: 'Registration number format verified' },
              { key: 'addressMatch', label: 'Physical address matches proof document' },
              { key: 'repIdMatch', label: 'Authorised representative ID matches record' },
            ].map((item) => (
              <label key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={checks[item.key]}
                  onChange={(e) => setChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
              Admin Review Notes (Required for Reject / Resubmission)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Document verification findings or reason for decision..."
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border-subtle)',
                fontFamily: 'inherit',
                fontSize: '13px',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Button type="button" variant="primary" disabled title="Pending backend integration" style={{ width: '100%', justifyContent: 'center', opacity: 0.75, cursor: 'not-allowed' }}>
              <CheckCircle2 size={15} /> Approve Organisation (Pending)
            </Button>
            <Button type="button" variant="outline" disabled title="Pending backend integration" style={{ width: '100%', justifyContent: 'center', opacity: 0.75, cursor: 'not-allowed' }}>
              <Lock size={14} /> Request Resubmission (Pending)
            </Button>
            <Button type="button" variant="danger" disabled title="Pending backend integration" style={{ width: '100%', justifyContent: 'center', opacity: 0.75, cursor: 'not-allowed' }}>
              <XCircle size={15} /> Reject Application (Pending)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}