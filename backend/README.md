# SSE To-Do Backend (Vercel Serverless Functions)

Zero-Express **Vercel Serverless Functions** backend for **SSE To-Do** (`sse.world.todo`), powered by MongoDB (Mongoose with warm connection caching) and **SSE Accounts** (`sse-account-web` Better Auth OAuth 2.1).

Uses **9 serverless functions** total, fitting cleanly inside Vercel's free Hobby plan limit (12 functions).

## Authentication & Identity Rules
- The mobile app authenticates directly with **SSE Accounts** using OAuth 2.1 + PKCE (public native client — no `client_secret` needed).
- Every `/api/*` data endpoint strictly verifies `Authorization: Bearer <SSE_ACCESS_TOKEN>` against `${SSE_ACCOUNTS_ISSUER}/api/auth/oauth2/userinfo`.
- User **name, email, and profile photo** are read-only and automatically synced from SSE Accounts — clients cannot modify them.

## Vercel Environment Variables

Set these 3 variables in **Vercel Project → Settings → Environment Variables**:

- `MONGODB_URI` — your MongoDB Atlas connection string
- `SSE_ACCOUNTS_ISSUER` — `https://sse-account.vercel.app`
- `CORS_ORIGIN` — `*`

## Endpoints

| Method | Path | Function |
| --- | --- | --- |
| `GET` | `/api/health` (or `/health`) | `api/health.js` |
| `GET` | `/api/sync` | `api/sync.js` |
| `GET` | `/api/me` (read-only, SSE Accounts synced) | `api/me.js` |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/tasks` & `/api/tasks/:id` | `api/tasks.js` |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/events` & `/api/events/:id` | `api/events.js` |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/goals` & `/api/goals/:id` | `api/goals.js` |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/notes` & `/api/notes/:id` | `api/notes.js` |
| `PUT` | `/api/categories` | `api/categories.js` |
| `PATCH` | `/api/settings` | `api/settings.js` |
