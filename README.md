# Evolve

A platform where student innovators find teammates, mentors and investors for their projects.

**Live:** https://evolve-website-wheat.vercel.app

<!-- Add 2-3 screenshots here: landing page, student dashboard, AI matches -->

## Features

- Separate dashboards for students, mentors and investors
- Sign-in with email and password, Google or GitHub
- AI matching: ranks people for a project using Gemini embeddings and cosine similarity
- Real-time chat with typing indicators (Socket.IO)
- Project bounties that members can claim with submitted work
- Notifications, connection requests and an investor watchlist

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

The API runs on port 5000 and the frontend on port 5173.

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=
JWT_SECRET=
FRONTEND_URL=http://localhost:5173
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GEMINI_API_KEY=
ML_SERVICE_URL=
```
