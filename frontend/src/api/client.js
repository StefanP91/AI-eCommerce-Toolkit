import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const config = error.config || {};

    // One automatic retry for transient CDN/host rate limits.
    if (status === 429 && !config.__retried429) {
      config.__retried429 = true;
      const retryAfter = Number(error.response?.headers?.['retry-after'] || 2);
      const waitMs = Number.isFinite(retryAfter) ? Math.min(Math.max(retryAfter, 1), 8) * 1000 : 2000;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      return api.request(config);
    }

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    if (status === 403 && error.response?.data?.message?.includes('suspended')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
