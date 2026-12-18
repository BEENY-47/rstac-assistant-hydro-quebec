import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('rstac_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const isAuthCall = err.config?.url?.includes('/auth/');
    if (err.response?.status === 401 && !isAuthCall && typeof window !== 'undefined') {
      localStorage.removeItem('rstac_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const projectsApi = {
  getAll: (params?: any) => api.get('/projects', { params }).then(r => r.data),
  getOne: (id: string) => api.get(`/projects/${id}`).then(r => r.data),
  getDashboard: () => api.get('/projects/dashboard').then(r => r.data),
  search: (q: string) => api.get('/projects/search', { params: { q } }).then(r => r.data),
  create: (data: any) => api.post('/projects', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/projects/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/projects/${id}`).then(r => r.data),
};

export const notesApi = {
  getAll: (projectId: string) => api.get(`/projects/${projectId}/notes`).then(r => r.data),
  create: (projectId: string, data: any) => api.post(`/projects/${projectId}/notes`, data).then(r => r.data),
  delete: (projectId: string, id: string) => api.delete(`/projects/${projectId}/notes/${id}`).then(r => r.data),
};

export const aiApi = {
  reformuler: (texte: string) => api.post('/ai/reformuler', { texte }).then(r => r.data),
  chat: (message: string) => api.post('/ai/chat', { message }).then(r => r.data),
  resumeDuJour: () => api.get('/ai/resume-du-jour').then(r => r.data),
};

export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }).then(r => r.data),
  register: (email: string, password: string, nom: string) => api.post('/auth/register', { email, password, nom }).then(r => r.data),
};

export default api;
