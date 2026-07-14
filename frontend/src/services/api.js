import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: `${BASE}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tillo_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/login')) {
      localStorage.removeItem('tillo_token');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  createStaff: (data) => api.post('/auth/staff', data),
};

export const businessAPI = {
  get: () => api.get('/business'),
  update: (data) => api.put('/business', data),
};

export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  update: (id, data) => api.put(`/users/${id}`, data),
  resetPassword: (id, password) => api.put(`/users/${id}/password`, { password }),
  deactivate: (id) => api.delete(`/users/${id}`),
};

export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getOne: (id) => api.get(`/products/${id}`),
  getLowStock: () => api.get('/products/low-stock'),
  getStockHistory: (id) => api.get(`/products/${id}/stock-history`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  toggle: (id) => api.patch(`/products/${id}/toggle`),
  adjustStock: (id, data) => api.patch(`/products/${id}/stock`, data),
  delete: (id) => api.delete(`/products/${id}`),
  exportCsv: () => api.get('/products/export', { responseType: 'blob' }),
  importCsv: (csv) => api.post('/products/import', { csv }),
};

export const ordersAPI = {
  place: (data) => api.post('/orders', data),
  edit: (id, data) => api.put(`/orders/${id}`, data),
  getAll: (params) => api.get('/orders', { params }),
  getSummary: (days) => api.get('/orders/summary', { params: { days } }),
  getByStaff: (params) => api.get('/orders/by-staff', { params }),
  getToday: () => api.get('/orders/today'),
  getOne: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.patch(`/orders/${id}/cancel`),
};

export const customersAPI = {
  getAll: (params) => api.get('/customers', { params }),
  getOne: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

export const expensesAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  getSummary: (month) => api.get('/expenses/summary', { params: { month } }),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const withdrawalsAPI = {
  getAll: (params) => api.get('/withdrawals', { params }),
  getSummary: (month) => api.get('/withdrawals/summary', { params: { month } }),
  create: (data) => api.post('/withdrawals', data),
  delete: (id) => api.delete(`/withdrawals/${id}`),
};

export const reportsAPI = {
  sales: (params) => api.get('/reports/sales', { params }),
  inventory: () => api.get('/reports/inventory'),
  products: (params) => api.get('/reports/products', { params }),
  staff: (params) => api.get('/reports/staff', { params }),
  expenses: (params) => api.get('/reports/expenses', { params }),
  profit: (params) => api.get('/reports/profit', { params }),
  exportCsv: (type, params) => api.get(`/reports/export/${type}`, { params, responseType: 'blob' }),
};

export default api;
