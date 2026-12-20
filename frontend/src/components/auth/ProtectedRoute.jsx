
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';

function hasRequiredWorkspace(role, profile, auth) {
  if (role === 'volunteer') {
    return Boolean(profile?.volunteerProfile);
  }

  if (role === 'verified_volunteer') {
    const volunteer = profile?.volunteerProfile;

    // TEMPORARY HACKATHON DEMO:
    // Permit both verified volunteers and pending volunteers.
    return Boolean(
      volunteer &&
      (
        (
          volunteer.phoneVerificationStatus === 'VERIFIED' &&
          ['ACTIVE', 'VERIFIED'].includes(volunteer.status)
        ) ||
        (
          volunteer.phoneVerificationStatus === 'PENDING' &&
          volunteer.status === 'PENDING_VERIFICATION'
        )
      )
    );
  }

  if (role === 'shelter' || role === 'collection') {
    const memberships = [
      ...(Array.isArray(profile?.memberships) ? profile.memberships : []),
      ...(Array.isArray(profile?.organisations) ? profile.organisations : []),
      ...(Array.isArray(profile?.workspaces) ? profile.workspaces : []),
    ];

    const expectedTypes = role === 'shelter'
      ? ['SHELTER', 'shelter']
      : ['COLLECTION_CENTRE', 'COLLECTION', 'collection_centre', 'collection'];

    return memberships.some((membership) => {
      const type =
        membership.organisationType ||
        membership.type ||
        membership.role;

      const verified =
        membership.verificationStatus === 'VERIFIED' ||
        membership.organisationVerificationStatus === 'VERIFIED';

      const active =
        membership.status === 'ACTIVE' ||
        membership.membershipStatus === 'ACTIVE';

      // TEMPORARY HACKATHON DEMO:
      // Permit the exact pending statuses created during registration.
      const demoPending =
        membership.membershipStatus === 'PENDING' &&
        membership.verificationStatus === 'PENDING_EMAIL_VERIFICATION';

      return (
        expectedTypes.includes(type) &&
        ((verified && active) || demoPending)
      );
    });
  }

  if (role === 'admin') {
    const claims = auth?.user?.profile || {};
    const groups = Array.isArray(claims['cognito:groups'])
      ? claims['cognito:groups']
      : [];

    return (
      ['SUPER_ADMIN', 'ADMIN', 'VERIFICATION_ADMIN', 'OPERATIONS_ADMIN', 'AUDIT_ADMIN'].includes(profile?.adminRole) ||
      ['ADMIN', 'SUPER_ADMIN', 'VERIFICATION_ADMIN', 'OPERATIONS_ADMIN', 'AUDIT_ADMIN'].some((role) => profile?.roles?.includes?.(role)) ||
      ['ADMIN', 'SUPER_ADMIN', 'VERIFICATION_ADMIN', 'OPERATIONS_ADMIN', 'AUDIT_ADMIN'].includes(claims['custom:role']) ||
      ['ADMIN', 'SUPER_ADMIN', 'VERIFICATION_ADMIN', 'OPERATIONS_ADMIN', 'AUDIT_ADMIN'].includes(claims['custom:adminRole']) ||
      groups.includes('WinterAidAdmins') ||
      groups.includes('WinterAidSuperAdmins')
    );
  }

  return false;
}

export default function ProtectedRoute({ children, requiredRole }) {
  const {
    auth,
    isAuthenticated,
    isAuthLoading,
    profile,
    profileStatus,
    profileError,
    refreshProfile,
  } = useWinterAidAuth();

  const location = useLocation();

  if (isAuthLoading) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        Checking your session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth/sign-in"
        replace
        state={{ from: location }}
      />
    );
  }

  if (profileStatus === 'loading') {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        Loading your WinterAid profile...
      </div>
    );
  }

  if (profileStatus === 'not_found') {
    return (
      <Navigate
        to="/auth/complete-profile"
        replace
        state={{ from: location }}
      />
    );
  }

  if (profileStatus === 'error') {
    return (
      <div style={{ maxWidth: 560, margin: '60px auto', padding: 24, textAlign: 'center' }}>
        <h2>Unable to load your profile</h2>
        <p style={{ margin: '12px 0', color: 'var(--text-secondary)' }}>
          {profileError || 'Something went wrong while contacting the server.'}
        </p>
        <button type="button" onClick={refreshProfile}>
          Try Again
        </button>
      </div>
    );
  }

  if (requiredRole && !hasRequiredWorkspace(requiredRole, profile, auth)) {
    const labels = {
      volunteer: 'a registered volunteer profile',
      verified_volunteer: 'a registered volunteer profile',
      shelter: 'an active or pending membership in a shelter',
      collection: 'an active or pending membership in a collection centre',
      admin: 'an explicitly provisioned administrator account',
    };

    return (
      <div style={{ maxWidth: 600, margin: '60px auto', padding: 24, textAlign: 'center' }}>
        <h2>Workspace access not available</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, margin: '12px 0 20px' }}>
          This account does not currently have {labels[requiredRole] || 'permission'}.
          Access is checked against your WinterAid profile, not just the URL.
        </p>
        <Link
          to="/auth/workspaces"
          style={{ color: 'var(--primary)', fontWeight: 700 }}
        >
          Return to workspace selection
        </Link>
      </div>
    );
  }

  return children;
}
