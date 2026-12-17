
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div
      className="auth-layout"
      style={{
        display: 'flex',
        minHeight: '100vh',
        flexWrap: 'wrap',
      }}
    >
      {/* Left 45% Brand Panel */}
      <div
        className="auth-layout__brand"
        style={{
          width: '45%',
          minWidth: '320px',
          flex: '1 1 45%',
          boxSizing: 'border-box',
          backgroundColor: 'var(--primary)',
          color: '#fff',
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '24px',
            fontWeight: 800,
          }}
        >
          WinterAid
        </div>

        <div>
          <h2
            style={{
              color: '#fff',
              fontSize: '28px',
              marginBottom: '12px',
            }}
          >
            Coordinating winter relief with full accountability.
          </h2>

          <p style={{ opacity: 0.85, fontSize: '15px' }}>
            One verified identity to volunteer, manage shelters, or run collection centres.
          </p>
        </div>

        <div style={{ fontSize: '13px', opacity: 0.7 }}>
          © {new Date().getFullYear()} WinterAid Logistics Network
        </div>
      </div>

      {/* Right 55% Form Area */}
      <div
        className="auth-layout__form-area"
        style={{
          width: '55%',
          flex: '1 1 55%',
          minWidth: '320px',
          boxSizing: 'border-box',
          backgroundColor: 'var(--bg-canvas)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
        }}
      >
        <div
          className="card auth-layout__form-card"
          style={{
            width: '100%',
            maxWidth: '480px',
            padding: '32px',
            boxSizing: 'border-box',
          }}
        >
          <Outlet />
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .auth-layout {
            flex-direction: column;
          }

          .auth-layout__brand {
            width: 100% !important;
            min-width: 0 !important;
            flex: none !important;
            gap: 24px;
            padding: 28px 24px !important;
          }

          .auth-layout__brand h2 {
            font-size: 22px !important;
          }

          .auth-layout__form-area {
            width: 100% !important;
            min-width: 0 !important;
            flex: none !important;
            padding: 24px 16px !important;
          }

          .auth-layout__form-card {
            padding: 24px !important;
          }
        }
      `}</style>
    </div>
  );
}
