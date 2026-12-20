<!-- PostX README | All visual assets use direct URLs or GitHub-rendered Mermaid. -->

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=27&duration=2800&pause=900&color=7C7C86&center=true&vCenter=true&width=760&height=72&lines=PostX+%E2%80%94+Social+Publishing+Studio;Write+better.+Publish+with+confidence.;One+workspace.+Two+platforms." alt="PostX animated headline" />

<p><strong>AI-assisted social publishing for X and LinkedIn.</strong></p>

<p>
  <a href="https://github.com/anuragsinghofficial2611/testing"><img src="https://img.shields.io/badge/Project-PostX-111111?style=for-the-badge&logo=github&logoColor=white" alt="PostX repository" /></a>
  <img src="https://img.shields.io/badge/Next.js-16.5.1-111111?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.5.1" />
  <img src="https://img.shields.io/badge/React-19.3.1-111111?style=for-the-badge&logo=react&logoColor=white" alt="React 19.3.1" />
  <img src="https://img.shields.io/badge/Express-4.21.2-111111?style=for-the-badge&logo=express&logoColor=white" alt="Express 4.21.2" />
  <img src="https://img.shields.io/badge/SQLite-WAL-111111?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite WAL" />
</p>

<p>
  <a href="#overview">Overview</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#environment-variables">Environment</a> ·
  <a href="#api-reference">API</a>
</p>

</div>

---

## Overview

**PostX** is a full-stack social publishing workspace that brings **X and LinkedIn** into one application. It separates platform-specific workflows while keeping account management, AI-assisted writing, and publishing history in a shared workspace.

The application is built around three principles:

- **Platform-native writing:** X and LinkedIn have separate AI drafting services and publishing flows. A LinkedIn post should not be treated like an X post.
- **Independent connections:** Signing in to PostX is separate from connecting an X or LinkedIn account.
- **Server-side credentials:** Social-platform access tokens stay on the backend rather than being exposed to browser JavaScript.

> **Integration note:** Publishing and read/analytics capabilities depend on the permissions and API products enabled for your developer applications. LinkedIn post reading and analytics require the relevant LinkedIn API access; enabling the feature in configuration does not grant LinkedIn approval.

## Features

### Shared workspace

- Email and password registration and login.
- Google and GitHub OAuth sign-in.
- Separate X and LinkedIn account connections.
- Light and dark workspace experience.
- Profile and password management.
- Account deletion with related records removed.
- Cookie-based application sessions.

### X publishing

- Connect an X account using OAuth 2.0 Authorization Code Flow with PKCE.
- Generate three AI-assisted post drafts using Gemini or OpenAI.
- Choose a draft, edit it, and preview the post before publishing.
- X-weighted character counting, including URL weighting.
- Publish through the X API v2.
- Track successful and failed publishing attempts in a per-user history.
- Refresh X access tokens when a refresh token is available.

### LinkedIn publishing and insights

- Connect a LinkedIn member account using LinkedIn OAuth.
- Generate LinkedIn-specific drafts with professional tones and formats.
- Publish text posts and image posts.
- View locally recorded publishing history.
- Fetch remote LinkedIn posts and post/overview/monthly analytics when the application has the required LinkedIn API permissions.

**LinkedIn API access is conditional.** The application can request `r_member_social` and `r_member_postAnalytics` when `LINKEDIN_READ_SCOPES_ENABLED=true`, but these permissions are subject to LinkedIn's product access and approval. Without that access, publishing can still work with the granted posting permission, while read and analytics requests may be denied.

### AI drafting

- Gemini and OpenAI provider support.
- Automatic provider selection or explicit provider configuration.
- Separate prompt logic for X and LinkedIn.
- Multiple draft variations with platform-appropriate tone and structure.
- Manual editing remains available; AI keys are optional.

## Product workflow

1. Create a PostX account or sign in using an enabled identity provider.
2. Open the platform you want to use and connect its account.
3. Create a draft manually or generate variations with AI.
4. Review and edit the content in the platform-specific composer.
5. Publish the post through the connected platform account.
6. Review the publishing history and, where LinkedIn API access permits, post and account analytics.

## Architecture

The frontend and backend are separate applications in the same repository. The frontend communicates with the Express API using credentialed requests; the backend owns authentication, OAuth exchanges, database access, and external API calls.

```mermaid
flowchart TB
    U[User] --> FE[Next.js frontend]
    FE -->|Credentialed API requests| API[Express REST API]
    API --> AUTH[Application authentication]
    API --> X[X integration service]
    API --> LI[LinkedIn integration service]
    API --> AI[AI service]
    AUTH --> DB[(SQLite)]
    X --> DB
    LI --> DB
    X --> XAPI[X API v2]
    LI --> LIAPI[LinkedIn API]
    AI --> GEM[Gemini API]
    AI --> OAI[OpenAI API]
    AUTH --> GOOGLE[Google OAuth]
    AUTH --> GITHUB[GitHub OAuth]
```

### Authentication boundaries

- **PostX session:** The backend issues an HTTP-only session cookie. Session tokens are stored as hashes in SQLite.
- **X connection:** X uses OAuth 2.0 PKCE. X access and refresh tokens are stored server-side per PostX user.
- **LinkedIn connection:** LinkedIn OAuth is handled by the backend; its access token is stored server-side per PostX user.
- **OAuth state:** Short-lived state records are used to validate OAuth callbacks.

### Data storage

SQLite runs in WAL mode with foreign-key enforcement. The schema includes application users, linked OAuth identities, sessions, OAuth state, X accounts, LinkedIn accounts, and publishing records for both platforms.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16.5.1, React 19.3.1, TypeScript |
| UI | Tailwind CSS 4, Lucide React |
| Backend | Node.js (ES modules), Express 4.21.2 |
| Database | SQLite with better-sqlite3, WAL mode |
| Application authentication | bcryptjs, HTTP-only cookies, Google OAuth, GitHub OAuth |
| X integration | X API v2, OAuth 2.0 PKCE |
| LinkedIn integration | LinkedIn OAuth, Posts and Images APIs |
| AI | Google Gemini API, OpenAI API |
| Development | concurrently, nodemon, ESLint |

## Repository structure

```text
testing/
├── .env.example
├── package.json
├── src/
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
│   │   ├── x.service.js
│   │   └── linkedin/
│   │       ├── ai.service.js
│   │       └── linkedin.service.js
│   └── utils/
└── client/
    ├── app/
    ├── components/
    └── lib/
```

## Getting started

### Prerequisites

- Node.js 20.9 or later (Node.js 22 recommended).
- npm.
- Developer applications for the social and OAuth providers you intend to connect.

### 1. Clone the repository

```bash
git clone https://github.com/anuragsinghofficial2611/testing.git
cd testing
```

### 2. Install dependencies

```bash
npm install
npm --prefix client install
```

### 3. Configure the backend

Create a root `.env` file from the example:

```bash
cp .env.example .env
```

Set at least `SESSION_SECRET`. Add the credentials and callback URLs for the providers you want to enable. See [Environment variables](#environment-variables).

### 4. Configure the frontend

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 5. Run the application

From the repository root:

```bash
npm run dev
```

The API runs on `http://localhost:5000` and the Next.js frontend runs on `http://localhost:3000`.

Run either service separately if needed:

```bash
npm run dev:api
npm run dev:web
```

### 6. Build the frontend

```bash
npm run build
```

The root `start` script starts the Express API. To serve the production frontend, run `npm --prefix client run start` after building it.

## Environment variables

Use `.env.example` as the source of truth for the full list.

| Variable | Purpose |
| --- | --- |
| `PORT` | Express API port (default: `5000`) |
| `BACKEND_URL` | Public backend base URL used for callback defaults |
| `FRONTEND_URL` | Frontend origin allowed by CORS and used for redirects |
| `SESSION_SECRET` | Required secret used for application session hashing |
| `DATABASE_PATH` | SQLite database file path |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google sign-in |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Optional GitHub sign-in |
| `X_CLIENT_ID`, `X_CLIENT_SECRET` | X OAuth application credentials |
| `X_CALLBACK_URL` | X OAuth callback URL |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | LinkedIn OAuth application credentials |
| `LINKEDIN_CALLBACK_URL` | LinkedIn OAuth callback URL |
| `LINKEDIN_API_VERSION` | LinkedIn REST API version header |
| `LINKEDIN_READ_SCOPES_ENABLED` | Requests LinkedIn read and analytics scopes when set to `true`; approval is still required |
| `AI_PROVIDER` | `auto`, `gemini`, or `openai` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini configuration |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | OpenAI configuration |

### OAuth callback URLs

Configure the same callback URLs in each provider's developer console and in `.env`:

- Google: `http://localhost:5000/auth/google/callback`
- GitHub: `http://localhost:5000/auth/github/callback`
- X: `http://localhost:5000/auth/x/callback`
- LinkedIn: `http://localhost:5000/auth/linkedin/callback`

For production, replace localhost with the deployed backend URL and use HTTPS.

## API reference

All endpoints are served by the Express API. Authenticated routes require the PostX session cookie.

### Application authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/providers` | Check configured providers |
| GET | `/auth/session` | Get current session state |
| GET | `/auth/me` | Get authenticated user |
| POST | `/auth/register` | Register with email and password |
| POST | `/auth/login` | Sign in with email and password |
| POST | `/auth/logout` | End current session |
| PATCH | `/auth/profile` | Update profile |
| PATCH | `/auth/password` | Update password |
| DELETE | `/auth/account` | Delete account |
| GET | `/auth/google`, `/auth/github` | Start provider sign-in |
| GET | `/auth/google/callback`, `/auth/github/callback` | OAuth callbacks |

### X

The X router is mounted under both `/auth/x` and `/api/x`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/x/` | Start X account connection |
| GET | `/auth/x/callback` | X OAuth callback |
| GET | `/auth/x/status` | Connection status |
| POST | `/auth/x/disconnect` | Disconnect X |
| POST | `/api/x/ai/generate` | Generate X drafts |
| POST | `/api/x/post` | Publish an X post |
| GET | `/api/x/posts` | List local publishing history |

### LinkedIn

The LinkedIn router is mounted under both `/auth/linkedin` and `/api/linkedin`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/linkedin/` | Start LinkedIn account connection |
| GET | `/auth/linkedin/callback` | LinkedIn OAuth callback |
| GET | `/auth/linkedin/status` | Connection status |
| POST | `/auth/linkedin/disconnect` | Disconnect LinkedIn |
| POST | `/api/linkedin/ai/generate` | Generate LinkedIn drafts |
| POST | `/api/linkedin/post` | Publish a LinkedIn post |
| GET | `/api/linkedin/posts` | List local publishing history |
| GET | `/api/linkedin/posts/remote` | Fetch remote LinkedIn posts (permission-dependent) |
| GET | `/api/linkedin/analytics/post` | Fetch post analytics (permission-dependent) |
| GET | `/api/linkedin/analytics/overview` | Fetch overview analytics (permission-dependent) |
| GET | `/api/linkedin/analytics/monthly` | Fetch monthly analytics (permission-dependent) |

## Security notes

- Keep `.env` and `client/.env.local` out of version control.
- Never expose social-platform client secrets or access tokens in frontend code.
- Use HTTPS and secure cookie settings in production.
- Restrict `FRONTEND_URL` to trusted frontend origins.
- Grant only the LinkedIn permissions your application has been approved to use.
- Treat API analytics as unavailable until LinkedIn grants the required product access and scopes.

## Current limitations

- LinkedIn read and analytics endpoints depend on LinkedIn's approval and the permissions granted to the app and member.
- X API usage and publishing availability depend on the access tier, rate limits, and billing/credit conditions of the X developer project.
- AI draft generation requires a configured Gemini or OpenAI API key.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Keep X and LinkedIn platform-specific logic isolated.
4. Test the affected frontend and API flows.
5. Open a pull request with a concise summary and verification notes.

---

<div align="center">
  <p><strong>PostX</strong> · One workspace for thoughtful social publishing.</p>
  <a href="https://github.com/anuragsinghofficial2611/testing">View repository</a>
</div>
