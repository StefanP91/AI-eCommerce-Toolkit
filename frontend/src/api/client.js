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

    // Log hard failures (avoid recursion on the logger endpoint itself).
    const requestUrl = String(config.url || '');
    if (
      status
      && status >= 400
      && !requestUrl.includes('/client-errors')
      && (status === 429 || status >= 500)
    ) {
      try {
        const payload = JSON.stringify({
          type: 'api_error',
          message: `API ${status}: ${config.method?.toUpperCase() || 'GET'} ${requestUrl}`,
          source: requestUrl,
          url: window.location.href.slice(0, 1000),
          path: window.location.pathname.slice(0, 255),
        });
        if (navigator.sendBeacon) {
          const blob = new Blob([payload], { type: 'application/json' });
          navigator.sendBeacon(
            `${api.defaults.baseURL}/client-errors`,
            blob,
          );
        }
      } catch {
        // ignore
      }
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
