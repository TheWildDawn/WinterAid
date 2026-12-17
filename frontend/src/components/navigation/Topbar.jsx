
import { Bell, Search } from 'lucide-react';

export default function Topbar({ role }) {
  const workspaceNames = {
    volunteer: 'Volunteer Workspace',
    shelter: 'Shelter Workspace',
    collection: 'Collection Centre Workspace',
    admin: 'Super Admin Workspace',
  };

  const workspaceName =
    workspaceNames[role] || 'WinterAid Workspace';

  return (
    <header
      className="dashboard-topbar"
      style={{
        height: 'var(--topbar-height)',
        minHeight: 'var(--topbar-height)',
        boxSizing: 'border-box',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <div
        style={{
          fontWeight: 600,
          fontSize: '15px',
        }}
      >
        {workspaceName}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <button
          type="button"
          aria-label="Search"
          title="Search"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px',
            borderRadius: '50%',
            cursor: 'pointer',
          }}
        >
          <Search size={18} />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          title="Notifications"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px',
            borderRadius: '50%',
            cursor: 'pointer',
          }}
        >
          <Bell size={18} />
        </button>

        <div
          aria-label="WinterAid user profile"
          title="User profile"
          style={{
            width: '32px',
            height: '32px',
            flexShrink: 0,
            borderRadius: '50%',
            backgroundColor: 'var(--primary-soft)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '13px',
          }}
        >
          WA
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .dashboard-topbar {
            padding: 0 16px !important;
          }
        }
      `}</style>
    </header>
  );
}
