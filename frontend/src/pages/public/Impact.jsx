import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// Demo/prototype impact metrics
const MONTHLY_DELIVERIES = [
  { month: 'Sep', units: 2400 },
  { month: 'Oct', units: 4100 },
  { month: 'Nov', units: 6850 },
  { month: 'Dec', units: 9200 },
];

export default function Impact() {
  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '48px 24px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '36px', fontWeight: 800, color: 'var(--primary)', marginBottom: '10px' }}>
          Our Impact (Demo Data)
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
          Representative prototype figures illustrating supply reach across winter relief hubs.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        {[
          { label: 'Items Distributed', value: '22,550' },
          { label: 'Partner Shelters', value: '18' },
          { label: 'Collection Centres', value: '6' },
          { label: 'Active Volunteers', value: '142' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{stat.label}</div>
            <div className="tabular-nums" style={{ fontSize: '30px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-display)', marginTop: '6px' }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Monthly Units Delivered (Demo Data)</h3>
        <div style={{ width: '100%', height: '260px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY_DELIVERIES}>
              <XAxis dataKey="month" tick={{ fontSize: 13, fill: '#5b676d' }} />
              <YAxis tick={{ fontSize: 12, fill: '#5b676d' }} />
              <Tooltip />
              <Bar dataKey="units" name="Units Delivered" fill="#173b35" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}