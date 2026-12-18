import axios from 'axios';

/**
 * Pre-configured Axios instance used across the app.
 * In development, Vite proxies "/api" requests to the Express
 * backend (see vite.config.js), so we can use a relative URL.
 * In production, set VITE_API_URL to your backend's full URL.
 */
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiRoot = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, '')
  : '/api';
const baseURL = apiRoot.endsWith('/api') ? apiRoot : `${apiRoot}/api`;

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

export default api;
