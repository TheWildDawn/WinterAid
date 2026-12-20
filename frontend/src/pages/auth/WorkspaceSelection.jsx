
import { Link } from 'react-router-dom';
import {
  Building2,
  ChevronRight,
  HeartHandshake,
  Truck,
} from 'lucide-react';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';

const OPTIONS = [
  {
    title: 'Shelter',
    description:
      'Register your shelter to request winter supplies and coordinate deliveries.',
    requirement: 'Organisation registration required',
    to: '/auth/register-organisation?type=shelter',
    icon: Building2,
  },
  {
    title: 'Collection Centre',
    description:
      'Register your collection centre to manage supplies and fulfil shelter requests.',
    requirement: 'Organisation registration required',
    to: '/auth/register-organisation?type=collection_centre',
    icon: Truck,
  },
];

function getOrganisations(profile) {
  const all = [
    ...(Array.isArray(profile?.memberships) ? profile.memberships : []),
    ...(Array.isArray(profile?.organisations) ? profile.organisations : []),
    ...(Array.isArray(profile?.workspaces) ? profile.workspaces : []),
  ];

  const unique = new Map();

  for (const organisation of all) {
    const id = organisation.organisationId;

    if (id) {
      unique.set(id, {
        ...unique.get(id),
        ...organisation,
      });
    }
  }

  return Array.from(unique.values());
}

function canOpenOrganisation(organisation) {
  const verified =
    organisation.verificationStatus === 'VERIFIED' &&
    (
      organisation.membershipStatus === 'ACTIVE' ||
      organisation.status === 'ACTIVE'
    );

  // TEMPORARY HACKATHON DEMO:
  // Pending organisations can access their own workspace.
  const pendingDemo =
    organisation.verificationStatus === 'PENDING_EMAIL_VERIFICATION' &&
    organisation.membershipStatus === 'PENDING';

  return verified || pendingDemo;
}

export default function WorkspaceSelection() {
  const { profile, profileStatus } = useWinterAidAuth();

  const volunteer = profile?.volunteerProfile;
  const organisations = getOrganisations(profile);

  if (profileStatus === 'loading') {
    return (
      <div style={{ padding: 24 }}>
        Loading your available workspaces...
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
        Your WinterAid Workspaces
      </h2>

      <p
        style={{
          fontSize: 14,
          color: 'var(--text-secondary)',
          marginBottom: 22,
        }}
      >
        Open an existing workspace or register another way to participate.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {volunteer && (
          <Link
            to="/volunteer/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: 16,
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--primary)',
              background: 'var(--primary-soft)',
              textDecoration: 'none',
            }}
          >
            <HeartHandshake size={25} color="var(--primary)" />

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontWeight: 750,
                  color: 'var(--text-primary)',
                }}
              >
                Volunteer Dashboard
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  marginTop: 4,
                }}
              >
                Your volunteer profile is registered. Status:{' '}
                {volunteer.status || 'PENDING_VERIFICATION'}.
              </div>

              {volunteer.phoneVerificationStatus === 'PENDING' && (
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--primary)',
                    marginTop: 5,
                  }}
                >
                  Temporary hackathon demo access enabled.
                </div>
              )}
            </div>

            <ChevronRight size={18} color="var(--primary)" />
          </Link>
        )}

        {organisations.map((organisation) => {
          const type = organisation.type || organisation.organisationType || '';
          const isShelter = type === 'SHELTER' || type === 'shelter';

          const destination = isShelter
            ? '/shelter/dashboard'
            : '/collection/dashboard';

          const canOpen = canOpenOrganisation(organisation);

          return (
            <div
              key={organisation.organisationId}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: 16,
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-canvas)',
              }}
            >
              {isShelter ? (
                <Building2 size={23} color="var(--primary)" />
              ) : (
                <Truck size={23} color="var(--primary)" />
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  {organisation.name || 'Organisation'}
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    marginTop: 4,
                  }}
                >
                  {type.replaceAll('_', ' ')} ·{' '}
                  {organisation.verificationStatus || 'STATUS UNKNOWN'}
                </div>

                {canOpen && organisation.verificationStatus !== 'VERIFIED' && (
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--primary)',
                      marginTop: 5,
                    }}
                  >
                    Temporary hackathon demo access.
                  </div>
                )}
              </div>

              {canOpen ? (
                <Link
                  to={destination}
                  style={{
                    color: 'var(--primary)',
                    fontWeight: 700,
                    fontSize: 13,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Open workspace
                </Link>
              ) : (
                <span
                  style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    textAlign: 'right',
                  }}
                >
                  Verification pending
                </span>
              )}
            </div>
          );
        })}

        {OPTIONS.map((option) => {
          const Icon = option.icon;

          return (
            <Link
              key={option.title}
              to={option.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: 16,
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-canvas)',
                textDecoration: 'none',
              }}
            >
              <Icon size={23} color="var(--primary)" />

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  {option.title}
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    marginTop: 4,
                  }}
                >
                  {option.description}
                </div>

                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--primary)',
                    marginTop: 7,
                    fontWeight: 600,
                  }}
                >
                  {option.requirement}
                </div>
              </div>

              <ChevronRight size={18} color="var(--text-secondary)" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
