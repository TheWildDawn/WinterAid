import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype bulk delivery items
const DISPATCHED_ITEMS = [
  { id: 'BD-ITEM-1', name: 'Heavy Blankets', dispatched: 450 },
  { id: 'BD-ITEM-2', name: 'Thermal Underwear', dispatched: 150 },
  { id: 'BD-ITEM-3', name: 'Winter Jackets', dispatched: 100 },
];

export default function ConfirmReceipt() {
  const [received, setReceived] = useState({
    'BD-ITEM-1': 430,
    'BD-ITEM-2': 150,
    'BD-ITEM-3': 100,
  });
  // Demo prefilled discrepancy values
  const [reasons, setReasons] = useState({ 'BD-ITEM-1': 'missing' });
  const [notes, setNotes] = useState({
    'BD-ITEM-1': 'Demo note: 2 bundles appeared unsealed on arrival.',
  });

  const handleReceivedChange = (id, dispatched, rawValue) => {
    if (rawValue === '') {
      setReceived((prev) => ({ ...prev, [id]: 0 }));
      return;
    }
    const parsed = Math.floor(Number(rawValue));
    const safeVal = Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(dispatched, parsed));
    setReceived((prev) => ({ ...prev, [id]: safeVal }));
  };

  const totalDispatched = DISPATCHED_ITEMS.reduce((sum, i) => sum + i.dispatched, 0);
  const totalReceived = DISPATCHED_ITEMS.reduce((sum, i) => sum + (received[i.id] ?? 0), 0);
  const totalDiscrepancy = totalDispatched - totalReceived;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <Link
          to="/shelter/dashboard"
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

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Confirm Bulk Receipt • Delivery #BD-4889</h2>
            <StatusBadge status="dispatched" />
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            From <strong>Central Relief Hub</strong> • Demo / Prototype Data (prefilled reasons and notes are demo values)
          </p>
        </div>
      </div>

      {/* Receipt Verification Table */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '18px' }}>Verify Received Quantities</h3>

        {DISPATCHED_ITEMS.map((item) => {
          const actual = received[item.id] ?? 0;
          const diff = item.dispatched - actual;
          const hasDiscrepancy = diff > 0;

          return (
            <div
              key={item.id}
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-btn)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.4fr 1fr 1fr 1fr',
                  gap: '16px',
                  alignItems: 'center',
                  padding: '14px 16px',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: '14px',
                }}
              >
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  Dispatched: <strong>{item.dispatched}</strong>
                </div>
                <div>
                  <input
                    type="number"
                    step={1}
                    min={0}
                    max={item.dispatched}
                    value={actual}
                    onChange={(e) => handleReceivedChange(item.id, item.dispatched, e.target.value)}
                    className="tabular-nums"
                    style={{
                      width: '100px',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-btn)',
                      border: `1px solid ${hasDiscrepancy ? 'var(--accent)' : 'var(--border-subtle)'}`,
                      fontWeight: 600,
                    }}
                  />
                </div>
                <div style={{ textAlign: 'right' }}>
                  {hasDiscrepancy ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning-text)' }}>
                      <AlertTriangle size={13} /> Discrepancy (-{diff})
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success-text)' }}>
                      <CheckCircle2 size={13} /> Matched
                    </span>
                  )}
                </div>
              </div>

              {hasDiscrepancy && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 2fr',
                    gap: '16px',
                    padding: '14px 16px',
                    backgroundColor: 'var(--accent-soft)',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                      Discrepancy Reason (Required) *
                    </label>
                    <select
                      required
                      value={reasons[item.id] || ''}
                      onChange={(e) => setReasons((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-btn)',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: '#fff',
                        fontSize: '13px',
                      }}
                    >
                      <option value="">Select reason...</option>
                      <option value="missing">Missing in Transit</option>
                      <option value="damaged">Damaged Goods</option>
                      <option value="incorrect">Incorrect Item</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                      Notes / Explanation (Required) *
                    </label>
                    <input
                      type="text"
                      required
                      value={notes[item.id] || ''}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      placeholder="Specify missing vs. damaged units and condition..."
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-btn)',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: '#fff',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Bar */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ fontSize: '14px' }}>
          Total Dispatched: <strong className="tabular-nums">{totalDispatched} units</strong> • Actual Received:{' '}
          <strong className="tabular-nums">{totalReceived} units</strong>
          {totalDiscrepancy > 0 && (
            <span style={{ color: 'var(--accent-text)', fontWeight: 600 }}> ({totalDiscrepancy} units reported as discrepancy)</span>
          )}
        </div>

        <Button
          type="button"
          variant="primary"
          disabled
          title="Pending backend integration"
          style={{ opacity: 0.75, cursor: 'not-allowed' }}
        >
          <Lock size={15} />{' '}
          {totalDiscrepancy > 0
            ? 'Confirm Receipt & Report Discrepancy (Pending)'
            : 'Confirm Full Receipt (Pending)'}
        </Button>
      </div>
    </div>
  );
}