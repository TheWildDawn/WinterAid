import { Link } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype incoming shelter requests
const REQUESTS = [
  { id: 'SR-2084', shelter: 'Northside Night Shelter', items: 'Blankets (1,200), Thermals (800)', qty: '2,000 units', status: 'approved' },
  { id: 'SR-2083', shelter: 'St. Jude Winter Refuge', items: 'Jackets (650), Blankets (500)', qty: '1,150 units', status: 'pending' },
  { id: 'SR-2081', shelter: 'River Valley Shelter', items: 'Blankets (450), Food Kits (400)', qty: '850 units', status: 'under_review' },
  { id: 'SR-2079', shelter: 'Harbor Shelter Annex', items: 'Thermals (350), Jackets (200)', qty: '550 units', status: 'allocated' },
];

export default function ShelterRequests() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Incoming Shelter Requests (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Only explicitly approved requests can proceed to supply allocation. Requests awaiting validation remain ineligible.
        </p>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>Request ID</th>
              <th style={{ padding: '10px 8px' }}>Shelter</th>
              <th style={{ padding: '10px 8px' }}>Requested Items</th>
              <th style={{ padding: '10px 8px' }}>Total Qty</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
              <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {REQUESTS.map((row) => {
              const canAllocate = row.status === 'approved';
              return (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                  <td style={{ padding: '14px 8px', fontWeight: 500 }}>{row.shelter}</td>
                  <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.items}</td>
                  <td className="tabular-nums" style={{ padding: '14px 8px' }}>{row.qty}</td>
                  <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
                  <td style={{ padding: '14px 8px', textAlign: 'right' }}>
                    {canAllocate ? (
                      <Link
                        to={`/collection/allocation/${row.id}`}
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
                        Allocate Supplies
                      </Link>
                    ) : row.status === 'allocated' ? (
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Already Allocated</span>
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Awaiting Validation</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}