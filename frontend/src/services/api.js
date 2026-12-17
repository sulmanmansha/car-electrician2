import axios from 'axios';

/**
 * Pre-configured Axios instance used across the app.
 * In development, Vite proxies "/api" requests to the Express
 * backend (see vite.config.js), so we can use a relative URL.
 * In production, set VITE_API_URL to your backend's full URL.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

export default api;
