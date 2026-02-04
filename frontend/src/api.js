import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (username, email, password, full_name) =>
    api.post('/signup', { username, email, password, full_name }),
  login: (username, password) =>
    api.post('/login', { username, password }, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }),
};

export const profileAPI = {
  getProfile: () => api.get('/me'),
  updateProfile: (email, full_name) =>
    api.put('/me', { email, full_name }),
};

export const notesAPI = {
  createNote: (title, content) =>
    api.post('/notes', { title, content }),
  getNotes: () => api.get('/notes'),
  getNote: (id) => api.get(`/notes/${id}`),
  updateNote: (id, title, content) =>
    api.put(`/notes/${id}`, { title, content }),
  deleteNote: (id) => api.delete(`/notes/${id}`),
};

export default api;
