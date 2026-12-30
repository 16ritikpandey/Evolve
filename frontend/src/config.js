export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

// Shows the "Try the demo" buttons. The backend needs DEMO_MODE=true as well.
export const DEMO_LOGIN = import.meta.env.VITE_DEMO_LOGIN === 'true';

// Comma separated list of the providers set up on the backend, e.g. "google,github"
export const SOCIAL_LOGINS = (import.meta.env.VITE_SOCIAL_LOGINS || '')
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);

export const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/16ritikpandey' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ritik-pandey-5883532a7' },
];
