
import { Link } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Package,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import Button from '../../components/common/Button';

export default function Home() {
  const auth = useAuth();

  const getStartedPath = auth.isAuthenticated
    ? '/auth/workspaces'
    : '/auth/sign-up';

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '72px 48px 64px',
          display: 'grid',
          gridTemplateColumns: '1.15fr 0.85fr',
          gap: '48px',
          alignItems: 'center',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--primary-soft)',
              color: 'var(--primary)',
              fontSize: '13px',
              fontWeight: 600,
              marginBottom: '20px',
            }}
          >
            <ShieldCheck size={16} /> Verified Humanitarian Logistics
          </span>

          <h1
            style={{
              fontSize: '52px',
              lineHeight: 1.1,
              fontWeight: 800,
              marginBottom: '20px',
            }}
          >
            Coordinating winter relief so no one is left in the cold
          </h1>

          <p
            style={{
              fontSize: '17px',
              color: 'var(--text-secondary)',
              maxWidth: '540px',
              marginBottom: '32px',
              lineHeight: 1.6,
            }}
          >
            WinterAid connects collection centres, shelters, and volunteers in one
            transparent system—tracking every blanket, jacket, and delivery from
            donation intake to verified last-mile handoff.
          </p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <Link to={getStartedPath}>
              <Button
                variant="primary"
                style={{ padding: '14px 24px', fontSize: '15px' }}
              >
                Register an Organisation <ArrowRight size={18} />
              </Button>
            </Link>

            <Link to={getStartedPath}>
              <Button
                variant="accent"
                style={{ padding: '14px 24px', fontSize: '15px' }}
              >
                Join as a Volunteer
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero Visual / Live Impact Card */}
        <div
          className="card"
          style={{
            backgroundColor: 'var(--primary)',
            color: '#fff',
            padding: '32px',
            borderRadius: '16px',
            border: 'none',
            position: 'relative',
          }}
        >
          <div
            style={{
              fontSize: '13px',
              opacity: 0.8,
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Live Network Snapshot
          </div>

          <div
            className="tabular-nums"
            style={{
              fontSize: '40px',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              marginBottom: '4px',
            }}
          >
            12,480+
          </div>

          <div style={{ fontSize: '15px', opacity: 0.9, marginBottom: '28px' }}>
            Winter essentials tracked & verified this season
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '14px',
            }}
          >
            {[
              { label: 'Verified Shelters', value: '48' },
              { label: 'Collection Centres', value: '16' },
              { label: 'Active Volunteers', value: '312' },
              { label: 'On-Time Fulfilment', value: '96%' },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  padding: '14px',
                  borderRadius: '10px',
                }}
              >
                <div
                  className="tabular-nums"
                  style={{
                    fontSize: '22px',
                    fontWeight: 700,
                    color: 'var(--accent)',
                  }}
                >
                  {stat.value}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.85 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-subtle)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '64px 48px',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '10px' }}>
              How WinterAid Works
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
              End-to-end accountability across every stage of winter relief.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px',
            }}
          >
            {[
              {
                step: '01',
                title: 'Collection Centre',
                desc: 'Donated winter supplies are catalogued, allocated to shelter requests, and dispatched in tracked bulk shipments.',
                icon: Package,
              },
              {
                step: '02',
                title: 'Shelter',
                desc: 'Shelters confirm received quantities, flag any missing or damaged goods, and create local last-mile delivery tasks.',
                icon: Building2,
              },
              {
                step: '03',
                title: 'Verified Delivery',
                desc: 'Capacity-matched volunteers deliver essentials to beneficiaries and submit photo + GPS proof for shelter approval.',
                icon: CheckCircle2,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.step}
                  className="card"
                  style={{
                    padding: '28px',
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '18px',
                    }}
                  >
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--primary-soft)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={22} />
                    </div>

                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: 'var(--accent-text)',
                      }}
                    >
                      STEP {item.step}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>
                    {item.title}
                  </h3>

                  <p
                    style={{
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.6,
                    }}
                  >
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role Pathways */}
      <section
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '64px 48px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px',
          }}
        >
          {[
            {
              title: 'For Volunteers',
              icon: HeartHandshake,
              desc: 'Set your availability and carrying capacity, accept nearby tasks that fit your vehicle, and submit verified delivery proof.',
              cta: 'Volunteer Dashboard',
              to: '/volunteer/dashboard',
            },
            {
              title: 'For Shelters',
              icon: Users,
              desc: 'Request bulk winter supplies, confirm incoming shipments, report discrepancies, and coordinate local volunteer deliveries.',
              cta: 'Shelter Dashboard',
              to: '/shelter/dashboard',
            },
            {
              title: 'For Collection Centres',
              icon: Truck,
              desc: 'Manage stock levels, handle full or partial allocations, and dispatch bulk relief shipments to verified shelters.',
              cta: 'Centre Dashboard',
              to: '/collection/dashboard',
            },
          ].map((role) => {
            const Icon = role.icon;

            return (
              <div
                key={role.title}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <Icon size={24} color="var(--primary)" />

                <h3 style={{ fontSize: '18px' }}>{role.title}</h3>

                <p
                  style={{
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    flex: 1,
                  }}
                >
                  {role.desc}
                </p>

                <Link
                  to={role.to}
                  style={{
                    color: 'var(--primary)',
                    fontWeight: 600,
                    fontSize: '14px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  Preview {role.cta} <ArrowRight size={15} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
