# Evolve

A platform where student innovators find teammates, mentors and investors for their projects.

**Live:** https://evolve-iota-peach.vercel.app

The API runs on a free Render instance, so the first request after a quiet period can take about a minute.

## Try the demo

Open [the login page](https://evolve-iota-peach.vercel.app/get-started) and pick **Student**, **Mentor** or **Investor** under the login form. There is no sign up and no password.

The people and projects in the demo are made up. Demo accounts can look at everything but cannot change data, and AI matching works on the sample projects.

## Features

- Separate dashboards for students, mentors and investors
- Sign-in with email and password, Google or GitHub
- AI matching: ranks people for a project using Gemini embeddings and cosine similarity
- If Gemini is unavailable, matching falls back to shared skills, and the page says it is not an AI result
- Real-time chat with typing indicators (Socket.IO)
- Project bounties that members can claim with submitted work
- Notifications, connection requests and an investor watchlist

## Screenshots

Taken from a local run with sample data.

**Landing page**

![Landing page](docs/screenshots/landing.jpg)

**Student dashboard**

![Student dashboard](docs/screenshots/dashboard.png)

**AI mentor finder**

![AI mentor finder](docs/screenshots/find-mentors.png)

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, GSAP
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), Socket.IO, Passport
- **AI:** Google Gemini
- **Security:** Helmet, rate limiting, JWT

## Run locally

```bash
git clone https://github.com/16ritikpandey/Evolve.git
cd Evolve/backend
npm install
npm run dev
```

In a second terminal:

```bash
cd Evolve/frontend
npm install
npm run dev
```

The API runs on port 5000 and the frontend on port 5174.

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=
JWT_SECRET=
FRONTEND_URL=http://localhost:5174
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GEMINI_API_KEY=
ML_SERVICE_URL=
```

Google and GitHub login are optional: without their client IDs the server starts with email login only.

`frontend/.env` (see `frontend/.env.example`) sets `VITE_API_URL` and, when social login is set up, `VITE_SOCIAL_LOGINS=google,github`.

Set `DEMO_MODE=true` for the backend and `VITE_DEMO_LOGIN=true` for the frontend to get the demo login. On start, the backend adds the sample data from `backend/demo` and clears anything other users left on the demo accounts.

## Deploy

- **Backend:** Render, from `render.yaml`. It asks for `MONGO_URI`, `FRONTEND_URL` and `GEMINI_API_KEY`.
- **Frontend:** Vercel, with `frontend` as the root directory and `VITE_API_URL` set to the Render URL.

## Tests

```bash
cd backend && npm test
cd frontend && npm run lint
```

Backend tests run the real Express app against a temporary in-memory MongoDB, so they need no `.env`. GitHub Actions runs the tests, lint and frontend build on every push.
