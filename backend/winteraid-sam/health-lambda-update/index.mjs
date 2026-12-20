
import { randomUUID } from 'node:crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  QueryCommand,
  ScanCommand,
  TransactWriteCommand
} from '@aws-sdk/lib-dynamodb';
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  GetObjectCommand
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const REGION = process.env.AWS_REGION || 'ap-south-1';

// TEMPORARY HACKATHON DEMO SWITCH.
// Disable before any real-world deployment.
const DEMO_MODE = true;

const ddb = DynamoDBDocumentClient.from(
  new DynamoDBClient({ region: REGION }),
  { marshallOptions: { removeUndefinedValues: true } }
);

const s3 = new S3Client({ region: REGION });

const T = {
  users: process.env.USERS_TABLE || 'WinterAid-Users',
  orgs: process.env.ORGANISATIONS_TABLE || 'WinterAid-Organisations',
  memberships: process.env.MEMBERSHIPS_TABLE || 'WinterAid-Memberships',
  inventory: process.env.INVENTORY_TABLE || 'WinterAid-Inventory',
  requests: process.env.REQUESTS_TABLE || 'WinterAid-Requests',
  allocations: process.env.ALLOCATIONS_TABLE || 'WinterAid-Allocations',
  transactions: process.env.TRANSACTIONS_TABLE || 'WinterAid-InventoryTransactions',
  deliveries: process.env.DELIVERIES_TABLE || 'WinterAid-Deliveries',
  tasks: process.env.TASKS_TABLE || 'WinterAid-Tasks',
  assignments: process.env.ASSIGNMENTS_TABLE || 'WinterAid-TaskAssignments',
  proofs: process.env.PROOFS_TABLE || 'WinterAid-DeliveryProofs',
  audit: process.env.AUDIT_TABLE || 'WinterAid-AuditLogs-v2'
};

const BUCKET =
  process.env.PRIVATE_BUCKET ||
  'winteraid-private-storage-2026-703354832913-ap-south-1-an';

const now = () => new Date().toISOString();
const id = (prefix) => `${prefix}_${randomUUID()}`;

const ok = (statusCode, data) => ({
  statusCode,
  headers: {
    'content-type': 'application/json',
    'cache-control': 'no-store'
  },
  body: JSON.stringify(data)
});

const fail = (statusCode, code, message, extra = {}) =>
  ok(statusCode, { success: false, code, message, ...extra });

const bodyOf = (event) => {
  try {
    return JSON.parse(event.body || '{}');
  } catch {
    throw Object.assign(
      new Error('Request body must be valid JSON.'),
      { statusCode: 400, code: 'INVALID_JSON' }
    );
  }
};

const actorOf = (event) =>
  event?.requestContext?.authorizer?.jwt?.claims || {};

const userIdOf = (event) => actorOf(event).sub;

const clean = (s, min = 1, max = 200) =>
  typeof s === 'string' &&
  s.trim().length >= min &&
  s.trim().length <= max;

const num = (n, min = 0, max = 1000000) =>
  typeof n === 'number' &&
  Number.isFinite(n) &&
  n >= min &&
  n <= max;

const get = async (table, key) =>
  (
    await ddb.send(
      new GetCommand({
        TableName: table,
        Key: key,
        ConsistentRead: true
      })
    )
  ).Item;

const put = async (table, Item, ConditionExpression) =>
  ddb.send(
    new PutCommand({
      TableName: table,
      Item,
      ...(ConditionExpression ? { ConditionExpression } : {})
    })
  );

const query = async (
  table,
  index,
  pk,
  value,
  limit = 50,
  scanForward = false
) =>
  ddb.send(
    new QueryCommand({
      TableName: table,
      ...(index ? { IndexName: index } : {}),
      KeyConditionExpression: '#pk = :v',
      ExpressionAttributeNames: { '#pk': pk },
      ExpressionAttributeValues: { ':v': value },
      Limit: limit,
      ScanIndexForward: scanForward
    })
  );

async function profile(userId) {
  const user = await get(T.users, { userId });
  if (!user) return null;

  const own = await ddb.send(
    new QueryCommand({
      TableName: T.memberships,
      KeyConditionExpression: 'userId = :u',
      ExpressionAttributeValues: { ':u': userId },
      Limit: 50
    })
  );

  const workspaces = [];

  for (const membership of own.Items || []) {
    const org = await get(T.orgs, {
      organisationId: membership.organisationId
    });

    if (org) {
      workspaces.push({
        organisationId: org.organisationId,
        name: org.name,
        type: org.type,
        verificationStatus: org.verificationStatus,
        membershipStatus: membership.status,
        role: membership.role
      });
    }
  }

  return {
    ...user,
    memberships: workspaces
  };
}

async function requireOrg(userId, organisationId, type) {
  if (!clean(organisationId)) {
    throw Object.assign(
      new Error('organisationId is required.'),
      { statusCode: 400, code: 'ORG_REQUIRED' }
    );
  }

  const membership = await get(T.memberships, {
    userId,
    organisationId
  });

  const org = await get(T.orgs, { organisationId });

  const verifiedAccess = Boolean(
    membership &&
    ['ACTIVE', 'VERIFIED'].includes(membership.status) &&
    org &&
    org.verificationStatus === 'VERIFIED'
  );

  const pendingDemoAccess = Boolean(
    DEMO_MODE &&
    membership &&
    membership.status === 'PENDING' &&
    org &&
    [
      'PENDING_EMAIL_VERIFICATION',
      'UNDER_REVIEW'
    ].includes(org.verificationStatus)
  );

  if (!verifiedAccess && !pendingDemoAccess) {
    throw Object.assign(
      new Error(
        'You do not have an active verified membership for this organisation.'
      ),
      { statusCode: 403, code: 'ORG_ACCESS_DENIED' }
    );
  }

  if (type && org.type !== type) {
    throw Object.assign(
      new Error(
        'This operation is not available for this organisation type.'
      ),
      { statusCode: 403, code: 'ORG_TYPE_MISMATCH' }
    );
  }

  return { org, membership };
}

function requireVolunteerProfile(user) {
  const volunteer = user?.volunteerProfile;

  if (!volunteer) {
    throw Object.assign(
      new Error('Register as a volunteer first.'),
      { statusCode: 403, code: 'VOLUNTEER_NOT_REGISTERED' }
    );
  }

  const verifiedVolunteer =
    volunteer.status === 'ACTIVE' &&
    volunteer.phoneVerificationStatus === 'VERIFIED';

  const pendingDemoVolunteer =
    DEMO_MODE &&
    volunteer.status === 'PENDING_VERIFICATION' &&
    volunteer.phoneVerificationStatus === 'PENDING';

  if (!verifiedVolunteer && !pendingDemoVolunteer) {
    throw Object.assign(
      new Error('Volunteer verification is required to use this operation.'),
      { statusCode: 403, code: 'VOLUNTEER_VERIFICATION_REQUIRED' }
    );
  }

  return volunteer;
}

function requireAdmin(
  event,
  allowedRoles = [
    'ADMIN',
    'SUPER_ADMIN',
    'VERIFICATION_ADMIN',
    'OPERATIONS_ADMIN',
    'AUDIT_ADMIN'
  ]
) {
  const claims = actorOf(event);
  const groups = String(claims['cognito:groups'] || '').split(',');

  const groupRole =
    groups.includes('WinterAidSuperAdmins') ||
    groups.includes('SuperAdmin')
      ? 'SUPER_ADMIN'
      : groups.includes('WinterAidAdmins') ||
        groups.includes('WinterAidAdmin') ||
        groups.includes('Admin')
        ? 'ADMIN'
        : '';

  const role = String(
    claims['custom:adminRole'] ||
    claims['custom:role'] ||
    groupRole
  ).toUpperCase();

  if (
    ![
      'ADMIN',
      'SUPER_ADMIN',
      'VERIFICATION_ADMIN',
      'OPERATIONS_ADMIN',
      'AUDIT_ADMIN'
    ].includes(role)
  ) {
    throw Object.assign(
      new Error('Admin access is required.'),
      { statusCode: 403, code: 'ADMIN_REQUIRED' }
    );
  }

  if (!allowedRoles.includes(role)) {
    throw Object.assign(
      new Error('Your administrator level cannot perform this operation.'),
      { statusCode: 403, code: 'ADMIN_PERMISSION_DENIED' }
    );
  }

  return role;
}

async function audit(userId, action, entityType, entityId, details = {}) {
  const timestamp = now();
  const eventId = id('evt');

  await put(T.audit, {
    logDate: timestamp.slice(0, 10),
    createdAtEventId: `${timestamp}#${eventId}`,
    actorId: userId,
    action,
    entityType,
    entityId,
    details,
    createdAt: timestamp
  });
}

async function listOrgInventory(orgId) {
  const result = await ddb.send(
    new QueryCommand({
      TableName: T.inventory,
      KeyConditionExpression: 'organisationId = :o',
      ExpressionAttributeValues: { ':o': orgId },
      Limit: 100
    })
  );

  return result.Items || [];
}

async function listAllocatableRequests() {
  const statuses = ['PENDING', 'PARTIALLY_ALLOCATED'];

  const results = await Promise.all(
    statuses.map((status) =>
      query(
        T.requests,
        'PendingRequestsIndex',
        'status',
        status,
        100,
        false
      )
    )
  );

  const requests = results.flatMap((result) => result.Items || []);

  requests.sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  );

  return requests;
}

async function route(event) {
  const method =
    event.requestContext?.http?.method || event.httpMethod;

  const path = event.rawPath || event.path || '';
  const userId = userIdOf(event);

  const body = ['POST', 'PUT', 'PATCH'].includes(method)
    ? bodyOf(event)
    : {};

  const qs = event.queryStringParameters || {};

  // Health is the only public endpoint.
  if (method === 'GET' && path === '/health') {
    return ok(200, {
      success: true,
      service: 'WinterAid API',
      timestamp: now()
    });
  }

  if (!userId) {
    return fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  }

  // PERSONAL PROFILE

  if (method === 'GET' && path === '/api/v1/me') {
    const user = await profile(userId);

    return user
      ? ok(200, { success: true, user })
      : fail(
          404,
          'PROFILE_NOT_FOUND',
          'Complete your WinterAid profile first.'
        );
  }

  if (method === 'POST' && path === '/api/v1/users') {
    if (!clean(body.fullName, 2, 100)) {
      return fail(
        400,
        'INVALID_NAME',
        'Full name must be 2–100 characters.'
      );
    }

    const timestamp = now();

    const user = {
      userId,
      fullName: body.fullName.trim(),
      accountStatus: 'ACTIVE',
      createdAt: timestamp,
      updatedAt: timestamp
    };

    try {
      await put(
        T.users,
        user,
        'attribute_not_exists(userId)'
      );
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return fail(
          409,
          'PROFILE_ALREADY_EXISTS',
          'Your personal profile already exists.'
        );
      }
      throw error;
    }

    await audit(userId, 'USER_PROFILE_CREATED', 'USER', userId);

    return ok(201, { success: true, user });
  }

  // VOLUNTEER REGISTRATION

  if (method === 'POST' && path === '/api/v1/volunteers') {
    const phone = String(body.phoneNumber || '').trim();

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      return fail(
        400,
        'INVALID_PHONE_NUMBER',
        'Use international phone format, for example +919876543210.'
      );
    }

    if (!num(body.carryingCapacityKg, 0.1, 1000)) {
      return fail(
        400,
        'INVALID_CAPACITY',
        'Capacity must be between 0.1 and 1000 kg.'
      );
    }

    if (
      !['WALKING', 'BICYCLE', 'MOTORCYCLE', 'CAR', 'OTHER'].includes(
        body.transportMode
      )
    ) {
      return fail(
        400,
        'INVALID_TRANSPORT_MODE',
        'Select a valid transport mode.'
      );
    }

    if (!clean(body.serviceArea, 2, 100)) {
      return fail(
        400,
        'INVALID_SERVICE_AREA',
        'Service area must be 2–100 characters.'
      );
    }

    const existingUser = await get(T.users, { userId });

    if (!existingUser) {
      return fail(
        409,
        'PROFILE_REQUIRED',
        'Complete your personal WinterAid profile before volunteer registration.'
      );
    }

    const timestamp = now();

    const volunteerProfile = {
      phoneNumber: phone,
      phoneVerificationStatus: 'PENDING',
      status: 'PENDING_VERIFICATION',
      carryingCapacityKg: body.carryingCapacityKg,
      transportMode: body.transportMode,
      serviceArea: body.serviceArea.trim(),
      createdAt: timestamp
    };

    try {
      await ddb.send(
        new UpdateCommand({
          TableName: T.users,
          Key: { userId },
          UpdateExpression:
            'SET volunteerProfile = :v, updatedAt = :t',
          ConditionExpression:
            'attribute_exists(userId) AND attribute_not_exists(volunteerProfile)',
          ExpressionAttributeValues: {
            ':v': volunteerProfile,
            ':t': timestamp
          }
        })
      );
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return fail(
          409,
          'VOLUNTEER_ALREADY_REGISTERED',
          'A volunteer profile already exists.'
        );
      }
      throw error;
    }

    await audit(userId, 'VOLUNTEER_REGISTERED', 'USER', userId);

    return ok(201, {
      success: true,
      volunteer: volunteerProfile,
      message: 'Registration saved. Phone verification is pending.'
    });
  }

  if (method === 'GET' && path === '/api/v1/workspaces') {
    const user = await profile(userId);

    return ok(200, {
      success: true,
      workspaces: [
        {
          type: 'VOLUNTEER',
          status: user?.volunteerProfile?.status || 'NOT_REGISTERED'
        },
        ...(user?.memberships || [])
      ]
    });
  }

  // ORGANISATION REGISTRATION

  if (method === 'POST' && path === '/api/v1/organisations') {
    if (
      !clean(body.name, 2, 120) ||
      !['SHELTER', 'COLLECTION_CENTRE'].includes(body.type) ||
      !clean(body.email, 5, 254) ||
      !clean(body.address, 5, 300) ||
      !clean(body.city, 2, 100)
    ) {
      return fail(
        400,
        'INVALID_ORGANISATION',
        'Provide organisation name, type, email, address and city.'
      );
    }

    const personalProfile = await get(T.users, { userId });

    if (!personalProfile) {
      return fail(
        409,
        'PROFILE_REQUIRED',
        'Complete your personal WinterAid profile before registering an organisation.'
      );
    }

    const timestamp = now();
    const organisationId = id('org');

    const org = {
      organisationId,
      name: body.name.trim(),
      type: body.type,
      email: body.email.trim().toLowerCase(),
      address: body.address.trim(),
      city: body.city.trim(),
      ...(clean(body.registrationNumber, 1, 80)
        ? { registrationNumber: body.registrationNumber.trim() }
        : {}),
      verificationStatus: 'PENDING_EMAIL_VERIFICATION',
      createdBy: userId,
      createdAt: timestamp,
      updatedAt: timestamp
    };

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Put: {
                TableName: T.orgs,
                Item: org,
                ConditionExpression:
                  'attribute_not_exists(organisationId)'
              }
            },
            {
              Put: {
                TableName: T.memberships,
                Item: {
                  userId,
                  organisationId,
                  role: 'OWNER',
                  status: 'PENDING',
                  createdAt: timestamp
                },
                ConditionExpression:
                  'attribute_not_exists(userId) AND attribute_not_exists(organisationId)'
              }
            }
          ]
        })
      );
    } catch (error) {
      if (
        error.name === 'TransactionCanceledException' ||
        error.name === 'ConditionalCheckFailedException'
      ) {
        return fail(
          409,
          'ORGANISATION_REGISTRATION_CONFLICT',
          'The organisation could not be registered because a conflicting record already exists. Refresh and try again.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'ORGANISATION_REGISTERED',
      'ORGANISATION',
      organisationId
    );

    return ok(201, {
      success: true,
      organisation: org,
      message:
        'Organisation submitted. Email verification and admin review are not yet automated in this MVP.'
    });
  }

  // INVENTORY

  if (method === 'GET' && path === '/api/v1/inventory') {
    await requireOrg(
      userId,
      qs.organisationId,
      qs.type === 'SHELTER'
        ? 'SHELTER'
        : qs.type === 'COLLECTION_CENTRE'
          ? 'COLLECTION_CENTRE'
          : null
    );

    return ok(200, {
      success: true,
      items: await listOrgInventory(qs.organisationId)
    });
  }

  if (method === 'POST' && path === '/api/v1/inventory') {
    const { org } = await requireOrg(userId, body.organisationId);

    if (
      !clean(body.itemName, 2, 100) ||
      !num(body.quantity, 0, 100000)
    ) {
      return fail(
        400,
        'INVALID_INVENTORY_ITEM',
        'Provide itemName and a non-negative quantity.'
      );
    }

    const itemId = clean(body.itemId, 1, 80)
      ? body.itemId
      : id('item');

    const timestamp = now();

    const item = {
      organisationId: org.organisationId,
      itemId,
      itemName: body.itemName.trim(),
      category: clean(body.category, 1, 60)
        ? body.category
        : 'GENERAL',
      unit: clean(body.unit, 1, 20)
        ? body.unit
        : 'pieces',
      availableQuantity: body.quantity,
      updatedAt: timestamp,
      createdAt: timestamp
    };

    await put(
      T.inventory,
      item,
      'attribute_not_exists(organisationId) AND attribute_not_exists(itemId)'
    );

    await audit(
      userId,
      'INVENTORY_ITEM_CREATED',
      'INVENTORY',
      `${org.organisationId}/${itemId}`
    );

    return ok(201, { success: true, item });
  }

  if (method === 'PATCH' && path === '/api/v1/inventory/adjust') {
    const { org } = await requireOrg(userId, body.organisationId);

    if (
      !clean(body.itemId) ||
      !num(body.delta, -100000, 100000) ||
      body.delta === 0
    ) {
      return fail(
        400,
        'INVALID_ADJUSTMENT',
        'Provide itemId and a non-zero quantity delta.'
      );
    }

    const timestamp = now();

    try {
      const result = await ddb.send(
        new UpdateCommand({
          TableName: T.inventory,
          Key: {
            organisationId: org.organisationId,
            itemId: body.itemId
          },
          UpdateExpression:
            'SET availableQuantity = availableQuantity + :d, updatedAt = :t',
          ConditionExpression:
            'attribute_exists(itemId) AND availableQuantity + :d >= :zero',
          ExpressionAttributeValues: {
            ':d': body.delta,
            ':t': timestamp,
            ':zero': 0
          },
          ReturnValues: 'ALL_NEW'
        })
      );

      await audit(
        userId,
        'INVENTORY_ADJUSTED',
        'INVENTORY',
        `${org.organisationId}/${body.itemId}`,
        { delta: body.delta }
      );

      return ok(200, {
        success: true,
        item: result.Attributes
      });
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return fail(
          409,
          'INSUFFICIENT_STOCK',
          'Item does not exist or adjustment would make stock negative.'
        );
      }
      throw error;
    }
  }

  // SUPPLY REQUESTS

  if (method === 'POST' && path === '/api/v1/requests') {
    const { org } = await requireOrg(
      userId,
      body.shelterId,
      'SHELTER'
    );

    if (
      !clean(body.itemName, 2, 100) ||
      !num(body.quantity, 1, 100000)
    ) {
      return fail(
        400,
        'INVALID_REQUEST',
        'Provide itemName and quantity greater than zero.'
      );
    }

    const timestamp = now();
    const requestId = id('req');

    const item = {
      requestId,
      shelterId: org.organisationId,
      itemName: body.itemName.trim(),
      quantity: body.quantity,
      allocatedQuantity: 0,
      receivedQuantity: 0,
      status: 'PENDING',
      receiptStatus: 'NOT_RECEIVED',
      notes: clean(body.notes, 1, 500) ? body.notes : '',
      createdBy: userId,
      createdAt: timestamp,
      updatedAt: timestamp
    };

    await put(
      T.requests,
      item,
      'attribute_not_exists(requestId)'
    );

    await audit(
      userId,
      'SHELTER_REQUEST_CREATED',
      'REQUEST',
      requestId
    );

    return ok(201, { success: true, request: item });
  }

  if (method === 'GET' && path === '/api/v1/requests') {
    if (qs.shelterId) {
      await requireOrg(userId, qs.shelterId, 'SHELTER');

      const result = await query(
        T.requests,
        'ShelterRequestsIndex',
        'shelterId',
        qs.shelterId,
        100,
        false
      );

      return ok(200, {
        success: true,
        requests: result.Items || []
      });
    }

    if (qs.collectionCentreId) {
      await requireOrg(
        userId,
        qs.collectionCentreId,
        'COLLECTION_CENTRE'
      );

      return ok(200, {
        success: true,
        requests: await listAllocatableRequests()
      });
    }

    return fail(
      400,
      'ORGANISATION_REQUIRED',
      'Provide shelterId or collectionCentreId.'
    );
  }

  // ALLOCATIONS

  if (method === 'POST' && path === '/api/v1/allocations') {
    const { org } = await requireOrg(
      userId,
      body.collectionCentreId,
      'COLLECTION_CENTRE'
    );

    if (
      !clean(body.requestId) ||
      !clean(body.itemId) ||
      !num(body.quantity, 1, 100000)
    ) {
      return fail(
        400,
        'INVALID_ALLOCATION',
        'Provide requestId, itemId and quantity.'
      );
    }

    const request = await get(T.requests, {
      requestId: body.requestId
    });

    if (
      !request ||
      !['PENDING', 'PARTIALLY_ALLOCATED'].includes(request.status)
    ) {
      return fail(
        404,
        'REQUEST_NOT_ALLOCATABLE',
        'Request is missing or no longer allocatable.'
      );
    }

    const inventory = await get(T.inventory, {
      organisationId: org.organisationId,
      itemId: body.itemId
    });

    if (
      !inventory ||
      String(inventory.itemName).toLowerCase() !==
        String(request.itemName).toLowerCase()
    ) {
      return fail(
        400,
        'ITEM_MISMATCH',
        'Inventory item does not match the requested item.'
      );
    }

    const remaining =
      request.quantity - (request.allocatedQuantity || 0);

    if (body.quantity > remaining) {
      return fail(
        400,
        'OVER_ALLOCATION',
        'Allocation exceeds the remaining requested quantity.'
      );
    }

    if (inventory.availableQuantity < body.quantity) {
      return fail(
        409,
        'INSUFFICIENT_STOCK',
        'Collection centre does not have enough available stock.'
      );
    }

    const timestamp = now();
    const allocationId = id('alloc');

    const allocation = {
      requestId: request.requestId,
      allocationId,
      collectionCentreId: org.organisationId,
      shelterId: request.shelterId,
      itemId: body.itemId,
      itemName: inventory.itemName,
      quantity: body.quantity,
      status: 'ALLOCATED',
      createdAt: timestamp,
      createdBy: userId
    };

    const nextAllocated =
      (request.allocatedQuantity || 0) + body.quantity;

    const nextStatus =
      nextAllocated >= request.quantity
        ? 'ALLOCATED'
        : 'PARTIALLY_ALLOCATED';

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Update: {
                TableName: T.inventory,
                Key: {
                  organisationId: org.organisationId,
                  itemId: body.itemId
                },
                UpdateExpression:
                  'SET availableQuantity = availableQuantity - :q, updatedAt = :t',
                ConditionExpression: 'availableQuantity >= :q',
                ExpressionAttributeValues: {
                  ':q': body.quantity,
                  ':t': timestamp
                }
              }
            },
            {
              Update: {
                TableName: T.requests,
                Key: { requestId: request.requestId },
                UpdateExpression:
                  'SET allocatedQuantity = :a, #s = :s, updatedAt = :t',
                ConditionExpression: 'allocatedQuantity = :old',
                ExpressionAttributeNames: {
                  '#s': 'status'
                },
                ExpressionAttributeValues: {
                  ':a': nextAllocated,
                  ':s': nextStatus,
                  ':t': timestamp,
                  ':old': request.allocatedQuantity || 0
                }
              }
            },
            {
              Put: {
                TableName: T.allocations,
                Item: allocation,
                ConditionExpression:
                  'attribute_not_exists(requestId) AND attribute_not_exists(allocationId)'
              }
            },
            {
              Put: {
                TableName: T.transactions,
                Item: {
                  organisationId: org.organisationId,
                  transactionId: id('txn'),
                  itemId: body.itemId,
                  type: 'ALLOCATION',
                  quantity: -body.quantity,
                  referenceId: allocationId,
                  createdAt: timestamp,
                  createdBy: userId
                }
              }
            }
          ]
        })
      );
    } catch (error) {
      if (error.name === 'TransactionCanceledException') {
        return fail(
          409,
          'ALLOCATION_CONFLICT',
          'Stock or request changed. Refresh and retry.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'SUPPLIES_ALLOCATED',
      'ALLOCATION',
      allocationId,
      { quantity: body.quantity }
    );

    return ok(201, {
      success: true,
      allocation
    });
  }

  // DELIVERIES

  if (method === 'GET' && path === '/api/v1/deliveries') {
    if (qs.shelterId) {
      await requireOrg(userId, qs.shelterId, 'SHELTER');

      const result = await query(
        T.deliveries,
        'ShelterDeliveriesIndex',
        'shelterId',
        qs.shelterId,
        100,
        false
      );

      return ok(200, {
        success: true,
        deliveries: result.Items || []
      });
    }

    if (qs.collectionCentreId) {
      await requireOrg(
        userId,
        qs.collectionCentreId,
        'COLLECTION_CENTRE'
      );

      const result = await query(
        T.deliveries,
        'CollectionCentreDeliveriesIndex',
        'collectionCentreId',
        qs.collectionCentreId,
        100,
        false
      );

      return ok(200, {
        success: true,
        deliveries: result.Items || []
      });
    }

    return fail(
      400,
      'ORGANISATION_REQUIRED',
      'Provide shelterId or collectionCentreId.'
    );
  }

  if (
    method === 'POST' &&
    path === '/api/v1/deliveries/dispatch'
  ) {
    const { org } = await requireOrg(
      userId,
      body.collectionCentreId,
      'COLLECTION_CENTRE'
    );

    if (
      !clean(body.requestId) ||
      !clean(body.allocationId) ||
      !num(body.quantity, 1, 100000)
    ) {
      return fail(
        400,
        'INVALID_DISPATCH',
        'Provide requestId, allocationId and quantity.'
      );
    }

    const allocation = await get(T.allocations, {
      requestId: body.requestId,
      allocationId: body.allocationId
    });

    if (
      !allocation ||
      allocation.collectionCentreId !== org.organisationId ||
      !['ALLOCATED', 'PARTIALLY_DISPATCHED'].includes(
        allocation.status
      )
    ) {
      return fail(
        404,
        'ALLOCATION_NOT_FOUND',
        'Allocation is unavailable.'
      );
    }

    const remaining =
      allocation.quantity - (allocation.dispatchedQuantity || 0);

    if (body.quantity > remaining) {
      return fail(
        400,
        'DISPATCH_EXCEEDS_ALLOCATION',
        'Dispatch quantity exceeds allocation balance.'
      );
    }

    const timestamp = now();
    const deliveryId = id('del');
    const previousDispatched = allocation.dispatchedQuantity || 0;

    const delivery = {
      deliveryId,
      requestId: body.requestId,
      allocationId: body.allocationId,
      collectionCentreId: org.organisationId,
      shelterId: allocation.shelterId,
      itemId: allocation.itemId,
      itemName: allocation.itemName,
      dispatchedQuantity: body.quantity,
      receivedQuantity: 0,
      status: 'IN_TRANSIT',
      createdAt: timestamp,
      createdBy: userId
    };

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Put: {
                TableName: T.deliveries,
                Item: delivery,
                ConditionExpression:
                  'attribute_not_exists(deliveryId)'
              }
            },
            {
              Update: {
                TableName: T.allocations,
                Key: {
                  requestId: body.requestId,
                  allocationId: body.allocationId
                },
                UpdateExpression:
                  'SET dispatchedQuantity = :next, #s = :s',
                ConditionExpression:
                  previousDispatched === 0
                    ? 'attribute_not_exists(dispatchedQuantity)'
                    : 'dispatchedQuantity = :old',
                ExpressionAttributeNames: {
                  '#s': 'status'
                },
                ExpressionAttributeValues: {
                  ':next': previousDispatched + body.quantity,
                  ':s':
                    body.quantity === remaining
                      ? 'DISPATCHED'
                      : 'PARTIALLY_DISPATCHED',
                  ...(previousDispatched === 0
                    ? {}
                    : { ':old': previousDispatched })
                }
              }
            }
          ]
        })
      );
    } catch (error) {
      if (error.name === 'TransactionCanceledException') {
        return fail(
          409,
          'DISPATCH_CONFLICT',
          'Allocation changed while dispatching. Refresh and retry.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'DELIVERY_DISPATCHED',
      'DELIVERY',
      deliveryId
    );

    return ok(201, {
      success: true,
      delivery
    });
  }

  // SHELTER RECEIPT CONFIRMATION
  // Updates delivery, shelter inventory and parent request atomically.

  if (
    method === 'POST' &&
    path === '/api/v1/deliveries/receipt'
  ) {
    if (!clean(body.deliveryId)) {
      return fail(
        400,
        'INVALID_DELIVERY_ID',
        'Provide a valid deliveryId.'
      );
    }

    const delivery = await get(T.deliveries, {
      deliveryId: body.deliveryId
    });

    if (!delivery) {
      return fail(
        404,
        'DELIVERY_NOT_FOUND',
        'Delivery not found.'
      );
    }

    await requireOrg(
      userId,
      delivery.shelterId,
      'SHELTER'
    );

    if (
      !num(body.receivedQuantity, 0, delivery.dispatchedQuantity) ||
      !clean(body.condition, 2, 30)
    ) {
      return fail(
        400,
        'INVALID_RECEIPT',
        'Provide receivedQuantity within dispatched quantity and condition.'
      );
    }

    const request = await get(T.requests, {
      requestId: delivery.requestId
    });

    if (
      !request ||
      request.shelterId !== delivery.shelterId
    ) {
      return fail(
        409,
        'REQUEST_NOT_FOUND',
        'The delivery does not have a valid matching shelter request.'
      );
    }

    const previousReceived = request.receivedQuantity || 0;
    const nextReceived = previousReceived + body.receivedQuantity;

    if (nextReceived > request.quantity) {
      return fail(
        409,
        'RECEIPT_EXCEEDS_REQUEST',
        'Total received quantity would exceed the original supply request.'
      );
    }

    const timestamp = now();

    const nextReceiptStatus =
      nextReceived >= request.quantity
        ? 'RECEIVED'
        : 'PARTIALLY_RECEIVED';

    const transactionItems = [
      {
        Update: {
          TableName: T.deliveries,
          Key: { deliveryId: delivery.deliveryId },
          UpdateExpression:
            'SET receivedQuantity = :q, discrepancyQuantity = :d, #s = :s, receivedAt = :t, receivedBy = :u, condition = :c',
          ConditionExpression: '#s = :inTransit',
          ExpressionAttributeNames: {
            '#s': 'status'
          },
          ExpressionAttributeValues: {
            ':q': body.receivedQuantity,
            ':d':
              delivery.dispatchedQuantity - body.receivedQuantity,
            ':s':
              body.receivedQuantity === delivery.dispatchedQuantity
                ? 'RECEIVED'
                : 'RECEIVED_WITH_DISCREPANCY',
            ':t': timestamp,
            ':u': userId,
            ':c': body.condition,
            ':inTransit': 'IN_TRANSIT'
          }
        }
      },
      {
        Update: {
          TableName: T.requests,
          Key: { requestId: request.requestId },
          UpdateExpression:
            'SET receivedQuantity = :next, receiptStatus = :rs, updatedAt = :t',
          ConditionExpression:
            'receivedQuantity = :old AND attribute_exists(requestId)',
          ExpressionAttributeValues: {
            ':next': nextReceived,
            ':old': previousReceived,
            ':rs': nextReceiptStatus,
            ':t': timestamp
          }
        }
      }
    ];

    if (body.receivedQuantity > 0) {
      transactionItems.push({
        Update: {
          TableName: T.inventory,
          Key: {
            organisationId: delivery.shelterId,
            itemId: delivery.itemId
          },
          UpdateExpression:
            'SET itemName = :n, availableQuantity = if_not_exists(availableQuantity, :z) + :q, updatedAt = :t',
          ExpressionAttributeValues: {
            ':n': delivery.itemName,
            ':z': 0,
            ':q': body.receivedQuantity,
            ':t': timestamp
          }
        }
      });
    }

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: transactionItems
        })
      );
    } catch (error) {
      if (error.name === 'TransactionCanceledException') {
        return fail(
          409,
          'RECEIPT_CONFLICT',
          'Delivery or request changed while recording receipt. Refresh and retry.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'SHELTER_RECEIPT_CONFIRMED',
      'DELIVERY',
      delivery.deliveryId,
      {
        receivedQuantity: body.receivedQuantity,
        requestId: request.requestId,
        receiptStatus: nextReceiptStatus
      }
    );

    return ok(200, {
      success: true,
      receivedQuantity: body.receivedQuantity,
      totalReceivedQuantity: nextReceived,
      receiptStatus: nextReceiptStatus,
      discrepancyQuantity:
        delivery.dispatchedQuantity - body.receivedQuantity
    });
  }

  // LAST-MILE TASKS

  if (method === 'POST' && path === '/api/v1/tasks') {
    const { org } = await requireOrg(
      userId,
      body.shelterId,
      'SHELTER'
    );

    if (
      !clean(body.title, 3, 120) ||
      !clean(body.serviceArea, 2, 100) ||
      !num(body.requiredQuantity, 1, 10000) ||
      !clean(body.unit, 1, 20)
    ) {
      return fail(
        400,
        'INVALID_TASK',
        'Provide title, serviceArea, requiredQuantity and unit.'
      );
    }

    const timestamp = now();
    const taskId = id('task');

    const task = {
      taskId,
      shelterId: org.organisationId,
      title: body.title.trim(),
      description: clean(body.description, 1, 1000)
        ? body.description.trim()
        : '',
      serviceArea: body.serviceArea.trim(),
      requiredQuantity: body.requiredQuantity,
      unit: body.unit.trim(),
      status: 'AVAILABLE',
      statusCreatedAt: `AVAILABLE#${timestamp}`,
      claimedQuantity: 0,
      createdAt: timestamp,
      createdBy: userId
    };

    await put(
      T.tasks,
      task,
      'attribute_not_exists(taskId)'
    );

    await audit(
      userId,
      'VOLUNTEER_TASK_CREATED',
      'TASK',
      taskId
    );

    return ok(201, { success: true, task });
  }

  if (method === 'GET' && path === '/api/v1/tasks') {
    const user = await get(T.users, { userId });
    const volunteer = requireVolunteerProfile(user);

    const result = await ddb.send(
      new QueryCommand({
        TableName: T.tasks,
        IndexName: 'AvailableTasksIndex',
        KeyConditionExpression:
          '#area = :area AND begins_with(#statusKey, :prefix)',
        ExpressionAttributeNames: {
          '#area': 'serviceArea',
          '#statusKey': 'statusCreatedAt'
        },
        ExpressionAttributeValues: {
          ':area': volunteer.serviceArea,
          ':prefix': 'AVAILABLE#'
        },
        Limit: 100,
        ScanIndexForward: false
      })
    );

    return ok(200, {
      success: true,
      tasks: result.Items || []
    });
  }

  if (method === 'POST' && path === '/api/v1/tasks/claim') {
    if (!clean(body.taskId)) {
      return fail(
        400,
        'TASK_ID_REQUIRED',
        'Provide a valid taskId.'
      );
    }

    const user = await get(T.users, { userId });
    const volunteer = requireVolunteerProfile(user);

    const task = await get(T.tasks, {
      taskId: body.taskId
    });

    if (!task || task.status !== 'AVAILABLE') {
      return fail(
        409,
        'TASK_UNAVAILABLE',
        'Task is no longer available.'
      );
    }

    if (
      String(task.serviceArea).toLowerCase() !==
      String(volunteer.serviceArea).toLowerCase()
    ) {
      return fail(
        403,
        'OUTSIDE_SERVICE_AREA',
        'Task is outside your service area.'
      );
    }

    const quantity = task.requiredQuantity;

    // Carrying capacity is compared only for tasks measured in kg.
    if (
      String(task.unit).toLowerCase() === 'kg' &&
      !num(quantity, 1, volunteer.carryingCapacityKg)
    ) {
      return fail(
        400,
        'CAPACITY_EXCEEDED',
        'Your carrying capacity is insufficient for this entire task.'
      );
    }

    if (
      body.quantity !== undefined &&
      Number(body.quantity) !== quantity
    ) {
      return fail(
        400,
        'PARTIAL_CLAIM_NOT_SUPPORTED',
        'Partial task claims are not supported in this MVP.'
      );
    }

    const timestamp = now();
    const assignmentId = id('asgn');

    const assignment = {
      taskId: task.taskId,
      assignmentId,
      volunteerId: userId,
      quantity,
      status: 'CLAIMED',
      createdAt: timestamp
    };

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Put: {
                TableName: T.assignments,
                Item: assignment,
                ConditionExpression:
                  'attribute_not_exists(taskId) AND attribute_not_exists(assignmentId)'
              }
            },
            {
              Update: {
                TableName: T.tasks,
                Key: { taskId: task.taskId },
                UpdateExpression:
                  'SET #s = :claimed, statusCreatedAt = :idx, claimedBy = :u',
                ConditionExpression: '#s = :available',
                ExpressionAttributeNames: {
                  '#s': 'status'
                },
                ExpressionAttributeValues: {
                  ':claimed': 'CLAIMED',
                  ':available': 'AVAILABLE',
                  ':idx': `CLAIMED#${timestamp}`,
                  ':u': userId
                }
              }
            }
          ]
        })
      );
    } catch (error) {
      if (error.name === 'TransactionCanceledException') {
        return fail(
          409,
          'TASK_ALREADY_CLAIMED',
          'Another volunteer claimed this task first.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'TASK_CLAIMED',
      'TASK',
      task.taskId
    );

    return ok(201, {
      success: true,
      assignment
    });
  }

  // VOLUNTEER ASSIGNMENTS

  if (method === 'GET' && path === '/api/v1/assignments') {
    const result = await query(
      T.assignments,
      'VolunteerAssignmentsIndex',
      'volunteerId',
      userId,
      100
    );

    return ok(200, {
      success: true,
      assignments: result.Items || []
    });
  }

  if (
    method === 'PATCH' &&
    path === '/api/v1/assignments/status'
  ) {
    if (!clean(body.taskId) || !clean(body.assignmentId)) {
      return fail(
        400,
        'ASSIGNMENT_ID_REQUIRED',
        'Provide taskId and assignmentId.'
      );
    }

    const assignment = await get(T.assignments, {
      taskId: body.taskId,
      assignmentId: body.assignmentId
    });

    if (!assignment || assignment.volunteerId !== userId) {
      return fail(
        404,
        'ASSIGNMENT_NOT_FOUND',
        'Assignment not found.'
      );
    }

    const allowed = {
      PICKED_UP: ['CLAIMED']
    };

    if (!allowed[body.status]?.includes(assignment.status)) {
      return fail(
        409,
        'INVALID_ASSIGNMENT_TRANSITION',
        'Assignment cannot move to this status. Delivery requires proof submission and approval.'
      );
    }

    try {
      await ddb.send(
        new UpdateCommand({
          TableName: T.assignments,
          Key: {
            taskId: body.taskId,
            assignmentId: body.assignmentId
          },
          UpdateExpression:
            'SET #s = :s, updatedAt = :t',
          ConditionExpression: '#s = :old',
          ExpressionAttributeNames: {
            '#s': 'status'
          },
          ExpressionAttributeValues: {
            ':s': body.status,
            ':old': assignment.status,
            ':t': now()
          }
        })
      );
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return fail(
          409,
          'ASSIGNMENT_STATUS_CONFLICT',
          'Assignment status changed. Refresh and try again.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      `ASSIGNMENT_${body.status}`,
      'ASSIGNMENT',
      body.assignmentId
    );

    return ok(200, {
      success: true,
      status: body.status
    });
  }

  // SHELTER PROOF REVIEW

  if (method === 'GET' && path === '/api/v1/proofs') {
    await requireOrg(
      userId,
      qs.shelterId,
      'SHELTER'
    );

    const pending = await query(
      T.proofs,
      'ProofReviewStatusIndex',
      'reviewStatus',
      'PENDING',
      100
    );

    const visible = [];

    for (const proof of pending.Items || []) {
      const task = await get(T.tasks, {
        taskId: proof.taskId
      });

      if (task?.shelterId === qs.shelterId) {
        visible.push({
          ...proof,
          viewUrl: await getSignedUrl(
            s3,
            new GetObjectCommand({
              Bucket: BUCKET,
              Key: proof.objectKey
            }),
            { expiresIn: 300 }
          )
        });
      }
    }

    return ok(200, {
      success: true,
      proofs: visible
    });
  }

  if (method === 'PATCH' && path === '/api/v1/proofs/review') {
    if (
      !clean(body.proofId) ||
      !['APPROVED', 'REJECTED'].includes(body.reviewStatus)
    ) {
      return fail(
        400,
        'INVALID_REVIEW',
        'Provide proofId and APPROVED or REJECTED.'
      );
    }

    const proof = await get(T.proofs, {
      proofId: body.proofId
    });

    if (!proof) {
      return fail(
        404,
        'PROOF_NOT_FOUND',
        'Proof not found.'
      );
    }

    const task = await get(T.tasks, {
      taskId: proof.taskId
    });

    if (!task) {
      return fail(
        404,
        'TASK_NOT_FOUND',
        'Task not found.'
      );
    }

    await requireOrg(
      userId,
      task.shelterId,
      'SHELTER'
    );

    const timestamp = now();

    const reviewItems = [
      {
        Update: {
          TableName: T.proofs,
          Key: { proofId: proof.proofId },
          UpdateExpression:
            'SET reviewStatus = :s, reviewedBy = :u, reviewedAt = :t, reviewNote = :n',
          ConditionExpression: 'reviewStatus = :pending',
          ExpressionAttributeValues: {
            ':s': body.reviewStatus,
            ':u': userId,
            ':t': timestamp,
            ':n': clean(body.reviewNote, 1, 500)
              ? body.reviewNote
              : '',
            ':pending': 'PENDING'
          }
        }
      },
      {
        Update: {
          TableName: T.assignments,
          Key: {
            taskId: proof.taskId,
            assignmentId: proof.assignmentId
          },
          UpdateExpression:
            'SET #s = :next, updatedAt = :t',
          ConditionExpression: '#s = :submitted',
          ExpressionAttributeNames: {
            '#s': 'status'
          },
          ExpressionAttributeValues: {
            ':next':
              body.reviewStatus === 'APPROVED'
                ? 'DELIVERED'
                : 'PICKED_UP',
            ':submitted': 'PROOF_SUBMITTED',
            ':t': timestamp
          }
        }
      }
    ];

    if (body.reviewStatus === 'APPROVED') {
      reviewItems.push({
        Update: {
          TableName: T.tasks,
          Key: { taskId: proof.taskId },
          UpdateExpression:
            'SET #s = :done, statusCreatedAt = :idx, completedAt = :t',
          ConditionExpression: '#s = :claimed',
          ExpressionAttributeNames: {
            '#s': 'status'
          },
          ExpressionAttributeValues: {
            ':done': 'COMPLETED',
            ':claimed': 'CLAIMED',
            ':idx': `COMPLETED#${timestamp}`,
            ':t': timestamp
          }
        }
      });
    }

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: reviewItems
        })
      );
    } catch (error) {
      if (error.name === 'TransactionCanceledException') {
        return fail(
          409,
          'PROOF_ALREADY_REVIEWED',
          'Proof, assignment or task has already changed.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'SHELTER_DELIVERY_PROOF_REVIEWED',
      'PROOF',
      proof.proofId,
      { status: body.reviewStatus }
    );

    return ok(200, { success: true });
  }

  // PROOF UPLOAD

  if (
    method === 'POST' &&
    path === '/api/v1/proofs/upload-url'
  ) {
    if (!clean(body.taskId) || !clean(body.assignmentId)) {
      return fail(
        400,
        'ASSIGNMENT_ID_REQUIRED',
        'Provide taskId and assignmentId.'
      );
    }

    const assignment = await get(T.assignments, {
      taskId: body.taskId,
      assignmentId: body.assignmentId
    });

    if (
      !assignment ||
      assignment.volunteerId !== userId ||
      assignment.status !== 'PICKED_UP'
    ) {
      return fail(
        403,
        'PROOF_NOT_ALLOWED',
        'Only the assigned volunteer can submit proof after pickup.'
      );
    }

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        body.contentType
      ) ||
      !num(body.sizeBytes, 1, 8 * 1024 * 1024)
    ) {
      return fail(
        400,
        'INVALID_UPLOAD',
        'Proof must be a JPEG, PNG or WebP image up to 8 MB.'
      );
    }

    const proofId = id('proof');

    const key =
      `delivery-proofs/${assignment.taskId}/` +
      `${assignment.assignmentId}/${proofId}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: body.contentType,
      ServerSideEncryption: 'AES256'
    });

    const uploadUrl = await getSignedUrl(
      s3,
      command,
      { expiresIn: 300 }
    );

    return ok(200, {
      success: true,
      proofId,
      bucket: BUCKET,
      key,
      uploadUrl,
      expiresIn: 300
    });
  }

  if (method === 'POST' && path === '/api/v1/proofs') {
    if (
      !clean(body.taskId) ||
      !clean(body.assignmentId)
    ) {
      return fail(
        400,
        'ASSIGNMENT_ID_REQUIRED',
        'Provide taskId and assignmentId.'
      );
    }

    const assignment = await get(T.assignments, {
      taskId: body.taskId,
      assignmentId: body.assignmentId
    });

    if (
      !assignment ||
      assignment.volunteerId !== userId ||
      assignment.status !== 'PICKED_UP'
    ) {
      return fail(
        403,
        'PROOF_NOT_ALLOWED',
        'Assignment cannot accept proof.'
      );
    }

    if (
      !clean(body.proofId) ||
      !clean(body.objectKey) ||
      !body.objectKey.startsWith(
        `delivery-proofs/${body.taskId}/${body.assignmentId}/`
      ) ||
      !body.objectKey.endsWith(`/${body.proofId}`) ||
      !num(body.latitude, -90, 90) ||
      !num(body.longitude, -180, 180)
    ) {
      return fail(
        400,
        'INVALID_PROOF',
        'Provide valid uploaded proof key and GPS coordinates.'
      );
    }

    let uploaded;

    try {
      uploaded = await s3.send(
        new HeadObjectCommand({
          Bucket: BUCKET,
          Key: body.objectKey
        })
      );
    } catch {
      return fail(
        400,
        'PROOF_UPLOAD_MISSING',
        'The proof image was not found in private storage. Upload it before submitting proof.'
      );
    }

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        uploaded.ContentType
      ) ||
      !num(uploaded.ContentLength, 1, 8 * 1024 * 1024)
    ) {
      return fail(
        400,
        'INVALID_PROOF_FILE',
        'Uploaded proof must be a JPEG, PNG or WebP image up to 8 MB.'
      );
    }

    const timestamp = now();

    const proof = {
      proofId: body.proofId,
      assignmentId: body.assignmentId,
      taskId: body.taskId,
      volunteerId: userId,
      objectKey: body.objectKey,
      latitude: body.latitude,
      longitude: body.longitude,
      note: clean(body.note, 1, 300) ? body.note : '',
      reviewStatus: 'PENDING',
      createdAt: timestamp
    };

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Put: {
                TableName: T.proofs,
                Item: proof,
                ConditionExpression:
                  'attribute_not_exists(proofId)'
              }
            },
            {
              Update: {
                TableName: T.assignments,
                Key: {
                  taskId: body.taskId,
                  assignmentId: body.assignmentId
                },
                UpdateExpression:
                  'SET #s = :s, proofId = :p',
                ConditionExpression: '#s = :picked',
                ExpressionAttributeNames: {
                  '#s': 'status'
                },
                ExpressionAttributeValues: {
                  ':s': 'PROOF_SUBMITTED',
                  ':p': proof.proofId,
                  ':picked': 'PICKED_UP'
                }
              }
            }
          ]
        })
      );
    } catch (error) {
      if (error.name === 'TransactionCanceledException') {
        return fail(
          409,
          'PROOF_SUBMISSION_CONFLICT',
          'Assignment changed or proof was already submitted.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'DELIVERY_PROOF_SUBMITTED',
      'PROOF',
      proof.proofId
    );

    return ok(201, {
      success: true,
      proof
    });
  }

  // ADMIN ORGANISATION VERIFICATION

  if (
    method === 'PATCH' &&
    path === '/api/v1/admin/organisations/verify'
  ) {
    requireAdmin(event, [
      'ADMIN',
      'SUPER_ADMIN',
      'VERIFICATION_ADMIN'
    ]);

    if (
      !clean(body.organisationId) ||
      ![
        'VERIFIED',
        'REJECTED',
        'SUSPENDED',
        'UNDER_REVIEW'
      ].includes(body.verificationStatus)
    ) {
      return fail(
        400,
        'INVALID_VERIFICATION',
        'Provide organisationId and a valid verificationStatus.'
      );
    }

    const timestamp = now();

    await ddb.send(
      new UpdateCommand({
        TableName: T.orgs,
        Key: { organisationId: body.organisationId },
        UpdateExpression:
          'SET verificationStatus = :s, updatedAt = :t, reviewedBy = :u, reviewNote = :n',
        ConditionExpression:
          'attribute_exists(organisationId)',
        ExpressionAttributeValues: {
          ':s': body.verificationStatus,
          ':t': timestamp,
          ':u': userId,
          ':n': clean(body.reviewNote, 1, 500)
            ? body.reviewNote
            : ''
        }
      })
    );

    if (body.verificationStatus === 'VERIFIED') {
      const memberships = await ddb.send(
        new QueryCommand({
          TableName: T.memberships,
          IndexName: 'OrganisationMembersIndex',
          KeyConditionExpression:
            'organisationId = :o',
          ExpressionAttributeValues: {
            ':o': body.organisationId
          }
        })
      );

      for (const membership of memberships.Items || []) {
        await ddb.send(
          new UpdateCommand({
            TableName: T.memberships,
            Key: {
              userId: membership.userId,
              organisationId: membership.organisationId
            },
            UpdateExpression:
              'SET #s = :active, verifiedAt = :t',
            ExpressionAttributeNames: {
              '#s': 'status'
            },
            ExpressionAttributeValues: {
              ':active': 'ACTIVE',
              ':t': timestamp
            }
          })
        );
      }
    }

    await audit(
      userId,
      'ORGANISATION_VERIFICATION_UPDATED',
      'ORGANISATION',
      body.organisationId,
      { status: body.verificationStatus }
    );

    return ok(200, { success: true });
  }

  if (
    method === 'GET' &&
    path === '/api/v1/admin/organisations'
  ) {
    requireAdmin(event, [
      'ADMIN',
      'SUPER_ADMIN',
      'VERIFICATION_ADMIN'
    ]);

    const result = await ddb.send(
      new ScanCommand({
        TableName: T.orgs,
        Limit: 100
      })
    );

    return ok(200, {
      success: true,
      organisations: result.Items || []
    });
  }

  // ADMIN AUDIT LOGS

  if (
    method === 'GET' &&
    path === '/api/v1/admin/audit-logs'
  ) {
    requireAdmin(event, [
      'ADMIN',
      'SUPER_ADMIN',
      'AUDIT_ADMIN'
    ]);

    const day = clean(qs.date, 10, 10)
      ? qs.date
      : now().slice(0, 10);

    const result = await query(
      T.audit,
      null,
      'logDate',
      day,
      100
    );

    return ok(200, {
      success: true,
      logs: result.Items || []
    });
  }

  // ADMIN PROOF REVIEW

  if (
    method === 'GET' &&
    path === '/api/v1/admin/proofs'
  ) {
    requireAdmin(event, [
      'ADMIN',
      'SUPER_ADMIN',
      'OPERATIONS_ADMIN'
    ]);

    const result = await query(
      T.proofs,
      'ProofReviewStatusIndex',
      'reviewStatus',
      'PENDING',
      100
    );

    const proofs = await Promise.all(
      (result.Items || []).map(async (proof) => ({
        ...proof,
        viewUrl: await getSignedUrl(
          s3,
          new GetObjectCommand({
            Bucket: BUCKET,
            Key: proof.objectKey
          }),
          { expiresIn: 300 }
        )
      }))
    );

    return ok(200, {
      success: true,
      proofs
    });
  }

  if (
    method === 'PATCH' &&
    path === '/api/v1/admin/proofs/review'
  ) {
    requireAdmin(event, [
      'ADMIN',
      'SUPER_ADMIN',
      'OPERATIONS_ADMIN'
    ]);

    if (
      !clean(body.proofId) ||
      !['APPROVED', 'REJECTED'].includes(body.reviewStatus)
    ) {
      return fail(
        400,
        'INVALID_REVIEW',
        'Provide proofId and APPROVED or REJECTED.'
      );
    }

    const proof = await get(T.proofs, {
      proofId: body.proofId
    });

    if (!proof) {
      return fail(
        404,
        'PROOF_NOT_FOUND',
        'Proof not found.'
      );
    }

    const timestamp = now();

    const reviewItems = [
      {
        Update: {
          TableName: T.proofs,
          Key: { proofId: body.proofId },
          UpdateExpression:
            'SET reviewStatus = :s, reviewedBy = :u, reviewedAt = :t, reviewNote = :n',
          ConditionExpression: 'reviewStatus = :pending',
          ExpressionAttributeValues: {
            ':s': body.reviewStatus,
            ':u': userId,
            ':t': timestamp,
            ':n': clean(body.reviewNote, 1, 500)
              ? body.reviewNote
              : '',
            ':pending': 'PENDING'
          }
        }
      },
      {
        Update: {
          TableName: T.assignments,
          Key: {
            taskId: proof.taskId,
            assignmentId: proof.assignmentId
          },
          UpdateExpression:
            'SET #s = :next, updatedAt = :t',
          ConditionExpression: '#s = :submitted',
          ExpressionAttributeNames: {
            '#s': 'status'
          },
          ExpressionAttributeValues: {
            ':next':
              body.reviewStatus === 'APPROVED'
                ? 'DELIVERED'
                : 'PICKED_UP',
            ':submitted': 'PROOF_SUBMITTED',
            ':t': timestamp
          }
        }
      }
    ];

    if (body.reviewStatus === 'APPROVED') {
      reviewItems.push({
        Update: {
          TableName: T.tasks,
          Key: { taskId: proof.taskId },
          UpdateExpression:
            'SET #s = :done, statusCreatedAt = :idx, completedAt = :t',
          ConditionExpression: '#s = :claimed',
          ExpressionAttributeNames: {
            '#s': 'status'
          },
          ExpressionAttributeValues: {
            ':done': 'COMPLETED',
            ':claimed': 'CLAIMED',
            ':idx': `COMPLETED#${timestamp}`,
            ':t': timestamp
          }
        }
      });
    }

    try {
      await ddb.send(
        new TransactWriteCommand({
          TransactItems: reviewItems
        })
      );
    } catch (error) {
      if (error.name === 'TransactionCanceledException') {
        return fail(
          409,
          'PROOF_ALREADY_REVIEWED',
          'Proof, assignment or task was already changed.'
        );
      }
      throw error;
    }

    await audit(
      userId,
      'DELIVERY_PROOF_REVIEWED',
      'PROOF',
      body.proofId,
      { status: body.reviewStatus }
    );

    return ok(200, { success: true });
  }

  return fail(
    404,
    'ROUTE_NOT_FOUND',
    `No handler for ${method} ${path}.`
  );
};

export const handler = async (event) => {
  try {
    // route() handles public health and authentication for other routes.
    return await route(event);
  } catch (error) {
    const status = error.statusCode || 500;

    console.error('WinterAid API error', {
      name: error.name,
      message: error.message,
      code: error.code,
      requestId: event?.requestContext?.requestId
    });

    return fail(
      status,
      error.code || 'INTERNAL_ERROR',
      status === 500
        ? 'An unexpected server error occurred.'
        : error.message
    );
  }
};
