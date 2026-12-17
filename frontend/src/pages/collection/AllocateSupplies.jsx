import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype shelter request items
const INITIAL_ITEMS = [
  { id: 'INV-042', name: 'Heavy Wool Blankets', requested: 1200, available: 8400 },
  { id: 'INV-058', name: 'Winter Parkas & Jackets', requested: 450, available: 380 },
  { id: 'INV-081', name: 'Thermal Underwear Sets', requested: 350, available: 1150 },
  { id: 'INV-112', name: 'Thermal Gloves & Beanies', requested: 200, available: 2600 },
];

export default function AllocateSupplies() {
  const [allocations, setAllocations] = useState(
    INITIAL_ITEMS.reduce((acc, item) => {
      acc[item.id] = Math.min(item.requested, item.available);
      return acc;
    }, {})
  );

  const handleQtyChange = (item, rawValue) => {
    if (rawValue === '') {
      setAllocations((prev) => ({ ...prev, [item.id]: 0 }));
      return;
    }
    const parsed = Math.floor(Number(rawValue));
    const safeVal = Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(item.available, parsed));
    setAllocations((prev) => ({ ...prev, [item.id]: safeVal }));
  };

  const totalRequested = INITIAL_ITEMS.reduce((sum, i) => sum + i.requested, 0);
  const totalReserved = INITIAL_ITEMS.reduce((sum, i) => sum + (allocations[i.id] || 0), 0);
  const shortfall = totalRequested - totalReserved;
  const hasPartial = shortfall > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <Link
          to="/collection/dashboard"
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

        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Allocate Supplies • Request #SR-2084</h2>
              <StatusBadge status="pending" />
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Requested by <strong>Northside Night Shelter</strong> • Editing quantities updates only this local demo preview and does not reserve actual inventory.
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Total Requested</div>
            <div className="tabular-nums" style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary)' }}>
              {totalRequested.toLocaleString()} units
            </div>
          </div>
        </div>
      </div>

      {/* Allocation Table */}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '12px 10px' }}>Item</th>
              <th style={{ padding: '12px 10px' }}>Shelter Requested</th>
              <th style={{ padding: '12px 10px' }}>Available in Stock</th>
              <th style={{ padding: '12px 10px' }}>Allocate Qty</th>
              <th style={{ padding: '12px 10px' }}>Remaining Stock</th>
              <th style={{ padding: '12px 10px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {INITIAL_ITEMS.map((item) => {
              const qty = allocations[item.id] ?? 0;
              const remaining = item.available - qty;
              const isPartial = qty < item.requested;

              return (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '16px 10px' }}>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>#{item.id}</div>
                  </td>
                  <td className="tabular-nums" style={{ padding: '16px 10px' }}>{item.requested.toLocaleString()} units</td>
                  <td className="tabular-nums" style={{ padding: '16px 10px', color: item.available < item.requested ? 'var(--accent-text)' : 'inherit', fontWeight: item.available < item.requested ? 600 : 400 }}>
                    {item.available.toLocaleString()} units
                  </td>
                  <td style={{ padding: '16px 10px' }}>
                    <input
                      type="number"
                      step={1}
                      min={0}
                      max={item.available}
                      value={qty}
                      onChange={(e) => handleQtyChange(item, e.target.value)}
                      className="tabular-nums"
                      style={{
                        width: '110px',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-btn)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    />
                  </td>
                  <td className="tabular-nums" style={{ padding: '16px 10px' }}>{remaining.toLocaleString()} units</td>
                  <td style={{ padding: '16px 10px' }}>
                    {isPartial ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning-text)' }}>
                        <AlertTriangle size={13} /> Partial (-{item.requested - qty})
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success-text)' }}>
                        <CheckCircle2 size={13} /> Fully Allocated
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Summary Footer Bar */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          backgroundColor: hasPartial ? 'var(--accent-soft)' : 'var(--bg-surface)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '14px' }}>
          <span>Total Requested: <strong className="tabular-nums">{totalRequested.toLocaleString()} units</strong></span>
          <span>Total Allocated (Preview): <strong className="tabular-nums">{totalReserved.toLocaleString()} units</strong></span>
          {hasPartial && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent-text)', fontWeight: 600, fontSize: '13px' }}>
              <AlertTriangle size={15} /> Total unallocated requested units: {shortfall.toLocaleString()}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link
            to="/collection/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '10px 18px',
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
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
            <Lock size={15} /> Confirm Allocation (Backend Pending)
          </Button>
        </div>
      </div>
    </div>
  );
}