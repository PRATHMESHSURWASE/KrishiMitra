import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('krishimitra_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err?.response?.data?.error ||
      err?.message ||
      'Unable to reach KrishiMitra server. Check your connection.';
    return Promise.reject(new Error(message));
  }
);

export function saveOfflineCache(key: string, data: unknown) {
  try {
    localStorage.setItem(`km_cache_${key}`, JSON.stringify({ savedAt: new Date().toISOString(), data }));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflineCache<T>(key: string): { savedAt: string; data: T } | null {
  try {
    const raw = localStorage.getItem(`km_cache_${key}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
