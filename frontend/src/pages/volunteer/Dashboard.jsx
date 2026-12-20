
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Package,
  Truck,
  UserRound,
  ClipboardList,
  CheckCircle,
  FileCheck,
  RefreshCw,
} from 'lucide-react';

import { useWinterAidAuth } from '../../context/useWinterAidAuth';
import {
  getAvailableTasks,
  getMyAssignments,
} from '../../services/api';

const pretty = (value) =>
  value
    ? String(value)
        .toLowerCase()
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Not provided';

const formatCount = (value) =>
  value === null ? 'Unavailable' : value;

export default function VolunteerDashboard() {
  const {
    profile,
    profileStatus,
    profileError,
    accessToken,
  } = useWinterAidAuth();

  const volunteer = profile?.volunteerProfile;

  const phoneVerified =
    volunteer?.phoneVerificationStatus === 'VERIFIED';

  const volunteerActive =
    volunteer?.status === 'ACTIVE' ||
    volunteer?.status === 'VERIFIED';

  const pendingDemoVolunteer =
    volunteer?.status === 'PENDING_VERIFICATION' &&
    volunteer?.phoneVerificationStatus === 'PENDING';

  // The backend permits verified volunteers and the exact pending
  // volunteer state above while DEMO_MODE is enabled.
  const canAccessTasks =
    Boolean(volunteer) &&
    (phoneVerified && volunteerActive || pendingDemoVolunteer);

  const [availableTasks, setAvailableTasks] = useState(null);
  const [assignments, setAssignments] = useState(null);
  const [tasksError, setTasksError] = useState('');
  const [assignmentsError, setAssignmentsError] = useState('');
  const [loading, setLoading] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const loadDashboard = useCallback(async () => {
    if (!accessToken || !canAccessTasks) return;

    setLoading(true);
    setTasksError('');
    setAssignmentsError('');

    const [tasksResult, assignmentsResult] = await Promise.allSettled([
      getAvailableTasks(accessToken),
      getMyAssignments(accessToken),
    ]);

    if (tasksResult.status === 'fulfilled') {
      const result = tasksResult.value;

      if (result?.success && Array.isArray(result.tasks)) {
        setAvailableTasks(result.tasks);
      } else {
        setAvailableTasks(null);
        setTasksError('The tasks API returned an unexpected response.');
      }
    } else {
      setAvailableTasks(null);
      setTasksError(
        tasksResult.reason?.response?.data?.message ||
        tasksResult.reason?.message ||
        'Unable to load available tasks.'
      );
    }

    if (assignmentsResult.status === 'fulfilled') {
      const result = assignmentsResult.value;

      if (result?.success && Array.isArray(result.assignments)) {
        setAssignments(result.assignments);
      } else {
        setAssignments(null);
        setAssignmentsError(
          'The assignments API returned an unexpected response.'
        );
      }
    } else {
      setAssignments(null);
      setAssignmentsError(
        assignmentsResult.reason?.response?.data?.message ||
        assignmentsResult.reason?.message ||
        'Unable to load your assignments.'
      );
    }

    setLoading(false);
  }, [accessToken, canAccessTasks]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (profileStatus !== 'loaded' || !canAccessTasks) {
        setAvailableTasks(null);
        setAssignments(null);
        return;
      }

      setLoading(true);
      setTasksError('');
      setAssignmentsError('');

      const [tasksResult, assignmentsResult] = await Promise.allSettled([
        getAvailableTasks(accessToken),
        getMyAssignments(accessToken),
      ]);

      if (cancelled) return;

      if (tasksResult.status === 'fulfilled') {
        const result = tasksResult.value;

        if (result?.success && Array.isArray(result.tasks)) {
          setAvailableTasks(result.tasks);
        } else {
          setAvailableTasks(null);
          setTasksError('Unexpected response from the tasks API.');
        }
      } else {
        setAvailableTasks(null);
        setTasksError(
          tasksResult.reason?.response?.data?.message ||
          tasksResult.reason?.message ||
          'Unable to load available tasks.'
        );
      }

      if (assignmentsResult.status === 'fulfilled') {
        const result = assignmentsResult.value;

        if (result?.success && Array.isArray(result.assignments)) {
          setAssignments(result.assignments);
        } else {
          setAssignments(null);
          setAssignmentsError('Unexpected response from the assignments API.');
        }
      } else {
        setAssignments(null);
        setAssignmentsError(
          assignmentsResult.reason?.response?.data?.message ||
          assignmentsResult.reason?.message ||
          'Unable to load your assignments.'
        );
      }

      setLoading(false);
    };

    if (accessToken) run();

    return () => {
      cancelled = true;
    };
  }, [accessToken, profileStatus, canAccessTasks, retryKey]);

  const assignmentList = assignments || [];

  const activeAssignments = assignments === null
    ? null
    : assignmentList.filter((item) =>
        ['CLAIMED', 'PICKED_UP'].includes(item.status)
      ).length;

  const completedDeliveries = assignments === null
    ? null
    : assignmentList.filter((item) => item.status === 'DELIVERED').length;

  const submittedProofs = assignments === null
    ? null
    : assignmentList.filter(
        (item) => item.status === 'PROOF_SUBMITTED'
      ).length;

  const refresh = () => {
    setRetryKey((current) => current + 1);
  };

  const cardStyle = {
    padding: 20,
  };

  const metricStyle = {
    color: 'var(--text-secondary)',
    fontSize: 13,
    marginTop: 12,
  };

  const valueStyle = {
    fontSize: 24,
    fontWeight: 800,
    marginTop: 5,
  };

  if (profileStatus === 'loading') {
    return (
      <div className="card" style={{ padding: 24 }}>
        Loading your volunteer dashboard...
      </div>
    );
  }

  if (profileStatus === 'error') {
    return (
      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 750 }}>
          Unable to load your profile
        </h2>
        <p style={{ marginTop: 8, color: 'var(--text-secondary)' }}>
          {profileError || 'Please try again.'}
        </p>
      </div>
    );
  }

  if (!volunteer) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 750 }}>
          Volunteer registration required
        </h2>
        <p style={{ marginTop: 8, color: 'var(--text-secondary)' }}>
          You need to register as a volunteer before accessing volunteer
          dashboard features.
        </p>
        <Link
          to="/auth/register-volunteer"
          style={{
            display: 'inline-block',
            marginTop: 16,
            color: 'var(--primary)',
            fontWeight: 700,
          }}
        >
          Register as a volunteer
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>
            Volunteer Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 5 }}>
            Welcome{profile?.fullName ? `, ${profile.fullName}` : ''}.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text-primary)',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          <RefreshCw size={16} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {pendingDemoVolunteer && (
        <div
          className="card"
          style={{
            padding: 20,
            borderLeft: '4px solid #d97706',
          }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 750, color: '#92400e' }}>
            Volunteer verification pending
          </h2>
          <p style={{ marginTop: 8, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            Your registration is saved, but your phone number has not been
            verified. Temporary hackathon demo access allows you to explore
            available tasks and use the volunteer workflow. Your verification
            status remains pending.
          </p>
        </div>
      )}

      {!canAccessTasks && (
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 17, fontWeight: 750 }}>
            Task access unavailable
          </h2>
          <p style={{ marginTop: 8, color: 'var(--text-secondary)' }}>
            Your current volunteer status does not meet the task-access
            requirements. Contact an administrator if you believe this is
            incorrect.
          </p>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 14,
        }}
      >
        <div className="card" style={cardStyle}>
          <ClipboardList size={21} color="var(--primary)" />
          <div style={metricStyle}>Available Tasks</div>
          <div style={valueStyle}>
            {loading && availableTasks === null
              ? '...'
              : formatCount(availableTasks?.length ?? (availableTasks === null ? null : 0))}
          </div>
          {tasksError && (
            <p style={{ fontSize: 12, color: '#b45309', marginTop: 6 }}>
              {tasksError}
            </p>
          )}
        </div>

        <div className="card" style={cardStyle}>
          <Truck size={21} color="var(--primary)" />
          <div style={metricStyle}>Active Assignments</div>
          <div style={valueStyle}>
            {loading && assignments === null
              ? '...'
              : formatCount(activeAssignments)}
          </div>
          {assignmentsError && (
            <p style={{ fontSize: 12, color: '#b45309', marginTop: 6 }}>
              {assignmentsError}
            </p>
          )}
        </div>

        <div className="card" style={cardStyle}>
          <CheckCircle size={21} color="var(--primary)" />
          <div style={metricStyle}>Completed Deliveries</div>
          <div style={valueStyle}>
            {loading && assignments === null
              ? '...'
              : formatCount(completedDeliveries)}
          </div>
        </div>

        <div className="card" style={cardStyle}>
          <FileCheck size={21} color="var(--primary)" />
          <div style={metricStyle}>Proofs Submitted</div>
          <div style={valueStyle}>
            {loading && assignments === null
              ? '...'
              : formatCount(submittedProofs)}
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 6 }}>
            Based on assignment status, not a separate proof-record query.
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        <div className="card" style={cardStyle}>
          <UserRound size={21} color="var(--primary)" />
          <div style={metricStyle}>Volunteer Status</div>
          <div style={{ ...valueStyle, fontSize: 19 }}>
            {pretty(volunteer.status)}
          </div>
        </div>

        <div className="card" style={cardStyle}>
          <Package size={21} color="var(--primary)" />
          <div style={metricStyle}>Carrying Capacity</div>
          <div style={{ ...valueStyle, fontSize: 19 }}>
            {volunteer.carryingCapacityKg ?? '—'} kg
          </div>
        </div>

        <div className="card" style={cardStyle}>
          <Truck size={21} color="var(--primary)" />
          <div style={metricStyle}>Transport Mode</div>
          <div style={{ ...valueStyle, fontSize: 19 }}>
            {pretty(volunteer.transportMode)}
          </div>
        </div>

        <div className="card" style={cardStyle}>
          <MapPin size={21} color="var(--primary)" />
          <div style={metricStyle}>Service Area</div>
          <div style={{ ...valueStyle, fontSize: 19 }}>
            {volunteer.serviceArea || '—'}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 22 }}>
        <h2 style={{ fontSize: 18, fontWeight: 750 }}>
          Your next steps
        </h2>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            marginTop: 16,
          }}
        >
          <Link
            to="/volunteer/profile"
            style={{ color: 'var(--primary)', fontWeight: 700 }}
          >
            View registered profile
          </Link>

          {canAccessTasks && (
            <Link
              to="/volunteer/tasks"
              style={{ color: 'var(--primary)', fontWeight: 700 }}
            >
              Find delivery tasks
            </Link>
          )}

          <Link
            to="/volunteer/assignments"
            style={{ color: 'var(--primary)', fontWeight: 700 }}
          >
            View my assignments
          </Link>
        </div>
      </div>
    </div>
  );
}
