import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

const client = axios.create({
  baseURL: API_BASE
});

client.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

export const api = {
  login: (email, password) => client.post('/auth/login', { email, password }),
  listServices: () => client.get('/services'),
  listCounters: () => client.get('/counters'),

  createToken: (serviceId) => client.post('/tokens', { serviceId }),
  getWaitingTokens: (serviceId) =>
    client.get('/tokens/waiting', { params: { serviceId } }),
  getServingTokens: () => client.get('/tokens/serving'),
  callNext: (serviceId, counterId) =>
    client.post('/tokens/call-next', { serviceId, counterId }),
  updateTokenStatus: (id, status) =>
    client.patch(`/tokens/${id}/status`, { status }),

  resetQueues: () => client.post('/admin/reset'),
  analytics: () => client.get('/admin/analytics')
};


