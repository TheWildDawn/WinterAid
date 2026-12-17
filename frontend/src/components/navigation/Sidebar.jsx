
import { NavLink } from 'react-router-dom';
import { SIDEBAR_NAV } from '../../constants/navigation';
import { ArrowLeftRight } from 'lucide-react';

export default function Sidebar({ role }) {
  const items = SIDEBAR_NAV[role] || [];

  return (
    <aside
      className="dashboard-sidebar"
      aria-label="Main navigation"
      style={{
        width: 'var(--sidebar-width)',
        height: '100vh',
        boxSizing: 'border-box',
        position: 'fixed',
        left: 0,
        top: 0,
        backgroundColor: 'var(--primary)',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        zIndex: 100,
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '20px',
          fontWeight: 800,
          padding: '0 12px 24px',
          flexShrink: 0,
        }}
      >
        WinterAid
      </div>

      <nav
        className="dashboard-sidebar__nav"
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          overflowY: 'auto',
        }}
      >
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-btn)',
                fontSize: '14px',
                fontWeight: isActive ? 600 : 500,
                backgroundColor: isActive
                  ? 'rgba(255,255,255,0.12)'
                  : 'transparent',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.75)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              })}
            >
              {Icon && <Icon size={18} aria-hidden="true" />}
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <NavLink
        to="/auth/workspaces"
        className="dashboard-sidebar__workspace"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 12px',
          fontSize: '14px',
          color: 'rgba(255,255,255,0.75)',
          textDecoration: 'none',
          borderTop: '1px solid rgba(255,255,255,0.12)',
          paddingTop: '16px',
          marginTop: '12px',
          flexShrink: 0,
        }}
      >
        <ArrowLeftRight size={18} aria-hidden="true" />
        Switch Workspace
      </NavLink>

      <style>{`
        @media (max-width: 768px) {
          .dashboard-sidebar {
            position: relative !important;
            width: 100% !important;
            height: auto !important;
            padding: 16px !important;
          }

          .dashboard-sidebar__nav {
            flex-direction: row !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            padding-bottom: 8px;
          }

          .dashboard-sidebar__workspace {
            border-top: none !important;
            border-left: 1px solid rgba(255,255,255,0.12);
            padding-top: 10px !important;
            margin-top: 8px !important;
            align-self: flex-start;
          }
        }
      `}</style>
    </aside>
  );
}
