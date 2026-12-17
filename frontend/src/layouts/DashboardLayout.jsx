
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/navigation/Sidebar';
import Topbar from '../components/navigation/Topbar';

export default function DashboardLayout({ role }) {
  return (
    <div
      className="dashboard-layout"
      style={{
        display: 'flex',
        minHeight: '100vh',
      }}
    >
      <Sidebar role={role} />

      <div
        className="dashboard-layout__content"
        style={{
          flex: 1,
          minWidth: 0,
          marginLeft: 'var(--sidebar-width)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Topbar role={role} />

        <main
          className="dashboard-layout__main"
          style={{
            flex: 1,
            minWidth: 0,
            padding: '24px 32px',
            backgroundColor: 'var(--bg-canvas)',
          }}
        >
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .dashboard-layout__content {
            margin-left: 0 !important;
            width: 100%;
          }

          .dashboard-layout__main {
            padding: 20px 16px !important;
          }
        }
      `}</style>
    </div>
  );
}
