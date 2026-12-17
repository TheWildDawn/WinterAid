import { Link } from 'react-router-dom';
import { Building2, ChevronRight, HeartHandshake, ShieldCheck, Truck } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

const WORKSPACES = [
  {
    name: 'Personal Volunteer Profile',
    role: 'Volunteer • Max 25 kg capacity',
    status: 'available',
    to: '/volunteer/dashboard',
    icon: HeartHandshake,
  },
  {
    name: 'Northside Night Shelter',
    role: 'Shelter Representative',
    status: 'verified',
    to: '/shelter/dashboard',
    icon: Building2,
  },
  {
    name: 'East Hub Collection Centre',
    role: 'Collection Centre Manager',
    status: 'under_review',
    to: '/collection/dashboard',
    icon: Truck,
  },
  {
    name: 'WinterAid Platform Admin',
    role: 'Super Admin',
    status: 'verified',
    to: '/admin/dashboard',
    icon: ShieldCheck,
  },
];

export default function WorkspaceSelection() {
  return (
    <div>
      <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>Choose Workspace</h2>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '22px' }}>
        Select a profile or organisation to continue.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {WORKSPACES.map((ws) => {
          const Icon = ws.icon;
          return (
            <Link
              key={ws.name}
              to={ws.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-canvas)',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{ws.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{ws.role}</div>
              </div>

              <StatusBadge status={ws.status} />
              <ChevronRight size={16} color="var(--text-secondary)" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}