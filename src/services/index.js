import api from './api';

export const authService = {
  login: async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },
  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get('/auth/profile');
    return res.data;
  },
};

export const employeeService = {
  getAll: async (params) => {
    const res = await api.get('/employees', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/employees/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/employees', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/employees/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/employees/${id}`);
    return res.data;
  },
};

export const departmentService = {
  getAll: async (params) => {
    const res = await api.get('/departments', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/departments/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/departments', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/departments/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/departments/${id}`);
    return res.data;
  },
};

export const appraisalService = {
  getAll: async (params) => {
    const res = await api.get('/appraisals', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/appraisals/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/appraisals', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/appraisals/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/appraisals/${id}`);
    return res.data;
  },
};

export const dailyWorkService = {
  getAll: async (params) => {
    const res = await api.get('/dailyworks', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/dailyworks/${id}`);
    return res.data;
  },
  createOrUpdate: async (data) => {
    const res = await api.post('/dailyworks', data);
    return res.data;
  },
};

export const dashboardService = {
  getMetrics: async () => {
    const res = await api.get('/dashboard');
    return res.data;
  },
};
