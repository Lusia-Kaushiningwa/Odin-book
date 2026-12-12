# Odin-Book

Social media clone: **Express + Prisma + PostgreSQL** backend, **React (Vite)** frontend.

Features: sign in (username/password with passport-local, plus guest sign-in), follow requests with accept/decline,
posts (text + optional image URL), likes, comments, a feed of your posts and people you follow,
a people directory, profiles with Gravatar photos (editable), Faker seed data.

## Run it locally

You need Node 18+ and a PostgreSQL database.

```bash
# 1. Backend
cd backend
cp .env.example .env        # then edit DATABASE_URL and SESSION_SECRET
npm install
npx prisma migrate dev --name init
npm run seed                # optional: fake users (password: password123)
npm run dev                 # API on http://localhost:3000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # app on http://localhost:5173
```

## Deploy (single service, e.g. Render / Railway)

1. Build the frontend: `cd frontend && npm install && npm run build`
2. The backend serves `frontend/dist` automatically when it exists.
3. Set env vars: `DATABASE_URL`, `SESSION_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (your site URL).
4. Build command: `cd frontend && npm install && npm run build && cd ../backend && npm install && npx prisma generate && npx prisma migrate deploy`
5. Start command: `cd backend && npm start`
