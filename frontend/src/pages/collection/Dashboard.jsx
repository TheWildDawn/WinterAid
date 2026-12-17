import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ClipboardList, FileText, Package, Truck } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

// Demo/prototype stock breakdown
const STOCK_DATA = [
  { item: 'Heavy Blankets', available: 8400, reserved: 2200 },
  { item: 'Winter Jackets', available: 6100, reserved: 1800 },
  { item: 'Thermals', available: 5300, reserved: 1450 },
  { item: 'Food Kits', available: 5050, reserved: 1200 },
];

// Demo/prototype incoming shelter requests
const REQUESTS = [
  { id: 'SR-2084', shelter: 'Northside Night Shelter', items: 'Blankets (1,200), Thermals (800)', qty: '2,000 units', status: 'pending' },
  { id: 'SR-2083', shelter: 'St. Jude Winter Refuge', items: 'Jackets (650), Blankets (500)', qty: '1,150 units', status: 'pending' },
  { id: 'SR-2081', shelter: 'River Valley Shelter', items: 'Blankets (450), Food Kits (400)', qty: '850 units', status: 'under_review' },
  { id: 'SR-2079', shelter: 'Harbor Shelter Annex', items: 'Thermals (350), Jackets (200)', qty: '550 units', status: 'allocated' },
];

const primaryLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '6px 12px',
  borderRadius: 'var(--radius-btn)',
  backgroundColor: 'var(--primary)',
  color: '#fff',
  fontSize: '12px',
  fontWeight: 600,
};

export default function CollectionDashboard() {
  const totalAvailable = STOCK_DATA.reduce((sum, row) => sum + row.available, 0);
  const totalReserved = STOCK_DATA.reduce((sum, row) => sum + row.reserved, 0);
  const totalInventory = totalAvailable + totalReserved;
  const reservedPct = totalInventory > 0 ? Math.round((totalReserved / totalInventory) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {[
          {
            label: 'Total Inventory Units',
            value: totalInventory.toLocaleString(),
            note: `${totalAvailable.toLocaleString()} Available • ${totalReserved.toLocaleString()} Reserved`,
            icon: Package,
          },
          {
            label: 'Reserved Stock',
            value: totalReserved.toLocaleString(),
            note: `${reservedPct}% allocated to shelters`,
            icon: ClipboardList,
          },
          { label: 'Pending Shelter Requests', value: '14', note: '8 Urgent priority', icon: FileText },
          { label: 'Active Dispatches', value: '6', note: '3 Dispatched today', icon: Truck },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Icon size={20} color="var(--primary)" />
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{kpi.label}</div>
              <div className="tabular-nums" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                {kpi.value}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{kpi.note}</div>
            </div>
          );
        })}
      </div>

      {/* Stock Breakdown Chart */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px' }}>Stock Breakdown — Available vs. Reserved (Demo Data)</h3>
        </div>
        <div style={{ width: '100%', height: '240px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={STOCK_DATA} layout="vertical" margin={{ top: 0, right: 24, left: 20, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 12, fill: '#5b676d' }} />
              <YAxis type="category" dataKey="item" width={120} tick={{ fontSize: 13, fill: '#263238' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '13px' }} />
              <Bar dataKey="available" name="Available" stackId="a" fill="#173b35" radius={[4, 0, 0, 4]} />
              <Bar dataKey="reserved" name="Reserved" stackId="a" fill="#e8a34a" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Incoming Shelter Requests Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px' }}>Incoming Shelter Requests (Demo Data)</h3>
          <Link to="/collection/requests" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
            View all
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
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
                const canAllocate = row.status === 'pending' || row.status === 'under_review';
                return (
                  <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td className="tabular-nums" style={{ padding: '14px 8px', fontWeight: 600 }}>#{row.id}</td>
                    <td style={{ padding: '14px 8px', fontWeight: 500 }}>{row.shelter}</td>
                    <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{row.items}</td>
                    <td className="tabular-nums" style={{ padding: '14px 8px' }}>{row.qty}</td>
                    <td style={{ padding: '14px 8px' }}><StatusBadge status={row.status} /></td>
                    <td style={{ padding: '14px 8px', textAlign: 'right' }}>
                      {canAllocate ? (
                        <Link to="/collection/allocation" style={primaryLinkStyle}>
                          Allocate Supplies
                        </Link>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Already Allocated</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}