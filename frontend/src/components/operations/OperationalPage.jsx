
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useWinterAidAuth } from '../../context/useWinterAidAuth';
import {
  getInventory,
  addInventoryItem,
  createSupplyRequest,
  getSupplyRequests,
  createAllocation,
  getDeliveries,
  dispatchDelivery,
  confirmReceipt,
  createTask,
  getAvailableTasks,
  claimTask,
  getMyAssignments,
  updateAssignmentStatus,
  getProofUploadUrl,
  submitDeliveryProof,
  getAdminOrganisations,
  verifyOrganisation,
  getAdminProofs,
  getShelterProofs,
  reviewShelterProof,
  reviewDeliveryProof,
  getAuditLogs,
} from '../../services/api';

const titles = {
  collectionInventory: 'Collection Centre Inventory',
  shelterInventory: 'Shelter Inventory',
  shelterRequests: 'Supply Requests',
  collectionRequests: 'Shelter Requests',
  allocation: 'Allocate Supplies',
  dispatches: 'Dispatches',
  deliveries: 'Bulk Deliveries',
  receipt: 'Confirm Delivery Receipt',
  distribution: 'Create Last-Mile Task',
  tasks: 'Available Delivery Tasks',
  assignments: 'My Assignments',
  proof: 'Submit Delivery Proof',
  organisations: 'Organisation Verification',
  adminProofs: 'Delivery Proof Review',
  shelterProofs: 'Shelter Delivery Proof Review',
  audit: 'Audit Logs',
};

const style = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--border-subtle)',
  borderRadius: 8,
  background: 'var(--bg-canvas)',
  color: 'var(--text-primary)',
  boxSizing: 'border-box',
};

const buttonStyle = {
  padding: '10px 14px',
  border: 0,
  borderRadius: 8,
  background: 'var(--primary)',
  color: '#fff',
  fontWeight: 700,
  cursor: 'pointer',
};

const cardStyle = {
  padding: 18,
  border: '1px solid var(--border-subtle)',
  borderRadius: 12,
  background: 'var(--bg-canvas)',
};

const getArray = (result, keys) => {
  if (Array.isArray(result)) return result;

  for (const key of keys) {
    if (Array.isArray(result?.[key])) return result[key];
  }

  return [];
};

const getOrganisationId = (entry) =>
  entry?.organisationId ||
  entry?.organisation?.organisationId ||
  entry?.org?.organisationId ||
  '';

const getOrganisationType = (entry) =>
  entry?.type ||
  entry?.organisationType ||
  entry?.organisation?.type ||
  entry?.org?.type ||
  '';

const canUseOrganisation = (entry) => {
  const org = entry?.organisation || entry?.org || entry;

  const membershipStatus =
    entry?.membershipStatus || entry?.status;

  const verificationStatus =
    entry?.verificationStatus || org?.verificationStatus;

  const verified =
    membershipStatus === 'ACTIVE' &&
    verificationStatus === 'VERIFIED';

  // Temporary demo access. This does not change the stored
  // verification status or grant access to another organisation.
  const pendingDemo =
    membershipStatus === 'PENDING' &&
    verificationStatus === 'PENDING_EMAIL_VERIFICATION';

  return verified || pendingDemo;
};

export default function OperationalPage({ mode }) {
  const { accessToken, profile } = useWinterAidAuth();
  const params = useParams();

  const orgType =
    mode.startsWith('collection') ||
    mode === 'allocation' ||
    mode === 'dispatches'
      ? 'COLLECTION_CENTRE'
      : 'SHELTER';

  const organisations = useMemo(() => {
    const candidates = [
      ...(profile?.memberships || []),
      ...(profile?.organisations || []),
      ...(profile?.workspaces || []),
    ];

    const unique = new Map();

    candidates.forEach((entry) => {
      const id = getOrganisationId(entry);
      const type = getOrganisationType(entry);

      if (!id || type !== orgType || !canUseOrganisation(entry)) {
        return;
      }

      if (!unique.has(id)) {
        unique.set(id, entry);
      }
    });

    return [...unique.values()];
  }, [profile, orgType]);

  const [organisationId, setOrganisationId] = useState('');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (
      !organisationId ||
      !organisations.some(
        (entry) => getOrganisationId(entry) === organisationId
      )
    ) {
      setOrganisationId(
        organisations.length
          ? getOrganisationId(organisations[0])
          : ''
      );
    }
  }, [organisations, organisationId]);

  const set = (key) => (event) => {
    setForm((old) => ({
      ...old,
      [key]: event.target.value,
    }));
  };

  const run = async (fn, successMessage) => {
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const result = await fn();

      if (successMessage) {
        setNotice(successMessage);
      }

      return result;
    } catch (e) {
      setError(
        e.response?.data?.message ||
        e.message ||
        'Request failed.'
      );

      return null;
    } finally {
      setBusy(false);
    }
  };

  const load = useCallback(async () => {
    if (!accessToken) return;

    setError('');
    setItems([]);

    let result;

    if (
      ['collectionInventory', 'shelterInventory'].includes(mode) &&
      organisationId
    ) {
      result = await getInventory(
        accessToken,
        organisationId,
        orgType
      );
    } else if (mode === 'shelterRequests' && organisationId) {
      result = await getSupplyRequests(
        accessToken,
        organisationId
      );
    } else if (mode === 'collectionRequests' && organisationId) {
      result = await getSupplyRequests(
        accessToken,
        null,
        organisationId
      );
    } else if (mode === 'dispatches' && organisationId) {
      result = await getDeliveries(
        accessToken,
        null,
        organisationId
      );
    } else if (
      ['deliveries', 'receipt'].includes(mode) &&
      organisationId
    ) {
      result = await getDeliveries(
        accessToken,
        organisationId
      );
    } else if (mode === 'tasks') {
      result = await getAvailableTasks(accessToken);
    } else if (['assignments', 'proof'].includes(mode)) {
      result = await getMyAssignments(accessToken);
    } else if (mode === 'organisations') {
      result = await getAdminOrganisations(accessToken);
    } else if (mode === 'adminProofs') {
      result = await getAdminProofs(accessToken);
    } else if (mode === 'shelterProofs' && organisationId) {
      result = await getShelterProofs(
        accessToken,
        organisationId
      );
    } else if (mode === 'audit') {
      result = await getAuditLogs(accessToken);
    }

    const records = getArray(result, [
      'items',
      'requests',
      'deliveries',
      'tasks',
      'assignments',
      'organisations',
      'proofs',
      'logs',
    ]);

    setItems(records);
  }, [accessToken, mode, organisationId, orgType]);

  useEffect(() => {
    load().catch((e) => {
      setItems([]);
      setError(
        e.response?.data?.message ||
        e.message ||
        'Unable to load records.'
      );
    });
  }, [load]);

  const submit = async (event) => {
    event.preventDefault();

    const result = await run(async () => {
      if (mode === 'collectionInventory') {
        return addInventoryItem(accessToken, {
          organisationId,
          itemName: form.itemName,
          category: form.category || 'GENERAL',
          unit: form.unit || 'pieces',
          quantity: Number(form.quantity),
        });
      }

      if (mode === 'shelterRequests') {
        return createSupplyRequest(accessToken, {
          shelterId: organisationId,
          itemName: form.itemName,
          quantity: Number(form.quantity),
          notes: form.notes || '',
        });
      }

      if (mode === 'allocation') {
        return createAllocation(accessToken, {
          collectionCentreId: organisationId,
          requestId: form.requestId,
          itemId: form.itemId,
          quantity: Number(form.quantity),
        });
      }

      if (mode === 'dispatches') {
        return dispatchDelivery(accessToken, {
          collectionCentreId: organisationId,
          requestId: form.requestId,
          allocationId: form.allocationId,
          quantity: Number(form.quantity),
        });
      }

      if (mode === 'receipt') {
        return confirmReceipt(accessToken, {
          deliveryId: form.deliveryId,
          receivedQuantity: Number(form.receivedQuantity),
          condition: form.condition || 'GOOD',
        });
      }

      if (mode === 'distribution') {
        return createTask(accessToken, {
          shelterId: organisationId,
          title: form.title,
          description: form.description,
          serviceArea: form.serviceArea,
          requiredQuantity: Number(form.requiredQuantity),
          unit: form.unit || 'kg',
        });
      }

      return null;
    }, 'Saved successfully.');

    if (result) {
      setForm({});
      await load();
    }
  };

  const claim = async (taskId) => {
    const result = await run(
      () => claimTask(accessToken, { taskId }),
      'Task claimed.'
    );

    if (result) await load();
  };

  const assignmentStatus = async (assignment, status) => {
    const result = await run(
      () =>
        updateAssignmentStatus(accessToken, {
          taskId: assignment.taskId,
          assignmentId: assignment.assignmentId,
          status,
        }),
      `Assignment marked ${status.toLowerCase()}.`
    );

    if (result) await load();
  };

  const verifyOrg = async (id, verificationStatus) => {
    const result = await run(
      () =>
        verifyOrganisation(accessToken, {
          organisationId: id,
          verificationStatus,
        }),
      'Organisation status updated.'
    );

    if (result) await load();
  };

  const reviewProof = async (proofId, reviewStatus) => {
    const result = await run(
      () =>
        reviewDeliveryProof(accessToken, {
          proofId,
          reviewStatus,
        }),
      'Proof review saved.'
    );

    if (result) await load();
  };

  const reviewShelter = async (proofId, reviewStatus) => {
    const result = await run(
      () =>
        reviewShelterProof(accessToken, {
          proofId,
          reviewStatus,
        }),
      'Shelter review saved.'
    );

    if (result) await load();
  };

  const submitProof = async (event) => {
    event.preventDefault();

    if (!file) {
      setError('Choose a proof image first.');
      return;
    }

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    ) {
      setError('Only JPEG, PNG and WebP images are accepted.');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setError('The proof image must not exceed 8 MB.');
      return;
    }

    const assignmentId =
      params.assignmentId || form.assignmentId;

    const assignment = items.find(
      (entry) => entry.assignmentId === assignmentId
    );

    const taskId =
      params.taskId ||
      assignment?.taskId ||
      form.taskId;

    if (!taskId || !assignmentId) {
      setError(
        'Task ID or assignment ID is missing. Open the proof page from My Assignments or enter both IDs.'
      );
      return;
    }

    const result = await run(async () => {
      if (!navigator.geolocation) {
        throw new Error(
          'This browser does not provide geolocation.'
        );
      }

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 15000,
          }
        );
      });

      const signed = await getProofUploadUrl(accessToken, {
        taskId,
        assignmentId,
        contentType: file.type,
        sizeBytes: file.size,
      });

      if (!signed?.uploadUrl || !signed?.proofId || !signed?.key) {
        throw new Error(
          'The API did not return a valid proof upload URL.'
        );
      }

      const upload = await fetch(signed.uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
          'x-amz-server-side-encryption': 'AES256',
        },
        body: file,
      });

      if (!upload.ok) {
        throw new Error(
          `S3 upload failed (${upload.status}).`
        );
      }

      return submitDeliveryProof(accessToken, {
        taskId,
        assignmentId,
        proofId: signed.proofId,
        objectKey: signed.key,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        note: form.note || '',
      });
    }, 'Delivery proof submitted for review.');

    if (result) {
      setFile(null);
      setForm({});
    }
  };

  const needsOrg = [
    'collectionInventory',
    'shelterInventory',
    'shelterRequests',
    'collectionRequests',
    'allocation',
    'dispatches',
    'deliveries',
    'receipt',
    'distribution',
    'shelterProofs',
  ].includes(mode);

  const formFields = {
    collectionInventory: [
      ['itemName', 'Item name', 'text'],
      ['category', 'Category', 'text'],
      ['unit', 'Unit', 'text'],
      ['quantity', 'Quantity', 'number'],
    ],
    shelterRequests: [
      ['itemName', 'Requested item', 'text'],
      ['quantity', 'Quantity', 'number'],
      ['notes', 'Notes', 'text'],
    ],
    allocation: [
      ['requestId', 'Request ID', 'text'],
      ['itemId', 'Collection inventory item ID', 'text'],
      ['quantity', 'Quantity to allocate', 'number'],
    ],
    dispatches: [
      ['requestId', 'Request ID', 'text'],
      ['allocationId', 'Allocation ID', 'text'],
      ['quantity', 'Quantity to dispatch', 'number'],
    ],
    receipt: [
      ['deliveryId', 'Delivery ID', 'text'],
      ['receivedQuantity', 'Quantity received', 'number'],
      ['condition', 'Condition (GOOD / DAMAGED)', 'text'],
    ],
    distribution: [
      ['title', 'Task title', 'text'],
      ['description', 'Description', 'text'],
      ['serviceArea', 'Service area', 'text'],
      ['requiredQuantity', 'Required quantity', 'number'],
      ['unit', 'Unit', 'text'],
    ],
  };

  const selectedAssignment = items.find(
    (entry) =>
      entry.assignmentId === params.assignmentId
  );

  const organisationLabel = (entry) => {
    const org = entry?.organisation || entry?.org || entry;

    return (
      org?.name ||
      org?.organisationName ||
      getOrganisationId(entry)
    );
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div>
        <h1 style={{ fontSize: 25, fontWeight: 800 }}>
          {titles[mode] || 'WinterAid Operations'}
        </h1>

        <p
          style={{
            color: 'var(--text-secondary)',
            marginTop: 5,
          }}
        >
          Live data from the WinterAid API. Actions are checked
          by the backend.
        </p>
      </div>

      {needsOrg && (
        <div style={cardStyle}>
          <label
            style={{
              display: 'block',
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 7,
            }}
          >
            Organisation workspace
          </label>

          {organisations.length > 0 ? (
            <>
              <select
                value={organisationId}
                onChange={(event) =>
                  setOrganisationId(event.target.value)
                }
                style={style}
              >
                {organisations.map((entry) => {
                  const id = getOrganisationId(entry);

                  return (
                    <option key={id} value={id}>
                      {organisationLabel(entry)}
                    </option>
                  );
                })}
              </select>

              {organisations.some(
                (entry) =>
                  !(
                    (entry.membershipStatus || entry.status) ===
                      'ACTIVE' &&
                    (entry.verificationStatus ||
                      entry.organisation?.verificationStatus ||
                      entry.org?.verificationStatus) === 'VERIFIED'
                  )
              ) && (
                <p
                  style={{
                    marginTop: 8,
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                  }}
                >
                  Demo access is enabled for pending workspaces.
                  Their actual verification status remains pending.
                </p>
              )}
            </>
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>
              No eligible {orgType === 'SHELTER'
                ? 'shelter'
                : 'collection centre'} workspace was found.
              Register an organisation or refresh your profile.
            </p>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            ...cardStyle,
            borderColor: '#dc2626',
            color: '#b91c1c',
          }}
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          style={{
            ...cardStyle,
            color: 'var(--primary)',
          }}
        >
          {notice}
        </div>
      )}

      {formFields[mode] &&
        (!needsOrg || organisations.length > 0) && (
          <form
            onSubmit={submit}
            style={{
              ...cardStyle,
              display: 'grid',
              gap: 12,
            }}
          >
            <h2 style={{ fontSize: 17, fontWeight: 750 }}>
              New record
            </h2>

            {formFields[mode].map(([key, label, type]) => (
              <label
                key={key}
                style={{
                  display: 'grid',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 650,
                }}
              >
                {label}

                <input
                  required={
                    ![
                      'description',
                      'notes',
                      'category',
                      'unit',
                    ].includes(key)
                  }
                  type={type}
                  min={type === 'number' ? '0.1' : undefined}
                  step={type === 'number' ? 'any' : undefined}
                  value={form[key] || ''}
                  onChange={set(key)}
                  style={style}
                />
              </label>
            ))}

            <button
              type="submit"
              disabled={busy}
              style={buttonStyle}
            >
              {busy ? 'Saving…' : 'Save'}
            </button>
          </form>
        )}

      {mode === 'proof' && (
        <form
          onSubmit={submitProof}
          style={{
            ...cardStyle,
            display: 'grid',
            gap: 12,
          }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 750 }}>
            Delivery evidence
          </h2>

          {params.assignmentId && selectedAssignment && (
            <p style={{ fontSize: 13 }}>
              Task ID: {selectedAssignment.taskId}
            </p>
          )}

          <label
            style={{
              display: 'grid',
              gap: 6,
              fontSize: 13,
            }}
          >
            Task ID

            <input
              required
              value={
                params.taskId ||
                selectedAssignment?.taskId ||
                form.taskId ||
                ''
              }
              disabled={Boolean(
                params.taskId || selectedAssignment?.taskId
              )}
              onChange={set('taskId')}
              style={style}
            />
          </label>

          <label
            style={{
              display: 'grid',
              gap: 6,
              fontSize: 13,
            }}
          >
            Assignment ID

            <input
              required
              value={
                params.assignmentId ||
                form.assignmentId ||
                ''
              }
              disabled={Boolean(params.assignmentId)}
              onChange={set('assignmentId')}
              style={style}
            />
          </label>

          <label
            style={{
              display: 'grid',
              gap: 6,
              fontSize: 13,
            }}
          >
            Delivery photo (JPEG/PNG/WebP, max 8 MB)

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setFile(event.target.files?.[0] || null)
              }
              required
            />
          </label>

          <label
            style={{
              display: 'grid',
              gap: 6,
              fontSize: 13,
            }}
          >
            Note

            <input
              value={form.note || ''}
              onChange={set('note')}
              style={style}
            />
          </label>

          <p
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
            }}
          >
            Location permission is required. Avoid photos showing
            beneficiary faces or private information.
          </p>

          <button
            type="submit"
            disabled={busy}
            style={buttonStyle}
          >
            {busy ? 'Uploading…' : 'Upload proof and submit'}
          </button>
        </form>
      )}

      {mode === 'tasks' && (
        <div style={{ display: 'grid', gap: 10 }}>
          {items.map((task) => (
            <article key={task.taskId} style={cardStyle}>
              <strong>{task.title}</strong>

              <p
                style={{
                  color: 'var(--text-secondary)',
                  margin: '6px 0',
                }}
              >
                {task.description}
              </p>

              <p>
                {task.serviceArea} · {task.requiredQuantity}{' '}
                {task.unit}
              </p>

              <button
                onClick={() => claim(task.taskId)}
                disabled={busy}
                style={{
                  ...buttonStyle,
                  marginTop: 10,
                }}
              >
                Claim task
              </button>
            </article>
          ))}

          {items.length === 0 && (
            <p style={{ color: 'var(--text-secondary)' }}>
              No available tasks found.
            </p>
          )}
        </div>
      )}

      {mode === 'assignments' && (
        <div style={{ display: 'grid', gap: 10 }}>
          {items.map((assignment) => (
            <article
              key={`${assignment.taskId}-${assignment.assignmentId}`}
              style={cardStyle}
            >
              <strong>{assignment.taskId}</strong>

              <p>
                Status: {assignment.status} · Quantity:{' '}
                {assignment.quantity}
              </p>

              {assignment.status === 'CLAIMED' && (
                <button
                  onClick={() =>
                    assignmentStatus(assignment, 'PICKED_UP')
                  }
                  disabled={busy}
                  style={buttonStyle}
                >
                  Confirm pickup
                </button>
              )}

              {assignment.status === 'PICKED_UP' && (
                <Link
                  to={`/volunteer/proof/${assignment.assignmentId}`}
                  style={{
                    color: 'var(--primary)',
                    fontWeight: 700,
                  }}
                >
                  Submit delivery proof
                </Link>
              )}
            </article>
          ))}

          {items.length === 0 && (
            <p style={{ color: 'var(--text-secondary)' }}>
              No assignments found.
            </p>
          )}
        </div>
      )}

      {mode === 'organisations' && (
        <div style={{ display: 'grid', gap: 10 }}>
          {items.map((org) => (
            <article
              key={org.organisationId}
              style={cardStyle}
            >
              <strong>{org.name}</strong>

              <p>
                {org.type} · {org.email} · {org.verificationStatus}
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
                  marginTop: 10,
                }}
              >
                {['UNDER_REVIEW', 'VERIFIED', 'REJECTED'].map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() =>
                        verifyOrg(org.organisationId, status)
                      }
                      disabled={busy}
                      style={buttonStyle}
                    >
                      {status.replace('_', ' ')}
                    </button>
                  )
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {['adminProofs', 'shelterProofs'].includes(mode) && (
        <div style={{ display: 'grid', gap: 10 }}>
          {items.map((proof) => (
            <article key={proof.proofId} style={cardStyle}>
              <strong>Proof {proof.proofId}</strong>

              <p>
                Task {proof.taskId} · Assignment{' '}
                {proof.assignmentId} · Volunteer {proof.volunteerId}
              </p>

              <p>
                GPS: {proof.latitude}, {proof.longitude}
              </p>

              {proof.viewUrl && (
                <img
                  src={proof.viewUrl}
                  alt="Volunteer delivery proof"
                  style={{
                    width: '100%',
                    maxWidth: 420,
                    maxHeight: 280,
                    objectFit: 'contain',
                    borderRadius: 8,
                    marginTop: 8,
                  }}
                />
              )}

              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  marginTop: 10,
                }}
              >
                <button
                  disabled={busy}
                  onClick={() =>
                    mode === 'shelterProofs'
                      ? reviewShelter(proof.proofId, 'APPROVED')
                      : reviewProof(proof.proofId, 'APPROVED')
                  }
                  style={buttonStyle}
                >
                  Approve
                </button>

                <button
                  disabled={busy}
                  onClick={() =>
                    mode === 'shelterProofs'
                      ? reviewShelter(proof.proofId, 'REJECTED')
                      : reviewProof(proof.proofId, 'REJECTED')
                  }
                  style={{
                    ...buttonStyle,
                    background: '#b91c1c',
                  }}
                >
                  Reject
                </button>
              </div>
            </article>
          ))}

          {items.length === 0 && (
            <p style={{ color: 'var(--text-secondary)' }}>
              No proofs found.
            </p>
          )}
        </div>
      )}

      {[
        'collectionInventory',
        'shelterInventory',
        'shelterRequests',
        'collectionRequests',
        'dispatches',
        'deliveries',
        'receipt',
        'audit',
      ].includes(mode) && (
        <section
          style={{
            ...cardStyle,
            overflowX: 'auto',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <h2 style={{ fontSize: 17, fontWeight: 750 }}>
              Records
            </h2>

            <button
              onClick={() =>
                load().catch((e) =>
                  setError(e.message || 'Refresh failed.')
                )
              }
              disabled={busy}
              style={{
                ...buttonStyle,
                padding: '7px 11px',
              }}
            >
              Refresh
            </button>
          </div>

          {items.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              No records found.
            </p>
          ) : (
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 13,
              }}
            >
              <thead>
                <tr>
                  {Object.keys(items[0])
                    .slice(0, 8)
                    .map((key) => (
                      <th
                        key={key}
                        style={{
                          textAlign: 'left',
                          padding: 8,
                          borderBottom:
                            '1px solid var(--border-subtle)',
                        }}
                      >
                        {key}
                      </th>
                    ))}
                </tr>
              </thead>

              <tbody>
                {items.map((row, index) => (
                  <tr
                    key={
                      row.requestId ||
                      row.deliveryId ||
                      row.itemId ||
                      row.logId ||
                      index
                    }
                  >
                    {Object.keys(items[0])
                      .slice(0, 8)
                      .map((key) => (
                        <td
                          key={key}
                          style={{
                            padding: 8,
                            borderBottom:
                              '1px solid var(--border-subtle)',
                            maxWidth: 220,
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {typeof row[key] === 'object' &&
                          row[key] !== null
                            ? JSON.stringify(row[key])
                            : String(row[key] ?? '')}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {[
        'volunteerManagement',
        'donations',
        'adminUsers',
        'discrepancies',
      ].includes(mode) && (
        <section style={cardStyle}>
          <p>
            This management view is not backed by a dedicated API
            endpoint in this MVP. No demo records are shown as real
            data.
          </p>
        </section>
      )}
    </div>
  );
}
