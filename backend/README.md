# SSE To-Do Backend (Vercel Serverless Functions)

Zero-Express **Vercel Serverless Functions** backend for **SSE To-Do** (`sse.world.todo`), powered by MongoDB (Mongoose with warm connection caching) and **SSE Accounts** (`sse-account-web` Better Auth OAuth 2.1).

Uses **10 serverless functions** total, fitting cleanly inside Vercel's free Hobby plan limit (12 functions).

## Authentication & Identity Rules
- `POST /api/auth/token` exchanges OAuth authorization codes (with PKCE) and refresh tokens against `${SSE_ACCOUNTS_ISSUER}/api/auth/oauth2/token` using `SSE_CLIENT_ID` + `SSE_CLIENT_SECRET` (kept safely on Vercel, never shipped in the APK).
- Every `/api/*` data endpoint strictly verifies `Authorization: Bearer <SSE_ACCESS_TOKEN>` against `${SSE_ACCOUNTS_ISSUER}/api/auth/oauth2/userinfo`.
- User **name, email, and profile photo** are read-only and automatically synced from SSE Accounts — clients cannot modify them.

## Vercel Environment Variables

Set these in **Vercel Project → Settings → Environment Variables**:

- `MONGODB_URI` — your MongoDB Atlas connection string
- `SSE_ACCOUNTS_ISSUER` — `https://sse-account.vercel.app`
- `SSE_CLIENT_ID` — `eQLQTinInbejFggIBELSuLnjDUMIiQpn`
- `SSE_CLIENT_SECRET` — your OAuth Client Secret from SSE Accounts *(leave blank only if your OAuth client is marked Public)*
- `CORS_ORIGIN` — `*`

## Endpoints

| Method | Path | Function |
| --- | --- | --- |
| `GET` | `/api/health` (or `/health`) | `api/health.js` |
| `POST` | `/api/auth/token` | `api/auth.js` |
| `GET` | `/api/sync` | `api/sync.js` |
| `GET` | `/api/me` (read-only, SSE Accounts synced) | `api/me.js` |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/tasks` & `/api/tasks/:id` | `api/tasks.js` |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/events` & `/api/events/:id` | `api/events.js` |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/goals` & `/api/goals/:id` | `api/goals.js` |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/notes` & `/api/notes/:id` | `api/notes.js` |
| `PUT` | `/api/categories` | `api/categories.js` |
| `PATCH` | `/api/settings` | `api/settings.js` |
