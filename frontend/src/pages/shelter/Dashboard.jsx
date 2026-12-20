
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';
import {
  getInventory,
  getSupplyRequests,
  getDeliveries,
  getShelterProofs,
} from '../../services/api';

const unwrap = (response) => response?.data ?? response;

const getRows = (response, key) => {
  const data = unwrap(response);
  if (data?.success === false) {
    throw new Error(data.message || `Unable to load ${key}.`);
  }
  return Array.isArray(data?.[key]) ? data[key] : [];
};

const getError = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  'Something went wrong.';

const formatStatus = (value) =>
  String(value || 'UNKNOWN')
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

const cardStyle = {
  background: 'var(--bg-card, #fff)',
  border: '1px solid var(--border, #e5e7eb)',
  borderRadius: 12,
  padding: 18,
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
};

const cellStyle = {
  padding: '12px 10px',
  borderBottom: '1px solid var(--border, #e5e7eb)',
  fontSize: 14,
};

function Metric({ label, value, detail }) {
  return (
    <div style={cardStyle}>
      <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: 13 }}>
        {label}
      </p>
      <p style={{ fontSize: 27, fontWeight: 800, margin: '10px 0 4px' }}>
        {value}
      </p>
      <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: 12 }}>
        {detail}
      </p>
    </div>
  );
}

function DataTable({ title, columns, rows, emptyMessage }) {
  return (
    <section style={cardStyle}>
      <h2 style={{ fontSize: 17, margin: '0 0 14px' }}>{title}</h2>
      {rows.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          {emptyMessage}
        </p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.label} style={cellStyle}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.requestId || row.deliveryId || row.itemId || index}>
                  {columns.map((column) => (
                    <td key={column.label} style={cellStyle}>
                      {column.render
                        ? column.render(row)
                        : row[column.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function ShelterDashboard() {
  const { profile, accessToken } = useWinterAidAuth();

  const organisations = useMemo(
    () => (Array.isArray(profile?.memberships) ? profile.memberships : [])
      .filter((membership) => membership.type === 'SHELTER'),
    [profile]
  );

  const [organisationId, setOrganisationId] = useState('');
  const [inventory, setInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);

  const organisation = organisations.find(
    (item) => item.organisationId === organisationId
  );

  useEffect(() => {
    if (!organisations.length) {
      setOrganisationId('');
      return;
    }

    if (!organisations.some((item) => item.organisationId === organisationId)) {
      setOrganisationId(organisations[0].organisationId);
    }
  }, [organisations, organisationId]);

  useEffect(() => {
    if (!accessToken || !organisationId) return;

    let cancelled = false;

    const loadDashboard = async () => {
      setLoading(true);
      setErrors([]);

      const results = await Promise.allSettled([
        getInventory(accessToken, organisationId, 'SHELTER'),
        getSupplyRequests(accessToken, organisationId),
        getDeliveries(accessToken, organisationId),
        getShelterProofs(accessToken, organisationId),
      ]);

      if (cancelled) return;

      const nextErrors = [];

      const apply = (result, key, setter, label) => {
        if (result.status === 'fulfilled') {
          try {
            setter(getRows(result.value, key));
          } catch (error) {
            setter([]);
            nextErrors.push(`${label}: ${getError(error)}`);
          }
        } else {
          setter([]);
          nextErrors.push(`${label}: ${getError(result.reason)}`);
        }
      };

      apply(results[0], 'items', setInventory, 'Inventory');
      apply(results[1], 'requests', setRequests, 'Supply requests');
      apply(results[2], 'deliveries', setDeliveries, 'Deliveries');
      apply(results[3], 'proofs', setProofs, 'Delivery proofs');

      setErrors(nextErrors);
      setLoading(false);
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [accessToken, organisationId]);

  const totalStock = inventory.reduce(
    (total, item) => total + (Number(item.availableQuantity) || 0),
    0
  );

  const openRequests = requests.filter((item) =>
    ['PENDING', 'PARTIALLY_ALLOCATED', 'ALLOCATED'].includes(item.status)
  );

  const incomingDeliveries = deliveries.filter(
    (item) => item.status === 'IN_TRANSIT'
  );

  const receivedDeliveries = deliveries.filter(
    (item) => String(item.status || '').startsWith('RECEIVED')
  );

  const totalReceived = deliveries.reduce(
    (total, item) => total + (Number(item.receivedQuantity) || 0),
    0
  );

  if (!organisations.length) {
    return (
      <section style={cardStyle}>
        <h1>Shelter Dashboard</h1>
        <p>No shelter organisation membership was found on your profile.</p>
        <Link to="/auth/workspaces">Return to workspace selection</Link>
      </section>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>
          Shelter Dashboard
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
          Live overview of your shelter's supplies and deliveries.
        </p>
      </div>

      {organisations.length > 1 && (
        <div style={{ maxWidth: 420 }}>
          <label htmlFor="shelter-organisation" style={{ display: 'block', marginBottom: 7 }}>
            Select shelter
          </label>
          <select
            id="shelter-organisation"
            value={organisationId}
            onChange={(event) => setOrganisationId(event.target.value)}
            style={{ width: '100%', padding: 11, borderRadius: 8 }}
          >
            {organisations.map((item) => (
              <option key={item.organisationId} value={item.organisationId}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {organisation && (
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: 13 }}>
          Workspace: <strong>{organisation.name}</strong> · Verification: {formatStatus(organisation.verificationStatus)}
        </p>
      )}

      {errors.length > 0 && (
        <div role="alert" style={{ ...cardStyle, borderColor: '#dc7777' }}>
          <strong>Some dashboard information could not be loaded.</strong>
          <ul style={{ marginBottom: 0 }}>
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 14,
      }}>
        <Metric label="Inventory items" value={loading ? '…' : inventory.length} detail="Distinct stock records" />
        <Metric label="Available stock" value={loading ? '…' : totalStock} detail="Sum of available quantities" />
        <Metric label="Open requests" value={loading ? '…' : openRequests.length} detail="Pending or partially fulfilled" />
        <Metric label="Incoming deliveries" value={loading ? '…' : incomingDeliveries.length} detail="Currently in transit" />
        <Metric label="Quantity received" value={loading ? '…' : totalReceived} detail={`${receivedDeliveries.length} deliveries marked received`} />
        <Metric label="Pending proofs" value={loading ? '…' : proofs.length} detail="Volunteer proofs awaiting review" />
      </div>

      <DataTable
        title="Shelter Inventory"
        rows={inventory}
        emptyMessage="No inventory has been recorded for this shelter yet."
        columns={[
          { label: 'Item', key: 'itemName' },
          { label: 'Category', render: (row) => formatStatus(row.category) },
          { label: 'Available', key: 'availableQuantity' },
          { label: 'Unit', key: 'unit' },
        ]}
      />

      <DataTable
        title="Supply Requests"
        rows={requests}
        emptyMessage="No supply requests have been created yet."
        columns={[
          { label: 'Item', key: 'itemName' },
          { label: 'Requested', key: 'quantity' },
          { label: 'Allocated', key: 'allocatedQuantity' },
          { label: 'Received', key: 'receivedQuantity' },
          { label: 'Status', render: (row) => formatStatus(row.status) },
          { label: 'Created', render: (row) => formatDate(row.createdAt) },
        ]}
      />

      <DataTable
        title="Incoming and Past Deliveries"
        rows={deliveries}
        emptyMessage="No deliveries have been recorded for this shelter yet."
        columns={[
          { label: 'Item', key: 'itemName' },
          { label: 'Dispatched', key: 'dispatchedQuantity' },
          { label: 'Received', key: 'receivedQuantity' },
          { label: 'Status', render: (row) => formatStatus(row.status) },
          { label: 'Date', render: (row) => formatDate(row.createdAt) },
        ]}
      />

      <section style={{ ...cardStyle, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Link to="/shelter/requests">Manage supply requests</Link>
        <Link to="/shelter/inventory">View inventory</Link>
        <Link to="/shelter/deliveries">Manage deliveries</Link>
        <Link to="/shelter/proofs">Review delivery proofs</Link>
      </section>

      {loading && (
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
          Refreshing dashboard data…
        </p>
      )}
    </div>
  );
}
