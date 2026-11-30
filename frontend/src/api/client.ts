import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const key = import.meta.env.VITE_API_KEY;
  if (key && config.method && config.method !== 'get') {
    config.headers.Authorization = `Bearer ${key}`;
  }
  return config;
});
