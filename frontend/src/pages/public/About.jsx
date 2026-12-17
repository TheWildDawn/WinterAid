import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Users } from 'lucide-react';

export default function About() {
  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '48px 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div style={{ maxWidth: '720px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 800, color: 'var(--primary)', marginBottom: '12px' }}>
          About WinterAid
        </h1>
        <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          WinterAid is a coordination platform built to connect donation collection centres, verified shelters, and last-mile volunteers—ensuring warm clothing, blankets, and emergency winter supplies reach people who need them with clear accountability.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
        {[
          {
            icon: ShieldCheck,
            title: 'Verified Organisations',
            text: 'Collection centres and shelters go through a structured document verification workflow before coordinating bulk transfers.',
          },
          {
            icon: Truck,
            title: 'End-to-End Traceability',
            text: 'Every batch is tracked from intake and allocation through dispatch, shelter receipt confirmation, and any reported discrepancies.',
          },
          {
            icon: Users,
            title: 'Capacity-Aware Volunteering',
            text: 'Volunteers see tasks aligned with their transport mode and remaining carrying capacity so deliveries stay safe and manageable.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '24px' }}>
              <Icon size={24} color="var(--primary)" />
              <h3 style={{ fontSize: '18px' }}>{item.title}</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.text}</p>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', padding: '24px' }}>
        <div>
          <h3 style={{ fontSize: '18px' }}>Ready to explore the platform?</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Explore the WinterAid platform prototype.
          </p>
        </div>
        <Link
          to="/auth/workspaces"
          style={{
            display: 'inline-flex',
            padding: '10px 18px',
            borderRadius: 'var(--radius-btn)',
            backgroundColor: 'var(--primary)',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          Open Workspaces
        </Link>
      </div>
    </div>
  );
}