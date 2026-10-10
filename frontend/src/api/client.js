import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vs_expense_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token expiry / 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect if on protected route
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('vs_expense_token');
        localStorage.removeItem('vs_expense_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  memberLogin: (data) => api.post('/auth/member-login', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
};

export const houseApi = {
  getAll: (params) => api.get('/houses', { params }),
  getById: (id) => api.get(`/houses/${id}`),
  create: (data) => api.post('/houses', data),
  update: (id, data) => api.put(`/houses/${id}`, data),
  delete: (id) => api.delete(`/houses/${id}`),
  getFinancialSummary: (id) => api.get(`/houses/${id}/financial-summary`),
};

export const roomApi = {
  getAll: (params) => api.get('/rooms', { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
  getFinancialSummary: (id) => api.get(`/rooms/${id}/financial-summary`),
};

export const memberApi = {
  getAll: (params) => api.get('/members', { params }),
  getById: (id) => api.get(`/members/${id}`),
  create: (data) => api.post('/members', data),
  update: (id, data) => api.put(`/members/${id}`, data),
  deactivate: (id) => api.delete(`/members/${id}`),
  getFinancialSummary: (id) => api.get(`/members/${id}/financial-summary`),
};

export const categoryApi = {
  getAll: () => api.get('/expense-categories'),
  getById: (id) => api.get(`/expense-categories/${id}`),
  create: (data) => api.post('/expense-categories', data),
  update: (id, data) => api.put(`/expense-categories/${id}`, data),
};

export const billApi = {
  getAll: (params) => api.get('/bills', { params }),
  getById: (id) => api.get(`/bills/${id}`),
  previewAllocation: (data) => api.post('/bills/preview-allocation', data),
  create: (data) => api.post('/bills', data),
  cancel: (id) => api.post(`/bills/${id}/cancel`),
};

export const paymentApi = {
  getAll: (params) => api.get('/payments', { params }),
  getByMember: (memberId) => api.get(`/payments/member/${memberId}`),
  create: (data) => api.post('/payments', data),
  reverse: (id, data) => api.post(`/payments/${id}/reverse`, data),
};

export const expenseApi = {
  getAll: (params) => api.get('/expenses', { params }),
  getById: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const dashboardApi = {
  getStats: (month) => api.get('/dashboard/stats', { params: { month } }),
  getCharts: (months) => api.get('/dashboard/charts', { params: { months } }),
  getRecentActivity: () => api.get('/dashboard/recent'),
};

export const reportApi = {
  getMonthlyReport: (month) => api.get('/reports/monthly', { params: { month } }),
  exportExcelUrl: (month) => `/api/reports/export/excel?month=${encodeURIComponent(month || '')}`,
  exportPdfUrl: (month) => `/api/reports/export/pdf?month=${encodeURIComponent(month || '')}`,
};

export const auditApi = {
  getAll: (params) => api.get('/audit-logs', { params }),
};

export const seedApi = {
  seedSampleData: () => api.post('/seed/sample-data'),
  resetData: () => api.post('/seed/reset'),
};

export const settingsApi = {
  getAll: () => api.get('/settings'),
  getByKey: (key) => api.get(`/settings/${key}`),
  update: (key, value) => api.put(`/settings/${key}`, { value }),
  updateBatch: (settingsMap) => api.put('/settings/batch', settingsMap),
};

export const backupApi = {
  exportData: () => api.get('/backup/export'),
  importData: (jsonData) => api.post('/backup/import', jsonData),
};

export const portalApi = {
  getDashboard: (memberId) => api.get('/portal/dashboard', { params: { memberId } }),
};

export default api;
