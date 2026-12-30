export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

// Comma separated list of the providers set up on the backend, e.g. "google,github"
export const SOCIAL_LOGINS = (import.meta.env.VITE_SOCIAL_LOGINS || '')
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
