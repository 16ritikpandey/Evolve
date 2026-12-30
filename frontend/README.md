# Evolve frontend

React 19 app built with Vite and Tailwind CSS. Setup steps are in the [main README](../README.md).

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:5174 |
| `npm run build` | Production build in `dist/` |
| `npm run lint` | ESLint |

## Structure

- `src/pages` - route pages, grouped by role (`student`, `mentor`, `investor`, `shared`)
- `src/components` - reusable UI, grouped the same way
- `src/layouts` - page shells for each role
- `src/context/AuthContext.jsx` - logged-in user and socket events
- `src/services` - API client and Socket.IO connection
