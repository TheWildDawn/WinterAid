
import { randomUUID } from 'node:crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand,
  QueryCommand, ScanCommand, TransactWriteCommand
} from '@aws-sdk/lib-dynamodb';
import { S3Client, PutObjectCommand, HeadObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const REGION = process.env.AWS_REGION || 'ap-south-1';
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }), { marshallOptions: { removeUndefinedValues: true } });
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
  audit: process.env.AUDIT_TABLE || 'WinterAid-AuditLogs-v2',
};

const BUCKET = process.env.PRIVATE_BUCKET || 'winteraid-private-storage-2026-703354832913-ap-south-1-an';
const now = () => new Date().toISOString();
const id = (prefix) => `${prefix}_${randomUUID()}`;
const ok = (statusCode, data) => ({ statusCode, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(data) });
const fail = (statusCode, code, message, extra = {}) => ok(statusCode, { success: false, code, message, ...extra });
const bodyOf = (event) => { try { return JSON.parse(event.body || '{}'); } catch { throw Object.assign(new Error('Request body must be valid JSON.'), { statusCode: 400, code: 'INVALID_JSON' }); } };
const actorOf = (event) => event?.requestContext?.authorizer?.jwt?.claims || {};
const userIdOf = (event) => actorOf(event).sub;
const clean = (s, min = 1, max = 200) => typeof s === 'string' && s.trim().length >= min && s.trim().length <= max;
const num = (n, min = 0, max = 1000000) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
const requireUser = (event) => { const u = userIdOf(event); if (!u) throw Object.assign(new Error('Authenticated identity is missing.'), { statusCode: 401, code: 'UNAUTHENTICATED' }); return u; };
const get = async (table, key) => (await ddb.send(new GetCommand({ TableName: table, Key: key, ConsistentRead: true }))).Item;
const put = async (table, Item, ConditionExpression) => ddb.send(new PutCommand({ TableName: table, Item, ...(ConditionExpression ? { ConditionExpression } : {}) }));
const query = async (table, index, pk, value, limit = 50, scanForward = false) => ddb.send(new QueryCommand({ TableName: table, ...(index ? { IndexName: index } : {}), KeyConditionExpression: '#pk = :v', ExpressionAttributeNames: { '#pk': pk }, ExpressionAttributeValues: { ':v': value }, Limit: limit, ScanIndexForward: scanForward }));

async function profile(userId) {
  const user = await get(T.users, { userId });
  if (!user) return null;
  const own = await ddb.send(new QueryCommand({ TableName: T.memberships, KeyConditionExpression: 'userId = :u', ExpressionAttributeValues: { ':u': userId }, Limit: 50 }));
  const workspaces = [];
  for (const m of own.Items || []) {
    const org = await get(T.orgs, { organisationId: m.organisationId });
    if (org) workspaces.push({ organisationId: org.organisationId, name: org.name, type: org.type, verificationStatus: org.verificationStatus, membershipStatus: m.status, role: m.role });
  }
  return { ...user, memberships: workspaces };
}

async function requireOrg(userId, organisationId, type) {
  if (!clean(organisationId)) throw Object.assign(new Error('organisationId is required.'), { statusCode: 400, code: 'ORG_REQUIRED' });
  const membership = await get(T.memberships, { userId, organisationId });
  const org = await get(T.orgs, { organisationId });
  if (!membership || !['ACTIVE', 'VERIFIED'].includes(membership.status) || !org || org.verificationStatus !== 'VERIFIED') throw Object.assign(new Error('You do not have an active verified membership for this organisation.'), { statusCode: 403, code: 'ORG_ACCESS_DENIED' });
  if (type && org.type !== type) throw Object.assign(new Error('This operation is not available for this organisation type.'), { statusCode: 403, code: 'ORG_TYPE_MISMATCH' });
  return { org, membership };
}

function requireAdmin(event, allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'VERIFICATION_ADMIN', 'OPERATIONS_ADMIN', 'AUDIT_ADMIN']) {
  const c = actorOf(event);
  const groups = String(c['cognito:groups'] || '').split(',');
  const groupRole = groups.includes('WinterAidSuperAdmins') || groups.includes('SuperAdmin') ? 'SUPER_ADMIN' : groups.includes('WinterAidAdmins') || groups.includes('WinterAidAdmin') || groups.includes('Admin') ? 'ADMIN' : '';
  const role = String(c['custom:adminRole'] || c['custom:role'] || groupRole).toUpperCase();
  if (!['ADMIN', 'SUPER_ADMIN', 'VERIFICATION_ADMIN', 'OPERATIONS_ADMIN', 'AUDIT_ADMIN'].includes(role)) throw Object.assign(new Error('Admin access is required.'), { statusCode: 403, code: 'ADMIN_REQUIRED' });
  if (!allowedRoles.includes(role)) throw Object.assign(new Error('Your administrator level cannot perform this operation.'), { statusCode: 403, code: 'ADMIN_PERMISSION_DENIED' });
  return role;
}

async function audit(userId, action, entityType, entityId, details = {}) {
  const timestamp = now();
  const eventId = id('evt');
  await put(T.audit, { logDate: timestamp.slice(0, 10), createdAtEventId: `${timestamp}#${eventId}`, actorId: userId, action, entityType, entityId, details, createdAt: timestamp });
}

async function listOrgInventory(orgId) {
  const r = await ddb.send(new QueryCommand({ TableName: T.inventory, KeyConditionExpression: 'organisationId = :o', ExpressionAttributeValues: { ':o': orgId }, Limit: 100 }));
  return r.Items || [];
}

async function route(event) {
  const method = event.requestContext?.http?.method || event.httpMethod;
  const path = event.rawPath || event.path || '';
  const userId = userIdOf(event);
  const b = ['POST','PUT','PATCH'].includes(method) ? bodyOf(event) : {};
  const qs = event.queryStringParameters || {};
  const p = event.pathParameters || {};

  if (method === 'GET' && path === '/health') return ok(200, { success: true, service: 'WinterAid API', timestamp: now() });
  if (!userId) return fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');

  if (method === 'GET' && path === '/api/v1/me') {
    const user = await profile(userId);
    return user ? ok(200, { success: true, user }) : fail(404, 'PROFILE_NOT_FOUND', 'Complete your WinterAid profile first.');
  }

  if (method === 'POST' && path === '/api/v1/users') {
    if (!clean(b.fullName, 2, 100)) return fail(400, 'INVALID_NAME', 'Full name must be 2–100 characters.');
    const timestamp = now();
    const user = { userId, fullName: b.fullName.trim(), accountStatus: 'ACTIVE', createdAt: timestamp, updatedAt: timestamp };
    try {
      await put(T.users, user, 'attribute_not_exists(userId)');
    } catch (e) {
      if (e.name === 'ConditionalCheckFailedException') return fail(409, 'PROFILE_ALREADY_EXISTS', 'Your personal profile already exists.');
      throw e;
    }
    await audit(userId, 'USER_PROFILE_CREATED', 'USER', userId);
    return ok(201, { success: true, user });
  }

  if (method === 'POST' && path === '/api/v1/volunteers') {
    const phone = String(b.phoneNumber || '').trim();
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) return fail(400, 'INVALID_PHONE_NUMBER', 'Use international phone format, for example +919876543210.');
    if (!num(b.carryingCapacityKg, 0.1, 1000)) return fail(400, 'INVALID_CAPACITY', 'Capacity must be between 0.1 and 1000 kg.');
    if (!['WALKING','BICYCLE','MOTORCYCLE','CAR','OTHER'].includes(b.transportMode)) return fail(400, 'INVALID_TRANSPORT_MODE', 'Select a valid transport mode.');
    if (!clean(b.serviceArea, 2, 100)) return fail(400, 'INVALID_SERVICE_AREA', 'Service area must be 2–100 characters.');
    const existingUser = await get(T.users, { userId });
    if (!existingUser) return fail(409, 'PROFILE_REQUIRED', 'Complete your personal WinterAid profile before volunteer registration.');

    const timestamp = now();
    const volunteerProfile = { phoneNumber: phone, phoneVerificationStatus: 'PENDING', status: 'PENDING_VERIFICATION', carryingCapacityKg: b.carryingCapacityKg, transportMode: b.transportMode, serviceArea: b.serviceArea.trim(), createdAt: timestamp };

    try {
      await ddb.send(new UpdateCommand({ TableName: T.users, Key: { userId }, UpdateExpression: 'SET volunteerProfile = :v, updatedAt = :t', ConditionExpression: 'attribute_exists(userId) AND attribute_not_exists(volunteerProfile)', ExpressionAttributeValues: { ':v': volunteerProfile, ':t': timestamp } }));
    } catch (e) {
      if (e.name === 'ConditionalCheckFailedException') return fail(409, 'VOLUNTEER_ALREADY_REGISTERED', 'A volunteer profile already exists.');
      throw e;
    }
    await audit(userId, 'VOLUNTEER_REGISTERED', 'USER', userId);
    return ok(201, { success: true, volunteer: volunteerProfile, message: 'Registration saved. Phone verification is pending.' });
  }

  if (method === 'GET' && path === '/api/v1/workspaces') {
    const u = await profile(userId);
    return ok(200, { success: true, workspaces: [{ type: 'VOLUNTEER', status: u?.volunteerProfile?.status || 'NOT_REGISTERED' }, ...(u?.memberships || [])] });
  }

  if (method === 'POST' && path === '/api/v1/organisations') {
    if (!clean(b.name, 2, 120) || !['SHELTER','COLLECTION_CENTRE'].includes(b.type) || !clean(b.email, 5, 254) || !clean(b.address, 5, 300) || !clean(b.city, 2, 100)) return fail(400, 'INVALID_ORGANISATION', 'Provide organisation name, type, email, address and city.');
    const personalProfile = await get(T.users, { userId });
    if (!personalProfile) return fail(409, 'PROFILE_REQUIRED', 'Complete your personal WinterAid profile before registering an organisation.');
    const timestamp = now(), organisationId = id('org');
    const org = { organisationId, name: b.name.trim(), type: b.type, email: b.email.trim().toLowerCase(), address: b.address.trim(), city: b.city.trim(), ...(clean(b.registrationNumber, 1, 80) ? { registrationNumber: b.registrationNumber.trim() } : {}), verificationStatus: 'PENDING_EMAIL_VERIFICATION', createdBy: userId, createdAt: timestamp, updatedAt: timestamp };

    await ddb.send(new TransactWriteCommand({ TransactItems: [
      { Put: { TableName: T.orgs, Item: org, ConditionExpression: 'attribute_not_exists(organisationId)' } },
      { Put: { TableName: T.memberships, Item: { userId, organisationId, role: 'OWNER', status: 'PENDING', createdAt: timestamp }, ConditionExpression: 'attribute_not_exists(userId) AND attribute_not_exists(organisationId)' } }
    ] }));

    await audit(userId, 'ORGANISATION_REGISTERED', 'ORGANISATION', organisationId);
    return ok(201, { success: true, organisation: org, message: 'Organisation submitted. Email verification and admin review are not yet automated in this MVP.' });
  }

  if (method === 'GET' && path === '/api/v1/inventory') {
    await requireOrg(userId, qs.organisationId, qs.type === 'SHELTER' ? 'SHELTER' : qs.type === 'COLLECTION_CENTRE' ? 'COLLECTION_CENTRE' : null);
    return ok(200, { success: true, items: await listOrgInventory(qs.organisationId) });
  }

  if (method === 'POST' && path === '/api/v1/inventory') {
    const { org } = await requireOrg(userId, b.organisationId);
    if (!clean(b.itemName, 2, 100) || !num(b.quantity, 0, 100000)) return fail(400, 'INVALID_INVENTORY_ITEM', 'Provide itemName and a non-negative quantity.');
    const itemId = clean(b.itemId, 1, 80) ? b.itemId : id('item');
    const timestamp = now();
    const item = { organisationId: org.organisationId, itemId, itemName: b.itemName.trim(), category: clean(b.category, 1, 60) ? b.category : 'GENERAL', unit: clean(b.unit, 1, 20) ? b.unit : 'pieces', availableQuantity: b.quantity, updatedAt: timestamp, createdAt: timestamp };
    await put(T.inventory, item, 'attribute_not_exists(organisationId) AND attribute_not_exists(itemId)');
    await audit(userId, 'INVENTORY_ITEM_CREATED', 'INVENTORY', `${org.organisationId}/${itemId}`);
    return ok(201, { success: true, item });
  }

  if (method === 'PATCH' && path === '/api/v1/inventory/adjust') {
    const { org } = await requireOrg(userId, b.organisationId);
    if (!clean(b.itemId) || !num(b.delta, -100000, 100000) || b.delta === 0) return fail(400, 'INVALID_ADJUSTMENT', 'Provide itemId and a non-zero quantity delta.');
    const timestamp = now();
    try {
      const r = await ddb.send(new UpdateCommand({ TableName: T.inventory, Key: { organisationId: org.organisationId, itemId: b.itemId }, UpdateExpression: 'SET availableQuantity = availableQuantity + :d, updatedAt = :t', ConditionExpression: 'attribute_exists(itemId) AND availableQuantity + :d >= :zero', ExpressionAttributeValues: { ':d': b.delta, ':t': timestamp, ':zero': 0 }, ReturnValues: 'ALL_NEW' }));
      await audit(userId, 'INVENTORY_ADJUSTED', 'INVENTORY', `${org.organisationId}/${b.itemId}`, { delta: b.delta });
      return ok(200, { success: true, item: r.Attributes });
    } catch (e) {
      if (e.name === 'ConditionalCheckFailedException') return fail(409, 'INSUFFICIENT_STOCK', 'Item does not exist or adjustment would make stock negative.');
      throw e;
    }
  }

  if (method === 'POST' && path === '/api/v1/requests') {
    const { org } = await requireOrg(userId, b.shelterId, 'SHELTER');
    if (!clean(b.itemName, 2, 100) || !num(b.quantity, 1, 100000)) return fail(400, 'INVALID_REQUEST', 'Provide itemName and quantity greater than zero.');
    const timestamp = now(), requestId = id('req');
    const item = { requestId, shelterId: org.organisationId, itemName: b.itemName.trim(), quantity: b.quantity, allocatedQuantity: 0, receivedQuantity: 0, status: 'PENDING', notes: clean(b.notes, 1, 500) ? b.notes : '', createdBy: userId, createdAt: timestamp, updatedAt: timestamp };
    await put(T.requests, item, 'attribute_not_exists(requestId)');
    await audit(userId, 'SHELTER_REQUEST_CREATED', 'REQUEST', requestId);
    return ok(201, { success: true, request: item });
  }

  if (method === 'GET' && path === '/api/v1/requests') {
    if (qs.shelterId) {
      await requireOrg(userId, qs.shelterId, 'SHELTER');
      const r = await query(T.requests, 'ShelterRequestsIndex', 'shelterId', qs.shelterId, 100, false);
      return ok(200, { success: true, requests: r.Items || [] });
    }
    if (qs.collectionCentreId) {
      await requireOrg(userId, qs.collectionCentreId, 'COLLECTION_CENTRE');
      const r = await query(T.requests, 'PendingRequestsIndex', 'status', 'PENDING', 100, false);
      return ok(200, { success: true, requests: r.Items || [] });
    }
    return fail(400, 'ORGANISATION_REQUIRED', 'Provide shelterId or collectionCentreId.');
  }

  if (method === 'POST' && path === '/api/v1/allocations') {
    const { org } = await requireOrg(userId, b.collectionCentreId, 'COLLECTION_CENTRE');
    if (!clean(b.requestId) || !clean(b.itemId) || !num(b.quantity, 1, 100000)) return fail(400, 'INVALID_ALLOCATION', 'Provide requestId, itemId and quantity.');
    const req = await get(T.requests, { requestId: b.requestId });
    if (!req || !['PENDING','PARTIALLY_ALLOCATED'].includes(req.status)) return fail(404, 'REQUEST_NOT_ALLOCATABLE', 'Request is missing or no longer allocatable.');
    const inventory = await get(T.inventory, { organisationId: org.organisationId, itemId: b.itemId });
    if (!inventory || inventory.itemName.toLowerCase() !== String(req.itemName).toLowerCase()) return fail(400, 'ITEM_MISMATCH', 'Inventory item does not match the requested item.');
    const remaining = req.quantity - (req.allocatedQuantity || 0);
    if (b.quantity > remaining) return fail(400, 'OVER_ALLOCATION', 'Allocation exceeds the remaining requested quantity.');
    const timestamp = now(), allocationId = id('alloc');
    const allocation = { requestId: req.requestId, allocationId, collectionCentreId: org.organisationId, shelterId: req.shelterId, itemId: b.itemId, itemName: inventory.itemName, quantity: b.quantity, status: 'ALLOCATED', createdAt: timestamp, createdBy: userId };
    const nextAllocated = (req.allocatedQuantity || 0) + b.quantity;
    const nextStatus = nextAllocated >= req.quantity ? 'ALLOCATED' : 'PARTIALLY_ALLOCATED';

    try {
      await ddb.send(new TransactWriteCommand({ TransactItems: [
        { Update: { TableName: T.inventory, Key: { organisationId: org.organisationId, itemId: b.itemId }, UpdateExpression: 'SET availableQuantity = availableQuantity - :q, updatedAt = :t', ConditionExpression: 'availableQuantity >= :q', ExpressionAttributeValues: { ':q': b.quantity, ':t': timestamp } } },
        { Update: { TableName: T.requests, Key: { requestId: req.requestId }, UpdateExpression: 'SET allocatedQuantity = :a, #s = :s, updatedAt = :t', ConditionExpression: 'allocatedQuantity = :old', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':a': nextAllocated, ':s': nextStatus, ':t': timestamp, ':old': req.allocatedQuantity || 0 } } },
        { Put: { TableName: T.allocations, Item: allocation, ConditionExpression: 'attribute_not_exists(requestId) AND attribute_not_exists(allocationId)' } },
        { Put: { TableName: T.transactions, Item: { organisationId: org.organisationId, transactionId: id('txn'), itemId: b.itemId, type: 'ALLOCATION', quantity: -b.quantity, referenceId: allocationId, createdAt: timestamp, createdBy: userId } } }
      ] }));
    } catch (e) {
      if (e.name === 'TransactionCanceledException') return fail(409, 'ALLOCATION_CONFLICT', 'Stock or request changed. Refresh and retry.');
      throw e;
    }

    await audit(userId, 'SUPPLIES_ALLOCATED', 'ALLOCATION', allocationId, { quantity: b.quantity });
    return ok(201, { success: true, allocation });
  }

  if (method === 'GET' && path === '/api/v1/deliveries') {
    if (qs.shelterId) {
      await requireOrg(userId, qs.shelterId, 'SHELTER');
      const r = await query(T.deliveries, 'ShelterDeliveriesIndex', 'shelterId', qs.shelterId, 100, false);
      return ok(200, { success: true, deliveries: r.Items || [] });
    }
    if (qs.collectionCentreId) {
      await requireOrg(userId, qs.collectionCentreId, 'COLLECTION_CENTRE');
      const r = await query(T.deliveries, 'CollectionCentreDeliveriesIndex', 'collectionCentreId', qs.collectionCentreId, 100, false);
      return ok(200, { success: true, deliveries: r.Items || [] });
    }
    return fail(400, 'ORGANISATION_REQUIRED', 'Provide shelterId or collectionCentreId.');
  }

  if (method === 'POST' && path === '/api/v1/deliveries/dispatch') {
    const { org } = await requireOrg(userId, b.collectionCentreId, 'COLLECTION_CENTRE');
    if (!clean(b.requestId) || !clean(b.allocationId) || !num(b.quantity, 1, 100000)) return fail(400, 'INVALID_DISPATCH', 'Provide requestId, allocationId and quantity.');
    const allocation = await get(T.allocations, { requestId: b.requestId, allocationId: b.allocationId });
    if (!allocation || allocation.collectionCentreId !== org.organisationId || !['ALLOCATED','PARTIALLY_DISPATCHED'].includes(allocation.status)) return fail(404, 'ALLOCATION_NOT_FOUND', 'Allocation is unavailable.');
    const remaining = allocation.quantity - (allocation.dispatchedQuantity || 0);
    if (b.quantity > remaining) return fail(400, 'DISPATCH_EXCEEDS_ALLOCATION', 'Dispatch quantity exceeds allocation balance.');
    const timestamp = now(), deliveryId = id('del');
    const delivery = { deliveryId, requestId: b.requestId, allocationId: b.allocationId, collectionCentreId: org.organisationId, shelterId: allocation.shelterId, itemId: allocation.itemId, itemName: allocation.itemName, dispatchedQuantity: b.quantity, receivedQuantity: 0, status: 'IN_TRANSIT', createdAt: timestamp, createdBy: userId };
    const previousDispatched = allocation.dispatchedQuantity || 0;

    try {
      await ddb.send(new TransactWriteCommand({ TransactItems: [
        { Put: { TableName: T.deliveries, Item: delivery, ConditionExpression: 'attribute_not_exists(deliveryId)' } },
        { Update: { TableName: T.allocations, Key: { requestId: b.requestId, allocationId: b.allocationId }, UpdateExpression: 'SET dispatchedQuantity = :next, #s = :s', ConditionExpression: previousDispatched === 0 ? 'attribute_not_exists(dispatchedQuantity)' : 'dispatchedQuantity = :old', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':next': previousDispatched + b.quantity, ':s': b.quantity === remaining ? 'DISPATCHED' : 'PARTIALLY_DISPATCHED', ...(previousDispatched === 0 ? {} : { ':old': previousDispatched }) } } }
      ] }));
    } catch (e) {
      if (e.name === 'TransactionCanceledException') return fail(409, 'DISPATCH_CONFLICT', 'Allocation changed while dispatching. Refresh and retry.');
      throw e;
    }

    await audit(userId, 'DELIVERY_DISPATCHED', 'DELIVERY', deliveryId);
    return ok(201, { success: true, delivery });
  }

  if (method === 'POST' && path === '/api/v1/deliveries/receipt') {
    const delivery = await get(T.deliveries, { deliveryId: b.deliveryId });
    if (!delivery) return fail(404, 'DELIVERY_NOT_FOUND', 'Delivery not found.');
    await requireOrg(userId, delivery.shelterId, 'SHELTER');
    if (!num(b.receivedQuantity, 0, delivery.dispatchedQuantity) || !clean(b.condition, 2, 30)) return fail(400, 'INVALID_RECEIPT', 'Provide receivedQuantity within dispatched quantity and condition.');
    const timestamp = now();

    try {
      const tx = [{ Update: { TableName: T.deliveries, Key: { deliveryId: delivery.deliveryId }, UpdateExpression: 'SET receivedQuantity = :q, discrepancyQuantity = :d, #s = :s, receivedAt = :t, receivedBy = :u', ConditionExpression: '#s = :inTransit', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':q': b.receivedQuantity, ':d': delivery.dispatchedQuantity - b.receivedQuantity, ':s': b.receivedQuantity === delivery.dispatchedQuantity ? 'RECEIVED' : 'RECEIVED_WITH_DISCREPANCY', ':t': timestamp, ':u': userId, ':inTransit': 'IN_TRANSIT' } } }];
      if (b.receivedQuantity > 0) tx.push({ Update: { TableName: T.inventory, Key: { organisationId: delivery.shelterId, itemId: delivery.itemId }, UpdateExpression: 'SET itemName = :n, availableQuantity = if_not_exists(availableQuantity, :z) + :q, updatedAt = :t', ExpressionAttributeValues: { ':n': delivery.itemName, ':z': 0, ':q': b.receivedQuantity, ':t': timestamp } } });
      await ddb.send(new TransactWriteCommand({ TransactItems: tx }));
    } catch (e) {
      if (e.name === 'TransactionCanceledException') return fail(409, 'RECEIPT_ALREADY_RECORDED', 'Receipt could not be applied because the delivery has changed.');
      throw e;
    }

    await audit(userId, 'SHELTER_RECEIPT_CONFIRMED', 'DELIVERY', delivery.deliveryId, { receivedQuantity: b.receivedQuantity });
    return ok(200, { success: true, receivedQuantity: b.receivedQuantity, discrepancyQuantity: delivery.dispatchedQuantity - b.receivedQuantity });
  }

  if (method === 'POST' && path === '/api/v1/tasks') {
    const { org } = await requireOrg(userId, b.shelterId, 'SHELTER');
    if (!clean(b.title, 3, 120) || !clean(b.serviceArea, 2, 100) || !num(b.requiredQuantity, 1, 10000) || !clean(b.unit, 1, 20)) return fail(400, 'INVALID_TASK', 'Provide title, serviceArea, requiredQuantity and unit.');
    const timestamp = now(), taskId = id('task');
    const task = { taskId, shelterId: org.organisationId, title: b.title.trim(), description: clean(b.description, 1, 1000) ? b.description.trim() : '', serviceArea: b.serviceArea.trim(), requiredQuantity: b.requiredQuantity, unit: b.unit, status: 'AVAILABLE', statusCreatedAt: `AVAILABLE#${timestamp}`, claimedQuantity: 0, createdAt: timestamp, createdBy: userId };
    await put(T.tasks, task, 'attribute_not_exists(taskId)');
    await audit(userId, 'VOLUNTEER_TASK_CREATED', 'TASK', taskId);
    return ok(201, { success: true, task });
  }

  // TEMPORARY DEMO MODE:
  // Registered volunteers can browse tasks without phone verification.
  if (method === 'GET' && path === '/api/v1/tasks') {
    const u = await get(T.users, { userId });

    if (!u?.volunteerProfile) {
      return fail(403, 'VOLUNTEER_NOT_REGISTERED', 'Register as a volunteer first.');
    }

    const r = await query(T.tasks, 'AvailableTasksIndex', 'serviceArea', u.volunteerProfile.serviceArea, 100);
    return ok(200, { success: true, tasks: (r.Items || []).filter(x => x.status === 'AVAILABLE') });
  }

  // TEMPORARY DEMO MODE:
  // Registered volunteers can claim tasks without phone verification.
  if (method === 'POST' && path === '/api/v1/tasks/claim') {
    const u = await get(T.users, { userId });
    const v = u?.volunteerProfile;

    if (!v) {
      return fail(403, 'VOLUNTEER_NOT_REGISTERED', 'Register as a volunteer first.');
    }

    const task = await get(T.tasks, { taskId: b.taskId });
    if (!task || task.status !== 'AVAILABLE') return fail(409, 'TASK_UNAVAILABLE', 'Task is no longer available.');
    if (task.serviceArea.toLowerCase() !== v.serviceArea.toLowerCase()) return fail(403, 'OUTSIDE_SERVICE_AREA', 'Task is outside your service area.');

    // MVP requires one volunteer to carry the entire task.
    const quantity = task.requiredQuantity;
    if (!num(quantity, 1, v.carryingCapacityKg)) return fail(400, 'CAPACITY_EXCEEDED', 'Your carrying capacity is insufficient for this entire task.');
    if (b.quantity !== undefined && Number(b.quantity) !== quantity) return fail(400, 'PARTIAL_CLAIM_NOT_SUPPORTED', 'Partial task claims are not supported in this MVP.');

    const timestamp = now(), assignmentId = id('asgn');
    const assignment = { taskId: task.taskId, assignmentId, volunteerId: userId, quantity, status: 'CLAIMED', createdAt: timestamp };

    try {
      await ddb.send(new TransactWriteCommand({ TransactItems: [
        { Put: { TableName: T.assignments, Item: assignment, ConditionExpression: 'attribute_not_exists(taskId) AND attribute_not_exists(assignmentId)' } },
        { Update: { TableName: T.tasks, Key: { taskId: task.taskId }, UpdateExpression: 'SET #s = :claimed, statusCreatedAt = :idx, claimedBy = :u', ConditionExpression: '#s = :available', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':claimed': 'CLAIMED', ':available': 'AVAILABLE', ':idx': `CLAIMED#${timestamp}`, ':u': userId } } }
      ] }));
    } catch (e) {
      if (e.name === 'TransactionCanceledException') return fail(409, 'TASK_ALREADY_CLAIMED', 'Another volunteer claimed this task first.');
      throw e;
    }

    await audit(userId, 'TASK_CLAIMED', 'TASK', task.taskId);
    return ok(201, { success: true, assignment });
  }

  if (method === 'GET' && path === '/api/v1/assignments') {
    const r = await query(T.assignments, 'VolunteerAssignmentsIndex', 'volunteerId', userId, 100);
    return ok(200, { success: true, assignments: r.Items || [] });
  }

  if (method === 'PATCH' && path === '/api/v1/assignments/status') {
    const assignment = await get(T.assignments, { taskId: b.taskId, assignmentId: b.assignmentId });
    if (!assignment || assignment.volunteerId !== userId) return fail(404, 'ASSIGNMENT_NOT_FOUND', 'Assignment not found.');

    // Volunteers cannot mark an assignment delivered directly.
    const allowed = { PICKED_UP: ['CLAIMED'] };
    if (!allowed[b.status]?.includes(assignment.status)) return fail(409, 'INVALID_ASSIGNMENT_TRANSITION', 'Assignment cannot move to this status. Delivery requires proof submission and approval.');

    await ddb.send(new UpdateCommand({ TableName: T.assignments, Key: { taskId: b.taskId, assignmentId: b.assignmentId }, UpdateExpression: 'SET #s = :s, updatedAt = :t', ConditionExpression: '#s = :old', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':s': b.status, ':old': assignment.status, ':t': now() } }));
    await audit(userId, `ASSIGNMENT_${b.status}`, 'ASSIGNMENT', b.assignmentId);
    return ok(200, { success: true, status: b.status });
  }

  if (method === 'GET' && path === '/api/v1/proofs') {
    await requireOrg(userId, qs.shelterId, 'SHELTER');
    const pending = await query(T.proofs, 'ProofReviewStatusIndex', 'reviewStatus', 'PENDING', 100);
    const visible = [];
    for (const proof of pending.Items || []) {
      const task = await get(T.tasks, { taskId: proof.taskId });
      if (task?.shelterId === qs.shelterId) visible.push({ ...proof, viewUrl: await getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: proof.objectKey }), { expiresIn: 300 }) });
    }
    return ok(200, { success: true, proofs: visible });
  }

  if (method === 'PATCH' && path === '/api/v1/proofs/review') {
    if (!clean(b.proofId) || !['APPROVED','REJECTED'].includes(b.reviewStatus)) return fail(400, 'INVALID_REVIEW', 'Provide proofId and APPROVED or REJECTED.');
    const proof = await get(T.proofs, { proofId: b.proofId });
    if (!proof) return fail(404, 'PROOF_NOT_FOUND', 'Proof not found.');
    const task = await get(T.tasks, { taskId: proof.taskId });
    if (!task) return fail(404, 'TASK_NOT_FOUND', 'Task not found.');
    await requireOrg(userId, task.shelterId, 'SHELTER');

    const timestamp = now();

    const reviewItems = [
      { Update: { TableName: T.proofs, Key: { proofId: proof.proofId }, UpdateExpression: 'SET reviewStatus = :s, reviewedBy = :u, reviewedAt = :t, reviewNote = :n', ConditionExpression: 'reviewStatus = :pending', ExpressionAttributeValues: { ':s': b.reviewStatus, ':u': userId, ':t': timestamp, ':n': clean(b.reviewNote,1,500) ? b.reviewNote : '', ':pending': 'PENDING' } } },
      { Update: { TableName: T.assignments, Key: { taskId: proof.taskId, assignmentId: proof.assignmentId }, UpdateExpression: 'SET #s = :next, updatedAt = :t', ConditionExpression: '#s = :submitted', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':next': b.reviewStatus === 'APPROVED' ? 'DELIVERED' : 'PICKED_UP', ':submitted': 'PROOF_SUBMITTED', ':t': timestamp } } }
    ];

    if (b.reviewStatus === 'APPROVED') {
      reviewItems.push({
        Update: {
          TableName: T.tasks,
          Key: { taskId: proof.taskId },
          UpdateExpression: 'SET #s = :done, statusCreatedAt = :idx, completedAt = :t',
          ConditionExpression: '#s = :claimed',
          ExpressionAttributeNames: { '#s': 'status' },
          ExpressionAttributeValues: { ':done': 'COMPLETED', ':claimed': 'CLAIMED', ':idx': `COMPLETED#${timestamp}`, ':t': timestamp }
        }
      });
    }

    try {
      await ddb.send(new TransactWriteCommand({ TransactItems: reviewItems }));
    } catch (e) {
      if (e.name === 'TransactionCanceledException') return fail(409, 'PROOF_ALREADY_REVIEWED', 'Proof, assignment or task has already changed.');
      throw e;
    }

    await audit(userId, 'SHELTER_DELIVERY_PROOF_REVIEWED', 'PROOF', proof.proofId, { status: b.reviewStatus });
    return ok(200, { success: true });
  }

  if (method === 'POST' && path === '/api/v1/proofs/upload-url') {
    const assignment = await get(T.assignments, { taskId: b.taskId, assignmentId: b.assignmentId });
    if (!assignment || assignment.volunteerId !== userId || assignment.status !== 'PICKED_UP') return fail(403, 'PROOF_NOT_ALLOWED', 'Only the assigned volunteer can submit proof after pickup.');
    if (!['image/jpeg','image/png','image/webp'].includes(b.contentType) || !num(b.sizeBytes, 1, 8*1024*1024)) return fail(400, 'INVALID_UPLOAD', 'Proof must be a JPEG, PNG or WebP image up to 8 MB.');
    const proofId = id('proof'), key = `delivery-proofs/${assignment.taskId}/${assignment.assignmentId}/${proofId}`;
    const command = new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: b.contentType, ServerSideEncryption: 'AES256' });
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    return ok(200, { success: true, proofId, bucket: BUCKET, key, uploadUrl, expiresIn: 300 });
  }

  if (method === 'POST' && path === '/api/v1/proofs') {
    const assignment = await get(T.assignments, { taskId: b.taskId, assignmentId: b.assignmentId });
    if (!assignment || assignment.volunteerId !== userId || assignment.status !== 'PICKED_UP') return fail(403, 'PROOF_NOT_ALLOWED', 'Assignment cannot accept proof.');
    if (!clean(b.proofId) || !clean(b.objectKey) || !b.objectKey.startsWith(`delivery-proofs/${b.taskId}/${b.assignmentId}/`) || !b.objectKey.endsWith(`/${b.proofId}`) || !num(b.latitude, -90, 90) || !num(b.longitude, -180, 180)) return fail(400, 'INVALID_PROOF', 'Provide valid uploaded proof key and GPS coordinates.');
    let uploaded;
    try {
      uploaded = await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: b.objectKey }));
    } catch {
      return fail(400, 'PROOF_UPLOAD_MISSING', 'The proof image was not found in private storage. Upload it before submitting proof.');
    }
    if (!['image/jpeg','image/png','image/webp'].includes(uploaded.ContentType) || !num(uploaded.ContentLength, 1, 8*1024*1024)) return fail(400, 'INVALID_PROOF_FILE', 'Uploaded proof must be a JPEG, PNG or WebP image up to 8 MB.');

    const timestamp = now();
    const proof = { proofId: b.proofId, assignmentId: b.assignmentId, taskId: b.taskId, volunteerId: userId, objectKey: b.objectKey, latitude: b.latitude, longitude: b.longitude, note: clean(b.note, 1, 300) ? b.note : '', reviewStatus: 'PENDING', createdAt: timestamp };

    try {
      await ddb.send(new TransactWriteCommand({ TransactItems: [
        { Put: { TableName: T.proofs, Item: proof, ConditionExpression: 'attribute_not_exists(proofId)' } },
        { Update: { TableName: T.assignments, Key: { taskId: b.taskId, assignmentId: b.assignmentId }, UpdateExpression: 'SET #s = :s, proofId = :p', ConditionExpression: '#s = :picked', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':s': 'PROOF_SUBMITTED', ':p': proof.proofId, ':picked': 'PICKED_UP' } } }
      ] }));
    } catch (e) {
      if (e.name === 'TransactionCanceledException') return fail(409, 'PROOF_SUBMISSION_CONFLICT', 'Assignment changed or proof was already submitted.');
      throw e;
    }

    await audit(userId, 'DELIVERY_PROOF_SUBMITTED', 'PROOF', proof.proofId);
    return ok(201, { success: true, proof });
  }

  if (method === 'PATCH' && path === '/api/v1/admin/organisations/verify') {
    requireAdmin(event, ['ADMIN','SUPER_ADMIN','VERIFICATION_ADMIN']);
    if (!clean(b.organisationId) || !['VERIFIED','REJECTED','SUSPENDED','UNDER_REVIEW'].includes(b.verificationStatus)) return fail(400, 'INVALID_VERIFICATION', 'Provide organisationId and a valid verificationStatus.');
    const timestamp = now();
    await ddb.send(new UpdateCommand({ TableName: T.orgs, Key: { organisationId: b.organisationId }, UpdateExpression: 'SET verificationStatus = :s, updatedAt = :t, reviewedBy = :u, reviewNote = :n', ConditionExpression: 'attribute_exists(organisationId)', ExpressionAttributeValues: { ':s': b.verificationStatus, ':t': timestamp, ':u': userId, ':n': clean(b.reviewNote, 1, 500) ? b.reviewNote : '' } }));
    if (b.verificationStatus === 'VERIFIED') {
      const memberships = await ddb.send(new QueryCommand({ TableName: T.memberships, IndexName: 'OrganisationMembersIndex', KeyConditionExpression: 'organisationId = :o', ExpressionAttributeValues: { ':o': b.organisationId } }));
      for (const m of memberships.Items || []) {
        await ddb.send(new UpdateCommand({ TableName: T.memberships, Key: { userId: m.userId, organisationId: m.organisationId }, UpdateExpression: 'SET #s = :active, verifiedAt = :t', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':active': 'ACTIVE', ':t': timestamp } }));
      }
    }
    await audit(userId, 'ORGANISATION_VERIFICATION_UPDATED', 'ORGANISATION', b.organisationId, { status: b.verificationStatus });
    return ok(200, { success: true });
  }

  if (method === 'GET' && path === '/api/v1/admin/organisations') {
    requireAdmin(event, ['ADMIN','SUPER_ADMIN','VERIFICATION_ADMIN']);
    const r = await ddb.send(new ScanCommand({ TableName: T.orgs, Limit: 100 }));
    return ok(200, { success: true, organisations: r.Items || [] });
  }

  if (method === 'GET' && path === '/api/v1/admin/audit-logs') {
    requireAdmin(event, ['ADMIN','SUPER_ADMIN','AUDIT_ADMIN']);
    const day = clean(qs.date, 10, 10) ? qs.date : now().slice(0,10);
    const r = await query(T.audit, null, 'logDate', day, 100);
    return ok(200, { success: true, logs: r.Items || [] });
  }

  if (method === 'GET' && path === '/api/v1/admin/proofs') {
    requireAdmin(event, ['ADMIN','SUPER_ADMIN','OPERATIONS_ADMIN']);
    const r = await query(T.proofs, 'ProofReviewStatusIndex', 'reviewStatus', 'PENDING', 100);
    const proofs = await Promise.all((r.Items || []).map(async (proof) => ({ ...proof, viewUrl: await getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: proof.objectKey }), { expiresIn: 300 }) })));
    return ok(200, { success: true, proofs });
  }

  if (method === 'PATCH' && path === '/api/v1/admin/proofs/review') {
    requireAdmin(event, ['ADMIN','SUPER_ADMIN','OPERATIONS_ADMIN']);
    if (!clean(b.proofId) || !['APPROVED','REJECTED'].includes(b.reviewStatus)) return fail(400, 'INVALID_REVIEW', 'Provide proofId and APPROVED or REJECTED.');
    const proof = await get(T.proofs, { proofId: b.proofId });
    if (!proof) return fail(404, 'PROOF_NOT_FOUND', 'Proof not found.');
    const timestamp = now();

    const reviewItems = [
      { Update: { TableName: T.proofs, Key: { proofId: b.proofId }, UpdateExpression: 'SET reviewStatus = :s, reviewedBy = :u, reviewedAt = :t, reviewNote = :n', ConditionExpression: 'reviewStatus = :pending', ExpressionAttributeValues: { ':s': b.reviewStatus, ':u': userId, ':t': timestamp, ':n': clean(b.reviewNote,1,500) ? b.reviewNote : '', ':pending': 'PENDING' } } },
      { Update: { TableName: T.assignments, Key: { taskId: proof.taskId, assignmentId: proof.assignmentId }, UpdateExpression: 'SET #s = :next, updatedAt = :t', ConditionExpression: '#s = :submitted', ExpressionAttributeNames: { '#s': 'status' }, ExpressionAttributeValues: { ':next': b.reviewStatus === 'APPROVED' ? 'DELIVERED' : 'PICKED_UP', ':submitted': 'PROOF_SUBMITTED', ':t': timestamp } } }
    ];

    if (b.reviewStatus === 'APPROVED') {
      reviewItems.push({
        Update: {
          TableName: T.tasks,
          Key: { taskId: proof.taskId },
          UpdateExpression: 'SET #s = :done, statusCreatedAt = :idx, completedAt = :t',
          ConditionExpression: '#s = :claimed',
          ExpressionAttributeNames: { '#s': 'status' },
          ExpressionAttributeValues: { ':done': 'COMPLETED', ':claimed': 'CLAIMED', ':idx': `COMPLETED#${timestamp}`, ':t': timestamp }
        }
      });
    }

    try {
      await ddb.send(new TransactWriteCommand({ TransactItems: reviewItems }));
    } catch (e) {
      if (e.name === 'TransactionCanceledException') return fail(409, 'PROOF_ALREADY_REVIEWED', 'Proof, assignment or task was already changed.');
      throw e;
    }

    await audit(userId, 'DELIVERY_PROOF_REVIEWED', 'PROOF', b.proofId, { status: b.reviewStatus });
    return ok(200, { success: true });
  }

  return fail(404, 'ROUTE_NOT_FOUND', `No handler for ${method} ${path}.`);
}

export const handler = async (event) => {
  try {
    return await route(event);
  } catch (error) {
    const status = error.statusCode || 500;
    console.error('WinterAid API error', { name: error.name, message: error.message, code: error.code, requestId: event?.requestContext?.requestId });
    return fail(status, error.code || 'INTERNAL_ERROR', status === 500 ? 'An unexpected server error occurred.' : error.message);
  }
};
