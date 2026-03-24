import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const alertService = {
  getAllAlerts: async (page = 0, size = 10, sortBy = 'timestamp', sortDir = 'desc') => {
    const response = await api.get('/alerts', {
      params: { page, size, sortBy, sortDir }
    });
    return response.data;
  },

  getAlertById: async (id) => {
    const response = await api.get(`/alerts/${id}`);
    return response.data;
  },

  updateAlertStatus: async (id, status) => {
    const response = await api.put(`/alerts/${id}`, null, {
      params: { status }
    });
    return response.data;
  },

  deleteAlert: async (id) => {
    const response = await api.delete(`/alerts/${id}`);
    return response.data;
  }
};

export default api;
