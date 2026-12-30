# SSE To-Do Backend (Vercel Serverless Functions)

Zero-Express **Vercel Serverless Functions** backend for **SSE To-Do** (`sse.world.todo`), powered by MongoDB (Mongoose with warm connection caching) and strict **SSE Accounts** OAuth Bearer token verification.

Uses **9 serverless functions** total, fitting cleanly inside Vercel's free Hobby plan limit (12 functions).

## Authentication & Identity Rules
- Every `/api/*` endpoint (except `/api/health`) strictly verifies the `Authorization: Bearer <SSE_ACCESS_TOKEN>` against `${SSE_ACCOUNTS_ISSUER}/oauth2/userinfo`.
- User **name, email, and profile photo** are read-only and automatically synced from SSE Accounts — clients cannot edit them.

## Deploy to Vercel

### Option A: GitHub Import (Recommended)
1. Push this repo to GitHub.
2. In [Vercel](https://vercel.com/new), import the repo and set **Root Directory** to `backend`.
3. Add Environment Variables in Vercel Project Settings:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `SSE_ACCOUNTS_ISSUER` — `https://accounts.sse.world`
   - `CORS_ORIGIN` — `*`
4. Click **Deploy**.

### Option B: Vercel CLI
```bash
cd backend
npm install
vercel --prod
```

Check health after deploy:
```bash
curl https://<your-project>.vercel.app/api/health
```

## Connect the Mobile App

Set your Vercel URL in `app.json` → `expo.extra.apiBaseUrl`:
```json
"apiBaseUrl": "https://<your-project>.vercel.app"
```
Or pass `EXPO_PUBLIC_API_URL=https://<your-project>.vercel.app` at build time. When left blank or offline, the app runs 100% offline-first using local AsyncStorage.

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
