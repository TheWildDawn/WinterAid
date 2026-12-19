import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
if (!API_BASE_URL) throw new Error('VITE_API_BASE_URL is not configured.');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

const authConfig = (accessToken, params) => {
  if (!accessToken) throw new Error('Authentication token is missing.');
  return { headers: { Authorization: `Bearer ${accessToken}` }, ...(params ? { params } : {}) };
};
const get = async (path, token, params) => (await apiClient.get(path, authConfig(token, params))).data;
const post = async (path, token, data) => (await apiClient.post(path, data, authConfig(token))).data;
const patch = async (path, token, data) => (await apiClient.patch(path, data, authConfig(token))).data;

export const checkHealth = async () => (await apiClient.get('/health')).data;
export const getMyProfile = (token) => get('/api/v1/me', token);
export const registerUser = (token, fullName) => post('/api/v1/users', token, { fullName });
export const registerVolunteer = (token, data) => post('/api/v1/volunteers', token, data);
export const getWorkspaces = (token) => get('/api/v1/workspaces', token);
export const registerOrganisation = (token, data) => post('/api/v1/organisations', token, data);
export const getInventory = (token, organisationId, type) => get('/api/v1/inventory', token, { organisationId, type });
export const addInventoryItem = (token, data) => post('/api/v1/inventory', token, data);
export const adjustInventory = (token, data) => patch('/api/v1/inventory/adjust', token, data);
export const createSupplyRequest = (token, data) => post('/api/v1/requests', token, data);
export const getSupplyRequests = (token, shelterId, collectionCentreId) => get('/api/v1/requests', token, shelterId ? { shelterId } : { collectionCentreId });
export const createAllocation = (token, data) => post('/api/v1/allocations', token, data);
export const getDeliveries = (token, shelterId, collectionCentreId) => get('/api/v1/deliveries', token, shelterId ? { shelterId } : { collectionCentreId });
export const dispatchDelivery = (token, data) => post('/api/v1/deliveries/dispatch', token, data);
export const confirmReceipt = (token, data) => post('/api/v1/deliveries/receipt', token, data);
export const createTask = (token, data) => post('/api/v1/tasks', token, data);
export const getAvailableTasks = (token) => get('/api/v1/tasks', token);
export const claimTask = (token, data) => post('/api/v1/tasks/claim', token, data);
export const getMyAssignments = (token) => get('/api/v1/assignments', token);
export const updateAssignmentStatus = (token, data) => patch('/api/v1/assignments/status', token, data);
export const getShelterProofs = (token, shelterId) => get('/api/v1/proofs', token, { shelterId });
export const reviewShelterProof = (token, data) => patch('/api/v1/proofs/review', token, data);
export const getProofUploadUrl = (token, data) => post('/api/v1/proofs/upload-url', token, data);
export const submitDeliveryProof = (token, data) => post('/api/v1/proofs', token, data);
export const getAdminOrganisations = (token) => get('/api/v1/admin/organisations', token);
export const verifyOrganisation = (token, data) => patch('/api/v1/admin/organisations/verify', token, data);
export const getAdminProofs = (token) => get('/api/v1/admin/proofs', token);
export const reviewDeliveryProof = (token, data) => patch('/api/v1/admin/proofs/review', token, data);
export const getAuditLogs = (token, date) => get('/api/v1/admin/audit-logs', token, { date });

export default apiClient;
