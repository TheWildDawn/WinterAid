import { Link } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype incoming bulk deliveries
const DELIVERIES = [
  { id: 'BD-4892', from: 'East Hub Collection Centre', items: '450x Blankets, 150x Thermals', eta: 'Today, 15:30', status: 'pending' },
  { id: 'BD-4889', from: 'Central Relief Hub', items: '200x Jackets, 100x Sleeping Bags', eta: 'Dec 18, 18:00', status: 'dispatched' },
  { id: 'BD-4876', from: 'West Valley Depot', items: '120x Gloves, 80x Wool Hats', eta: 'Completed Dec 15', status: 'received' },
];

export default function IncomingDeliveries() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card">
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Incoming Bulk Deliveries (Demo Data)</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Only dispatched bulk shipments can proceed to receipt confirmation.
        </p>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>ID</th>
              <th style={{ padding: '10px 8px' }}>Collection Centre</th>
              <th style={{ padding: '10px 8px' }}>Items</th>
              <th style={{ padding: '10px 8px' }}>ETA / Completed</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
              <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {DELIVERIES.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                <td style={{ padding: '14px 8px' }}>{row.from}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.items}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.eta}</td>
                <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
                <td style={{ padding: '14px 8px', textAlign: 'right' }}>
                  {row.status === 'dispatched' ? (
                    <Link
                      to={`/shelter/confirm-receipt/${row.id}`}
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
                      Confirm Receipt
                    </Link>
                  ) : row.status === 'pending' ? (
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Awaiting dispatch</span>
                  ) : (
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Received</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}