<!-- PostX project documentation -->

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=27&duration=2800&pause=900&color=7C7C86&center=true&vCenter=true&width=760&height=72&lines=PostX+%E2%80%94+Social+Publishing+Studio;Create.+Publish.+Understand.;One+workspace.+X+and+LinkedIn." alt="Animated PostX headline" />

<p><strong>A platform-aware social publishing studio with AI-assisted writing for X and LinkedIn.</strong></p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5.1-111111?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.5.1" />
  <img src="https://img.shields.io/badge/React-19-111111?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Express-4-111111?style=for-the-badge&logo=express&logoColor=white" alt="Express 4" />
  <img src="https://img.shields.io/badge/SQLite-better--sqlite3-111111?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/AI-Gemini%20%7C%20OpenAI-111111?style=for-the-badge" alt="Gemini and OpenAI" />
</p>

<p>
  <a href="#overview">Overview</a> ·
  <a href="#features">Features</a> ·
  <a href="#application-workflow">Workflow</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Setup</a> ·
  <a href="#api-reference">API</a> ·
  <a href="#limitations-and-access-requirements">Limitations</a>
</p>

</div>

---

## Overview

**PostX** is a full-stack social publishing application for managing content workflows for **X and LinkedIn** from one workspace.

The two platforms have separate studios, AI prompt logic, account connections, publishing services, and publishing records. Shared application features—authentication, account settings, navigation, and theme preferences—sit around those independent platform workflows.

PostX is designed around a simple loop:

**Connect an account → create or generate content → review and edit → publish → inspect available history and insights.**

> PostX does not bypass platform API restrictions. Publishing, reading posts, and analytics work only when the relevant developer application access, OAuth scopes, account permissions, and API limits allow them.

## Features

### Shared application

- Register and sign in using email and password.
- Sign in with Google or GitHub OAuth when configured.
- HTTP-only cookie-based application sessions.
- A shared navigation shell with an X / LinkedIn platform switcher.
- Separate connection management for X and LinkedIn.
- Light, dark, and system appearance preferences.
- Update profile name and add or change an account password.
- Sign out and delete the PostX account.

### X Studio

- Connect an X member account using OAuth 2.0 Authorization Code Flow with PKCE.
- Request the `tweet.read`, `tweet.write`, `users.read`, and `offline.access` scopes.
- Generate three post variations using Gemini or OpenAI.
- Select a writing tone and post format, provide context, and optionally include hashtags.
- Edit a draft in the composer and see a live post preview.
- Calculate X's weighted character length, including the 23-character URL weighting rule.
- Publish text posts through the X API v2.
- Refresh expiring access tokens when a refresh token is available.
- Keep a per-user record of successful and failed publish attempts.
- View, search, filter, copy, and reopen X publishing history.

### LinkedIn Studio

The LinkedIn workspace has its own composer and AI drafting service rather than reusing the X writing rules.

- Connect a LinkedIn member profile through LinkedIn OAuth.
- Generate three LinkedIn-native draft variations.
- Choose from professional, conversational, thought-leadership, technical, storytelling, and educational tones.
- Choose standard, story, how-to, opinion, announcement, and lessons-learned formats.
- Optionally add relevant hashtags and additional context.
- Edit posts up to the application's 3,000-character limit.
- Attach a JPG, PNG, or GIF image up to 5 MB.
- Publish text or image posts through LinkedIn's Posts and Images APIs.
- Browse posts retrieved from the connected LinkedIn profile, with pagination.
- Open lifetime account-level content metrics.
- Inspect individual post metrics using a LinkedIn post URN.
- View monthly engagement totals and a daily impressions trend.

**Important:** LinkedIn post reading and creator analytics are permission-gated. The interface can display these workspaces, but LinkedIn must approve the required API product and member permissions before the corresponding requests succeed. See [Limitations and access requirements](#limitations-and-access-requirements).

### AI providers

- Google Gemini and OpenAI chat completions are supported.
- `AI_PROVIDER=auto` selects a configured provider (Gemini first, then OpenAI).
- `AI_PROVIDER=gemini` or `AI_PROVIDER=openai` selects a provider explicitly.
- X and LinkedIn use separate prompt and validation logic.
- AI generation is optional; users can write and edit posts manually.

## Application workflow

1. **Create an account.** Register with email and password or use a configured Google/GitHub sign-in provider.
2. **Choose a platform.** Use the workspace switcher to open X Studio or LinkedIn Studio.
3. **Connect the platform account.** Complete the platform's OAuth flow from Connections.
4. **Create content.** Write manually or provide a brief to generate AI draft variations.
5. **Review the post.** Edit the selected draft, check the platform-specific constraints, and optionally attach a LinkedIn image.
6. **Publish.** Post through the connected member account.
7. **Review results.** Use X publishing history or LinkedIn's remote posts and analytics tabs, subject to API access.

## Architecture

The repository contains a Next.js frontend and an Express API. The browser sends credentialed requests to the backend. The backend owns application sessions, OAuth exchanges, social-platform access tokens, database operations, AI-provider calls, and publishing requests.

```mermaid
flowchart TB
    USER[User] --> WEB[Next.js / React workspace]
    WEB -->|fetch with credentials| API[Express API]
    API --> AUTH[Authentication and OAuth]
    API --> XCTRL[X controllers and services]
    API --> LICTRL[LinkedIn controllers and services]
    API --> AI[Platform-specific AI services]
    AUTH --> DB[(SQLite)]
    XCTRL --> DB
    LICTRL --> DB
    XCTRL --> XAPI[X API v2]
    LICTRL --> LAPI[LinkedIn REST API]
    AI --> GEM[Google Gemini]
    AI --> OAI[OpenAI]
    AUTH --> GOOGLE[Google OAuth]
    AUTH --> GITHUB[GitHub OAuth]
```

### Authentication and token boundaries

- **PostX authentication:** The backend creates application sessions and sends the session token in an HTTP-only cookie. Session tokens are hashed in the database.
- **Google and GitHub:** These providers authenticate the user into PostX; they do not connect the user's X or LinkedIn publishing account.
- **X connection:** OAuth 2.0 PKCE is used for the X member authorization flow. Access and refresh tokens are stored server-side.
- **LinkedIn connection:** LinkedIn OAuth is handled on the backend. The LinkedIn access token is stored server-side.
- **OAuth state:** Short-lived state records associate authorization callbacks with the initiating PostX user and redirect path.

### Data model

SQLite is configured with WAL mode and foreign-key enforcement. The current schema includes:

| Table | Responsibility |
| --- | --- |
| `users` | PostX user accounts |
| `oauth_accounts` | Google/GitHub identity links |
| `sessions` | Hashed application session tokens and expiry |
| `oauth_states` | Short-lived OAuth state and PKCE verifier data |
| `x_accounts` | One connected X account per PostX user, including server-side tokens |
| `linkedin_accounts` | One connected LinkedIn member account per PostX user |
| `posts` | X publishing attempts and outcomes |
| `linkedin_posts` | LinkedIn publishing attempts and outcomes |

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend framework | Next.js 16.5.1 |
| UI library | React 19.3.1 |
| Language | TypeScript in the frontend; JavaScript ES modules in the backend |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Backend | Node.js, Express 4.21.2 |
| Database | SQLite with better-sqlite3 |
| Password hashing | bcryptjs |
| Application session | HTTP-only cookies, cookie-parser |
| X integration | X API v2, OAuth 2.0 PKCE |
| LinkedIn integration | LinkedIn OAuth, Posts API, Images API, creator analytics endpoints |
| AI | Google Gemini API, OpenAI API |
| Development tooling | concurrently, nodemon, ESLint |

## Repository structure

The following is a high-level map of the current codebase:

```text
testing/
├── .env.example
├── package.json                 # Root API and workspace scripts
├── src/                         # Express backend
│   ├── server.js
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── x.controller.js
│   │   └── linkedin.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── x.routes.js
│   │   └── linkedin.route.js
│   ├── services/
│   │   ├── ai.service.js
│   │   ├── auth.service.js
│   │   ├── oauth.service.js
│   │   ├── x/
│   │   │   └── x.service.js
│   │   └── linkedin/
│   │       ├── ai.service.js
│   │       └── linkedin.service.js
│   └── utils/
└── client/                      # Next.js frontend
    ├── app/
    │   ├── dashboard/           # X Studio
    │   ├── linkedin/            # LinkedIn Studio
    │   ├── connections/
    │   ├── history/             # X publishing history
    │   ├── settings/
    │   ├── login/
    │   └── register/
    ├── components/
    │   ├── app-shell.tsx
    │   ├── studio-composer.tsx
    │   ├── linkedin-studio.tsx
    │   ├── x-connection-panel.tsx
    │   ├── linkedin-connection-panel.tsx
    │   ├── history-view.tsx
    │   └── settings-view.tsx
    └── lib/
        └── api.ts
```

## Getting started

### Prerequisites

- Node.js 20.9 or later (Node.js 22 is recommended).
- npm.
- Provider developer applications and credentials for the integrations you want to enable.

### 1. Clone the repository

```bash
git clone https://github.com/anuragsinghofficial2611/testing.git
cd testing
```

### 2. Install dependencies

Install the backend and frontend dependencies:

```bash
npm install
npm --prefix client install
```

### 3. Configure the backend

Create the root environment file:

```bash
cp .env.example .env
```

At minimum, set a strong `SESSION_SECRET`. Configure the provider credentials and callback URLs for the sign-in and publishing integrations you intend to use. All backend variables are documented in [Environment variables](#environment-variables).

The backend loads the root `.env` file (and also checks `src/.env`).

### 4. Configure the frontend

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

This is the base URL used by the frontend API client.

### 5. Start the application

Run both services from the repository root:

```bash
npm run dev
```

Default local addresses:

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Backend health check: http://localhost:5000/health

Run one service independently when needed:

```bash
npm run dev:api
npm run dev:web
```

### 6. Build and run for production

Build the frontend:

```bash
npm run build
```

The root `start` script starts only the Express API. After building the frontend, start it separately:

```bash
npm start
npm --prefix client run start
```

Deploy the frontend and backend with matching production URLs, HTTPS, OAuth callback configuration, and cookie settings.

## Environment variables

The root [`.env.example`](.env.example) is the definitive configuration template.

| Variable | Purpose |
| --- | --- |
| `PORT` | Express port; defaults to `5000` |
| `NODE_ENV` | Runtime environment |
| `BACKEND_URL` | Backend base URL and default OAuth callback origin |
| `FRONTEND_URL` | Frontend origin(s) allowed by CORS and used for OAuth redirects |
| `SESSION_SECRET` | Required application session secret |
| `DATABASE_PATH` | SQLite database file path |
| `COOKIE_SECURE` | Optional secure-cookie override |
| `COOKIE_SAME_SITE` | Optional SameSite cookie setting |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in credentials |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub sign-in credentials |
| `GITHUB_CALLBACK_URL` | GitHub OAuth callback |
| `X_CLIENT_ID`, `X_CLIENT_SECRET` | X OAuth application credentials |
| `X_CALLBACK_URL` | X OAuth callback |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | LinkedIn OAuth application credentials |
| `LINKEDIN_CALLBACK_URL` | LinkedIn OAuth callback |
| `LINKEDIN_API_VERSION` | LinkedIn REST API version header (format: YYYYMM) |
| `LINKEDIN_READ_SCOPES_ENABLED` | When `true`, requests LinkedIn member read and post analytics scopes; it does not grant approval |
| `AI_PROVIDER` | `auto`, `gemini`, or `openai` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini API key and model |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | OpenAI API key and model |

### OAuth callback URLs

Register the callback URLs that match your backend configuration in the relevant developer consoles. With the default local configuration, they are:

| Provider | Callback |
| --- | --- |
| Google | `http://localhost:5000/auth/google/callback` |
| GitHub | `http://localhost:5000/auth/github/callback` |
| X | `http://localhost:5000/auth/x/callback` |
| LinkedIn | `http://localhost:5000/auth/linkedin/callback` |

For production, use the deployed HTTPS backend URL and register the exact same callback URL with each provider.

## API reference

All API routes are served by the Express backend. Routes marked **Authenticated** require a valid PostX session cookie. The frontend's `apiFetch` helper sends requests with `credentials: "include"`.

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | API health response |

### Application authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/providers` | Report which providers and AI generation are configured |
| GET | `/auth/session` | Return current session state |
| GET | `/auth/me` | Return the authenticated user |
| POST | `/auth/register` | Register with email and password |
| POST | `/auth/login` | Sign in with email and password |
| POST | `/auth/logout` | End the current session |
| PATCH | `/auth/profile` | Update profile name |
| PATCH | `/auth/password` | Add or update account password |
| DELETE | `/auth/account` | Delete the PostX account and related records |
| GET | `/auth/google` | Start Google sign-in |
| GET | `/auth/google/callback` | Google OAuth callback |
| GET | `/auth/github` | Start GitHub sign-in |
| GET | `/auth/github/callback` | GitHub OAuth callback |

### X

The X router is mounted under both `/auth/x` and `/api/x`. OAuth connection endpoints use the `/auth/x` prefix; publishing endpoints are commonly called through `/api/x`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/x/` | Start X account authorization |
| GET | `/auth/x/callback` | X OAuth callback |
| GET | `/auth/x/status` | Get X connection status |
| POST | `/auth/x/disconnect` | Disconnect the X account |
| POST | `/api/x/ai/generate` | Generate X draft variations |
| POST | `/api/x/post` | Publish an X text post |
| GET | `/api/x/posts` | List the authenticated user's X publishing records |

### LinkedIn

The LinkedIn router is mounted under both `/auth/linkedin` and `/api/linkedin`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/linkedin/` | Start LinkedIn member authorization |
| GET | `/auth/linkedin/callback` | LinkedIn OAuth callback |
| GET | `/api/linkedin/status` | Get LinkedIn connection status |
| POST | `/api/linkedin/disconnect` | Disconnect the LinkedIn account |
| POST | `/api/linkedin/ai/generate` | Generate LinkedIn draft variations |
| POST | `/api/linkedin/post` | Publish a LinkedIn text or image post |
| GET | `/api/linkedin/posts` | List locally recorded LinkedIn publishing attempts |
| GET | `/api/linkedin/posts/remote` | Fetch posts from the connected LinkedIn member profile |
| GET | `/api/linkedin/analytics/post?postId=...` | Retrieve metrics for a LinkedIn post URN |
| GET | `/api/linkedin/analytics/overview` | Retrieve lifetime account content metrics |
| GET | `/api/linkedin/analytics/monthly?year=YYYY&month=M` | Retrieve monthly metric series |

## Limitations and access requirements

### LinkedIn

The current LinkedIn integration requests the baseline scopes:

- `openid`, `profile`, `email` for member identity.
- `w_member_social` for member post publishing.

When `LINKEDIN_READ_SCOPES_ENABLED=true`, the OAuth flow additionally requests:

- `r_member_social` for member social content read access.
- `r_member_postAnalytics` for creator post analytics.

These additional scopes require the appropriate LinkedIn API product access and approval. A configuration flag only controls whether the scopes are requested; it cannot grant API access. If LinkedIn denies a read or analytics request, check the app's approved products, permissions, and whether the member has reconnected and granted the newly requested scopes.

### X

X publishing uses the X API v2 and requires an authorized user context with the relevant scopes. Availability, rate limits, and any usage charges or credits are controlled by the X developer project and its current access plan.

### AI

AI draft generation requires a valid Gemini or OpenAI API key. Without one, manual drafting and editing remain available, but generation endpoints return a configuration error.

### Product scope

- The app currently connects one X account and one LinkedIn member account per PostX user.
- LinkedIn analytics are API-provided metrics, not independently calculated estimates.
- LinkedIn remote post listing and analytics are subject to LinkedIn API access; they are not guaranteed by a successful OAuth identity connection.
- The root production start command launches the API only; deploy the Next.js frontend separately.

## Security notes

- Never commit `.env` or `client/.env.local`.
- Keep provider client secrets and social access tokens on the backend.
- Use HTTPS in production.
- Configure `FRONTEND_URL` with only trusted frontend origins.
- Use a strong, unique `SESSION_SECRET`.
- Request only provider scopes required for enabled functionality.

## Contributing

1. Fork the repository and create a feature branch.
2. Keep X and LinkedIn implementation logic separated.
3. Keep environment secrets out of commits.
4. Run the relevant frontend build and manually test the affected OAuth, publishing, and analytics flows.
5. Submit a pull request with a summary and verification notes.

---

<div align="center">

**PostX** · One workspace. Two platforms. A clearer publishing workflow.

<a href="https://github.com/anuragsinghofficial2611/testing">Explore the repository</a>

</div>
