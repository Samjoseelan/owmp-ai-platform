import api from './axios';
import * as mock from '../mock';

// Set to true to always fallback to mock data when API fails or returns empty
const MOCK_ENABLED = true;

/**
 * Wraps an API call with mock data fallback logic.
 * If the API call fails or returns an empty result, it returns the provided mock data instead.
 */
const withMock = async (promise, mockData) => {
  try {
    const res = await promise;
    // Fallback if data is empty or missing
    if (MOCK_ENABLED && res.data?.success && (!res.data.data || (Array.isArray(res.data.data) && res.data.data.length === 0))) {
      const data = typeof mockData === 'function' ? mockData() : mockData;
      return { data: { success: true, data, isMock: true } };
    }
    return res;
  } catch (err) {
    if (MOCK_ENABLED) {
      console.warn('API unavailable, using mock fallback');
      const data = typeof mockData === 'function' ? mockData() : mockData;
      return { data: { success: true, data, isMock: true } };
    }
    throw err;
  }
};

// Auth
export const authAPI = {
  login: async (data) => {
    try {
      return await api.post('/api/auth/login', data);
    } catch (err) {
      if (MOCK_ENABLED) {
        const email = data.email?.toLowerCase();
        let role = '';
        let name = '';

        if (email?.includes('admin')) { role = 'admin'; name = 'System Administrator'; }
        else if (email?.includes('hr')) { role = 'hr'; name = 'Sarah Jenkins'; }
        else if (email?.includes('pmo')) { role = 'pmo'; name = 'Michael Chen'; }
        else if (email?.includes('intern')) { role = 'intern'; name = 'John Doe'; }

        if (role) {
          const mockToken = `mock-jwt-token-${role}-${Date.now()}`;
          const mockId = role === 'intern' ? 'u1' : role === 'hr' ? 'u2' : role === 'pmo' ? 'u3' : 'u4';
          return {
            data: {
              success: true,
              token: mockToken,
              user: {
                _id: mockId,
                name, email, role,
                department: role === 'intern' ? 'Engineering' : 'Management'
              }
            }
          };
        }
      }
      throw err;
    }
  },
  me: async () => {
    try {
      return await api.get('/api/auth/me');
    } catch (err) {
      if (MOCK_ENABLED) {
        const token = localStorage.getItem('owms_token');
        if (token && token.startsWith('mock-jwt-token')) {
          // Extract role from token: mock-jwt-token-ROLE-TIMESTAMP
          const parts = token.split('-');
          const role = parts[3] || 'admin'; 
          
          let name = 'Session User';
          if (role === 'admin') name = 'System Administrator';
          else if (role === 'hr') name = 'Sarah Jenkins';
          else if (role === 'pmo') name = 'Michael Chen';
          else if (role === 'intern') name = 'John Doe';

          const mockId = role === 'intern' ? 'u1' : role === 'hr' ? 'u2' : role === 'pmo' ? 'u3' : 'u4';

          return {
            data: {
              success: true,
              user: {
                _id: mockId,
                name,
                role,
                email: `${role}@movicloudlabs.com`
              }
            }
          };
        }
      }
      throw err;
    }
  },
  register: (data) => api.post('/api/auth/register', data),
};

// Users
export const usersAPI = {
  getAll: (params) => withMock(api.get('/api/users', { params }), mock.mockUsers),
  getById: (id) => api.get(`/api/users/${id}`),
  getStipendDue: () => api.get('/api/users/stipend-due'),
  getMe: () => api.get('/api/users/me'),
  updateMe: (data) => api.patch('/api/users/me', data),
  create: (data) => api.post('/api/users', data),
  update: (id, data) => api.patch(`/api/users/${id}`, data),
  delete: (id) => api.delete(`/api/users/${id}`),
};

// Tasks
export const tasksAPI = {
  getAll: (params) => withMock(api.get('/api/tasks', { params }), mock.mockTasks),
  create: (data) => withMock(api.post('/api/tasks', data), { ...data, _id: `t-${Date.now()}` }),
  updateStatus: (id, status) => withMock(api.patch(`/api/tasks/${id}/status`, { status }), { _id: id, status }),
  approve: (id) => withMock(api.patch(`/api/tasks/${id}/approve`), { success: true }),
  reject: (id) => withMock(api.patch(`/api/tasks/${id}/reject`), { success: true }),
  delete: (id) => api.delete(`/api/tasks/${id}`),
};

// Projects
export const projectsAPI = {
  getAll: () => withMock(api.get('/api/projects'), mock.mockProjects),
  getById: (id) => api.get(`/api/projects/${id}`),
  create: (data) => withMock(api.post('/api/projects', data), { ...data, _id: `p-${Date.now()}`, progress: 0 }),
  update: (id, data) => api.patch(`/api/projects/${id}`, data),
  progress: (id) => api.get(`/api/projects/${id}/progress`),
};

// Status Updates
export const statusAPI = {
  getAll: (params) => withMock(api.get('/api/status-updates', { params }), mock.mockStatusUpdates),
  create: (data) => api.post('/api/status-updates', data),
};

// Attendance
export const attendanceAPI = {
  getAll: (params) => withMock(api.get('/api/attendance', { params }), mock.mockAttendance),
  mark: (data) => api.post('/api/attendance', data),
  update: (id, data) => api.patch(`/api/attendance/${id}`, data),
};

// Documents
export const documentsAPI = {
  getAll: (params) => withMock(api.get('/api/documents', { params }), mock.mockDocuments),
  upload: (formData) => api.post('/api/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  download: (id) => api.get(`/api/documents/${id}/download`, { responseType: 'blob' }),
  delete: (id) => withMock(api.delete(`/api/documents/${id}`), { success: true }),
};

// Messages
export const messagesAPI = {
  getAll: (userId = 'all', params) => {
    const getMyId = () => {
      try {
        const token = localStorage.getItem('owms_token');
        if (token && token.startsWith('mock-jwt-token')) {
          return 'u-mock-' + (token.split('-')[3] || 'intern');
        }
      } catch (e) {}
      return 'u-mock-intern';
    };
    return withMock(
      api.get(`/api/messages/${userId}`, { params }), 
      () => mock.getMockMessagesForUser(userId, getMyId())
    );
  },
  send: (data) => api.post('/api/messages', data),
  markRead: (id) => api.patch(`/api/messages/${id}/read`),
};

// Performance
export const performanceAPI = {
  getAll: (params) => withMock(api.get('/api/performance', { params }), mock.mockPerformance),
  create: (data) => api.post('/api/performance', data),
  update: (id, data) => api.patch(`/api/performance/${id}`, data),
};

// Resources
export const resourcesAPI = {
  getAll: (params) => withMock(api.get('/api/resources', { params }), mock.mockResources),
  create: (data) => api.post('/api/resources', data),
  delete: (id) => api.delete(`/api/resources/${id}`),
};

// Milestones
export const milestonesAPI = {
  getAll: (params) => withMock(api.get('/api/milestones', { params }), mock.mockMilestones),
  create: (data) => withMock(api.post('/api/milestones', data), { ...data, _id: `m-${Date.now()}` }),
  update: (id, data) => withMock(api.patch(`/api/milestones/${id}`, data), { _id: id, ...data }),
  delete: (id) => api.delete(`/api/milestones/${id}`),
};

// Announcements
export const announcementsAPI = {
  getAll: () => withMock(api.get('/api/announcements'), mock.mockAnnouncements),
  create: (data) => api.post('/api/announcements', data),
};

// Admin
export const adminAPI = {
  kpis: () => api.get('/api/admin/kpis'),
  analytics: () => api.get('/api/admin/analytics'),
};

// Payments
export const paymentsAPI = {
  getAll: (params) => withMock(api.get('/api/payments', { params }), mock.mockPayments),
  getMy: () => withMock(api.get('/api/payments/my'), mock.mockPayments),
  create: (data) => withMock(api.post('/api/payments', data), { ...data, _id: `pay-${Date.now()}`, createdAt: new Date().toISOString() }),
  update: (id, data) => withMock(api.patch(`/api/payments/${id}`, data), { _id: id, ...data }),
  delete: (id) => api.delete(`/api/payments/${id}`),
};

// Meetings
export const meetingsAPI = {
  getAll: () => withMock(Promise.resolve({ data: { success: true, data: [] } }), mock.mockMeetings),
};

export default api;
