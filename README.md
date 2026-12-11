# PostX

AI-assisted publishing studio for X (Twitter), built with Next.js, Express, and SQLite.

PostX separates **application authentication** (email/password, Google OAuth, GitHub OAuth) from **X publishing authorization** (OAuth 2.0 with PKCE), keeping each user's X tokens isolated on the server.

## Technologies

- **Frontend (`my-app/`)**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide icons
- **Backend (`src/`)**: Node.js 22, Express 4, SQLite (`better-sqlite3`), `bcryptjs`, `cookie-parser`, `cors`
- **Integrations**: Google OAuth 2.0, GitHub OAuth 2.0, X API v2 (OAuth 2.0 PKCE + `/2/tweets`), Gemini / OpenAI REST APIs

## Installation

1. Install backend and frontend dependencies:

   ```bash
   npm install
   npm --prefix my-app install
   ```

2. Configure environment variables:
   - Copy `.env.example` to `.env` in the project root (or `src/.env`) and fill in your credentials.
   - Ensure `my-app/.env.local` contains `NEXT_PUBLIC_API_URL=http://localhost:5000`.

## Environment & OAuth Setup

### 1. Core Secrets

- `SESSION_SECRET`: Long random string used to sign/HMAC session tokens.
- `FRONTEND_URL`: `http://localhost:3000` in development.
- `BACKEND_URL`: `http://localhost:5000` in development.

### 2. Google OAuth Setup

1. Open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials) and create an **OAuth client ID** (Web application).
2. Add authorized redirect URI: `http://localhost:5000/auth/google/callback`.
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in `.env`.

### 3. GitHub OAuth Setup

1. Open [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers) and create a **New OAuth App**.
2. Set Authorization callback URL to `http://localhost:5000/auth/github/callback`.
3. Set `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `GITHUB_CALLBACK_URL` in `.env`.

### 4. X (Twitter) OAuth 2.0 Setup

1. Open the [X Developer Portal](https://developer.x.com) and enable OAuth 2.0 User Authentication on your App.
2. Set App permissions to **Read and write** and Type of App to **Web App** (or Native/Public if not using a client secret).
3. Set Callback URI to `http://localhost:5000/auth/x/callback` (must match `X_CALLBACK_URL` exactly).
4. Required scopes: `tweet.read`, `tweet.write`, `users.read`, `offline.access`.
5. Set `X_CLIENT_ID`, `X_CLIENT_SECRET`, and `X_CALLBACK_URL` in `.env`.

### 5. AI Post Generation (Optional)

Add either `GEMINI_API_KEY` or `OPENAI_API_KEY` to `.env` to enable the Studio AI Draft Brief. Manual drafting, previewing, and publishing work regardless of AI keys.

## Running in Development

Run both the Express API (`http://localhost:5000`) and Next.js frontend (`http://localhost:3000`) from the repository root:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:api
npm run dev:web
```

## Production Build

```bash
npm run build
NODE_ENV=production npm start
NODE_ENV=production npm --prefix my-app run start
```

## Key API Endpoints

### Application Authentication (`/auth`)

- `GET /auth/providers` — Configured OAuth / AI capabilities
- `GET /auth/session` — Current application session and connected X summary
- `GET /auth/me` — Authenticated user profile (`401` if unauthenticated)
- `POST /auth/register` — Register with `{ name, email, password }`
- `POST /auth/login` — Sign in with `{ email, password }`
- `POST /auth/logout` — Revoke session and clear HTTP-only cookie
- `PATCH /auth/profile` — Update user display name
- `PATCH /auth/password` — Set or update password
- `DELETE /auth/account` — Delete account and all associated records
- `GET /auth/google` & `GET /auth/google/callback` — Google OAuth 2.0 flow
- `GET /auth/github` & `GET /auth/github/callback` — GitHub OAuth 2.0 flow

### X Integration & AI (`/auth/x` and `/api/x`)

- `GET /auth/x` — Start X OAuth 2.0 PKCE flow (requires app authentication)
- `GET /auth/x/callback` — X OAuth callback, exchanges code and saves user-scoped tokens
- `GET /auth/x/status` — Current user's X connection status
- `POST /auth/x/disconnect` — Disconnect the current user's X account
- `POST /api/x/ai/generate` — Generate 3 AI post drafts from `{ topic, tone, format, context, includeHashtags }`
- `POST /auth/x/post` (or `POST /api/x/post`) — Publish `{ text }` to the user's connected X account
- `GET /api/x/posts` — List the authenticated user's publishing history

### Health

- `GET /health` — API health check
