import axios from 'axios';
import { API_URL } from './config';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = ['/auth/login', '/auth/register'].includes(
      error.config?.url
    );
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getRoles: () => api.get('/users/roles'),
  createRole: (data) => api.post('/users/roles', data),
  updateRole: (id, data) => api.put(`/users/roles/${id}`, data),
  deleteRole: (id) => api.delete(`/users/roles/${id}`),
  getActivity: () => api.get('/users/activity'),
};

export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getStock: (id) => api.get(`/products/${id}/stock`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const customerAPI = {
  getAll: (params) => api.get('/customers', { params }),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

export const orderAPI = {
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  delete: (id) => api.delete(`/orders/${id}`),
};

export const supplierAPI = {
  getAll: (params) => api.get('/suppliers', { params }),
  getById: (id) => api.get(`/suppliers/${id}`),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`),
};

export const purchaseAPI = {
  getAll: (params) => api.get('/purchases', { params }),
  getById: (id) => api.get(`/purchases/${id}`),
  create: (data) => api.post('/purchases', data),
  update: (id, data) => api.put(`/purchases/${id}`, data),
  receive: (id, data) => api.post(`/purchases/${id}/receive`, data),
  delete: (id) => api.delete(`/purchases/${id}`),
};

export const warehouseAPI = {
  getAll: (params) => api.get('/warehouses', { params }),
  getById: (id) => api.get(`/warehouses/${id}`),
  getStock: (id, params) => api.get(`/warehouses/${id}/stock`, { params }),
  setProductStock: (warehouseId, productId, data) =>
    api.put(`/warehouses/${warehouseId}/stock/${productId}`, data),
  create: (data) => api.post('/warehouses', data),
  update: (id, data) => api.put(`/warehouses/${id}`, data),
  delete: (id) => api.delete(`/warehouses/${id}`),
};

export const stockEntryAPI = {
  getAll: (params) => api.get('/stock-entries', { params }),
  getById: (id) => api.get(`/stock-entries/${id}`),
  create: (data) => api.post('/stock-entries', data),
  delete: (id) => api.delete(`/stock-entries/${id}`),
};

export const stockHistoryAPI = {
  getAll: (params) => api.get('/stock-history', { params }),
  getByProduct: (productId, params) =>
    api.get(`/stock-history/product/${productId}`, { params }),
  createAdjustment: (data) => api.post('/stock-history', data),
};

export const inventoryMaintenanceAPI = {
  getAdjustments: (params) => api.get('/inventory-maintenance/adjustments', { params }),
  createAdjustment: (data) => api.post('/inventory-maintenance/adjustments', data),
  getCounts: (params) => api.get('/inventory-maintenance/counts', { params }),
  createCount: (data) => api.post('/inventory-maintenance/counts', data),
  updateCount: (id, data) => api.put(`/inventory-maintenance/counts/${id}`, data),
  deleteCount: (id) => api.delete(`/inventory-maintenance/counts/${id}`),
};

export const inventoryAuditAPI = {
  getCounts: (params) => api.get('/inventory-audit/counts', { params }),
  getCount: (id) => api.get(`/inventory-audit/counts/${id}`),
  createCount: (data) => api.post('/inventory-audit/counts', data),
  updateCount: (id, data) => api.put(`/inventory-audit/counts/${id}`, data),
  deleteCount: (id) => api.delete(`/inventory-audit/counts/${id}`),
};

export const stockTransferAPI = {
  getAll: (params) => api.get('/stock-transfers', { params }),
  getById: (id) => api.get(`/stock-transfers/${id}`),
  create: (data) => api.post('/stock-transfers', data),
  update: (id, data) => api.put(`/stock-transfers/${id}`, data),
  ship: (id, data) => api.post(`/stock-transfers/${id}/ship`, data),
  receive: (id, data) => api.post(`/stock-transfers/${id}/receive`, data),
  approve: (id, data) => api.post(`/stock-transfers/${id}/approve`, data),
  cancel: (id) => api.delete(`/stock-transfers/${id}`),
};

export const analyticsAPI = {
  getStockOverview: (params) => api.get('/analytics/stock-overview', { params }),
  getStockMovement: (params) => api.get('/analytics/stock-movement', { params }),
  getLowStockAlerts: (params) => api.get('/analytics/low-stock-alerts', { params }),
  getPurchaseAnalytics: (params) =>
    api.get('/analytics/purchase-analytics', { params }),
  getInventoryValue: (params) => api.get('/analytics/inventory-value', { params }),
};

export const uploadAPI = {
  single: (formData) =>
    api.post('/upload/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  gallery: (formData) =>
    api.post('/upload/gallery', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (publicId) => api.delete(`/upload/${encodeURIComponent(publicId)}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard'),
  getManagerData: (params) => api.get('/dashboard/manager', { params }),
  getBillingSummary: (params) => api.get('/dashboard/billing', { params }),
};

export default api;
