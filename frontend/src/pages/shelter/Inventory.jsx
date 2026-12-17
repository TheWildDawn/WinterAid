import { Package } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype shelter inventory
const INVENTORY = [
  { id: 'SH-INV-01', item: 'Heavy Wool Blankets', category: 'Bedding', onHand: 840, reserved: 120, status: 'available', note: '' },
  { id: 'SH-INV-02', item: 'Winter Jackets', category: 'Outerwear', onHand: 320, reserved: 45, status: 'available', note: '' },
  { id: 'SH-INV-03', item: 'Thermal Underwear Sets', category: 'Thermal', onHand: 95, reserved: 30, status: 'pending', note: 'Stock verification pending' },
  { id: 'SH-INV-04', item: 'Sleeping Bags', category: 'Bedding', onHand: 165, reserved: 15, status: 'available', note: '' },
];

export default function ShelterInventory() {
  const totalOnHand = INVENTORY.reduce((sum, i) => sum + i.onHand, 0);
  const totalReserved = INVENTORY.reduce((sum, i) => sum + i.reserved, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Shelter Inventory (Demo Data)</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Total physically received on hand: <strong>{totalOnHand.toLocaleString()} units</strong> • Reserved (cannot be used for new distributions): <strong>{totalReserved.toLocaleString()} units</strong>
          </p>
        </div>
        <Package size={24} color="var(--primary)" />
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '10px 8px' }}>ID</th>
              <th style={{ padding: '10px 8px' }}>Item</th>
              <th style={{ padding: '10px 8px' }}>Category</th>
              <th style={{ padding: '10px 8px' }}>On Hand (Received)</th>
              <th style={{ padding: '10px 8px' }}>Reserved</th>
              <th style={{ padding: '10px 8px' }}>Available</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {INVENTORY.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                <td style={{ padding: '14px 8px', fontWeight: 500 }}>{row.item}</td>
                <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.category}</td>
                <td className="tabular-nums" style={{ padding: '14px 8px' }}>{row.onHand}</td>
                <td className="tabular-nums" style={{ padding: '14px 8px' }}>{row.reserved}</td>
                <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>{row.onHand - row.reserved}</td>
                <td style={{ padding: '14px 8px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                    <StatusBadge status={row.status} />
                    {row.note && (
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{row.note}</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}