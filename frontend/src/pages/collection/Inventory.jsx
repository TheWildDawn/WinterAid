import { Package } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype collection centre inventory
const INVENTORY = [
  { id: 'CC-INV-01', item: 'Heavy Blankets', available: 8400, reserved: 2200, status: 'available' },
  { id: 'CC-INV-02', item: 'Winter Jackets', available: 6100, reserved: 1800, status: 'available' },
  { id: 'CC-INV-03', item: 'Thermals', available: 5300, reserved: 1450, status: 'available' },
  { id: 'CC-INV-04', item: 'Food Kits', available: 5050, reserved: 1200, status: 'available' },
];

export default function CollectionInventory() {
  const totalAvailable = INVENTORY.reduce((sum, i) => sum + i.available, 0);
  const totalReserved = INVENTORY.reduce((sum, i) => sum + i.reserved, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Inventory Management (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Available: <strong>{totalAvailable.toLocaleString()} units</strong> • Reserved for shelter requests (cannot be re-allocated): <strong>{totalReserved.toLocaleString()} units</strong>
          </p>
        </div>
        <Package size={24} color="var(--primary)" />
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>SKU</th>
              <th style={{ padding: '10px 8px' }}>Item</th>
              <th style={{ padding: '10px 8px' }}>Available</th>
              <th style={{ padding: '10px 8px' }}>Reserved</th>
              <th style={{ padding: '10px 8px' }}>Total</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {INVENTORY.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                <td style={{ padding: '14px 8px', fontWeight: 500 }}>{row.item}</td>
                <td className="tabular-nums" style={{ padding: '14px 8px' }}>{row.available.toLocaleString()}</td>
                <td className="tabular-nums" style={{ padding: '14px 8px' }}>{row.reserved.toLocaleString()}</td>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>{(row.available + row.reserved).toLocaleString()}</td>
                <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}