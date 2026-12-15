<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/hero-light.svg">
  <img alt="PostX — AI Publishing Studio for X" src="./docs/assets/hero-dark.svg" width="100%">
</picture>

<br />

<a href="[https://github.com/anuragsinghofficial2611/testing](https://github.com/anuragsinghofficial2611/testing)">
  <img src="[https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=500&size=15&duration=3200&pause=1400&color=71717A&center=true&vCenter=true&width=720&height=34&lines=Draft+with+clarity.+Publish+without+friction.;Decoupled+App+Auth+%2B+Isolated+X+OAuth+2.0+PKCE.;AI-Assisted+Briefs.+Exact+280-Char+X+Weighting.+Full+Audit+Log](https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=500&size=15&duration=3200&pause=1400&color=71717A&center=true&vCenter=true&width=720&height=34&lines=Draft+with+clarity.+Publish+without+friction.;Decoupled+App+Auth+%2B+Isolated+X+OAuth+2.0+PKCE.;AI-Assisted+Briefs.+Exact+280-Char+X+Weighting.+Full+Audit+Log)." alt="PostX animated tagline" />
</a>

<br />

<p>
  <img src="[https://img.shields.io/badge/Next.js-16.5-09090b?style=flat-square&logo=nextdotjs&logoColor=white&labelColor=18181b](https://img.shields.io/badge/Next.js-16.5-09090b?style=flat-square&logo=nextdotjs&logoColor=white&labelColor=18181b)" alt="Next.js 16.5" />
  <img src="[https://img.shields.io/badge/React-19.3-09090b?style=flat-square&logo=react&logoColor=white&labelColor=18181b](https://img.shields.io/badge/React-19.3-09090b?style=flat-square&logo=react&logoColor=white&labelColor=18181b)" alt="React 19.3" />
  <img src="[https://img.shields.io/badge/Express-4.21-09090b?style=flat-square&logo=express&logoColor=white&labelColor=18181b](https://img.shields.io/badge/Express-4.21-09090b?style=flat-square&logo=express&logoColor=white&labelColor=18181b)" alt="Express 4.21" />
  <img src="[https://img.shields.io/badge/SQLite-WAL-09090b?style=flat-square&logo=sqlite&logoColor=white&labelColor=18181b](https://img.shields.io/badge/SQLite-WAL-09090b?style=flat-square&logo=sqlite&logoColor=white&labelColor=18181b)" alt="SQLite WAL" />
  <img src="[https://img.shields.io/badge/X_API-v2_PKCE-09090b?style=flat-square&logo=x&logoColor=white&labelColor=18181b](https://img.shields.io/badge/X_API-v2_PKCE-09090b?style=flat-square&logo=x&logoColor=white&labelColor=18181b)" alt="X API v2 PKCE" />
  <img src="[https://img.shields.io/badge/AI-Gemini_%7C_OpenAI-09090b?style=flat-square&logo=googlegemini&logoColor=white&labelColor=18181b](https://img.shields.io/badge/AI-Gemini_%7C_OpenAI-09090b?style=flat-square&logo=googlegemini&logoColor=white&labelColor=18181b)" alt="Gemini and OpenAI" />
</p>

<p>
  <strong>
    <a href="#overview">Overview</a> &nbsp;&middot;&nbsp;
    <a href="#implemented-features">Features</a> &nbsp;&middot;&nbsp;
    <a href="#product-preview">Preview</a> &nbsp;&middot;&nbsp;
    <a href="#how-it-works">Workflow</a> &nbsp;&middot;&nbsp;
    <a href="#system-architecture">Architecture</a> &nbsp;&middot;&nbsp;
    <a href="#tech-stack">Stack</a> &nbsp;&middot;&nbsp;
    <a href="#installation-and-setup">Setup</a> &nbsp;&middot;&nbsp;
    <a href="#api-documentation">API</a> &nbsp;&middot;&nbsp;
    <a href="#security-considerations">Security</a>
  </strong>
</p>

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Overview

**PostX** is a monochrome, AI-assisted publishing studio for **X (Twitter)** built with Next.js 16, Express 4, and SQLite. It combines structured AI drafting, exact X character-weighted editing, live post previewing, direct X API v2 publishing, and a per-user transmission log in a distraction-free workspace.

### The Architectural Problem It Solves

Many social publishing tools tightly couple application login with social media credentials or store API tokens in browser storage. PostX enforces a strict **two-system boundary**:

- **System A — Application Identity (`/auth`)**: Users authenticate into PostX via Email & Password, Google OAuth 2.0, or GitHub OAuth 2.0 using `HttpOnly` session cookies backed by HMAC-SHA256 hashed tokens in SQLite.
- **System B — X Publishing Authorization (`/auth/x` & `/api/x`)**: Once signed in, users independently link an X account via **OAuth 2.0 with PKCE (`S256`)**. X access and refresh tokens remain isolated per user on the backend and are never exposed to client-side JavaScript.

Because both layers are decoupled, users can draft, iterate with AI, and manage their workspace even before linking an X account—or disconnect and swap their X account without affecting their PostX login.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Implemented Features

Every capability below is implemented and verified in the current codebase.

<table>
  <tr>
    <td width="50%" valign="top">
      <p><code>01 · STUDIO</code></p>
      <h3>AI Draft Brief Engine</h3>
      <p>
        Generates <strong>3 distinct post variations</strong> (each capped for X's 280-character limit) from a topic brief, optional context/CTA, 5 tones (<code>sharp</code>, <code>technical</code>, <code>conversational</code>, <code>announcement</code>, <code>contrarian</code>), 4 formats (<code>single</code>, <code>hook</code>, <code>insight</code>, <code>takeaway</code>), and an optional hashtag toggle. Supports <strong>Google Gemini</strong> and <strong>OpenAI</strong> via auto-selection or explicit provider config.
      </p>
    </td>
    <td width="50%" valign="top">
      <p><code>02 · EDITOR</code></p>
      <h3>Weighted Composer &amp; Live Preview</h3>
      <p>
        Auto-growing editor with real-time <strong>X-weighted character counting</strong> (URLs weighted at 23 chars, 280-char ceiling, circular SVG progress ring, warning at &le;20 chars remaining), <code>Ctrl / &#8984; + Enter</code> publish shortcut, per-user <code>localStorage</code> draft autosave, and a live X card preview that formats <code>@mentions</code>, <code>#hashtags</code>, and URLs.
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <p><code>03 · IDENTITY</code></p>
      <h3>Multi-Provider Application Auth</h3>
      <p>
        Register or sign in with <strong>Email &amp; Password</strong> (<code>bcryptjs</code>, 12 rounds), <strong>Google OAuth 2.0</strong>, or <strong>GitHub OAuth 2.0</strong> (verified email enforced). Accounts sharing a verified email automatically link across providers, and OAuth-only users can optionally add a password later in Settings.
      </p>
    </td>
    <td width="50%" valign="top">
      <p><code>04 · PUBLISHING</code></p>
      <h3>Server-Isolated X PKCE &amp; Auto-Refresh</h3>
      <p>
        Connects to X API v2 using OAuth 2.0 PKCE (<code>S256</code>) with <code>tweet.read</code>, <code>tweet.write</code>, <code>users.read</code>, and <code>offline.access</code> scopes. Proactively refreshes access tokens within 60 seconds of expiry and retries once on HTTP <code>401</code> before returning an error.
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <p><code>05 · OBSERVABILITY</code></p>
      <h3>Per-User Publishing Audit Trail</h3>
      <p>
        Every publish attempt—both <code>published</code> (with live X post ID link) and <code>failed</code> (with API error message)—is persisted in SQLite alongside the originating AI prompt. Includes status filtering (<code>all</code> / <code>published</code> / <code>failed</code>), instant search, one-click copy, and <em>Open in Studio</em> reuse.
      </p>
    </td>
    <td width="50%" valign="top">
      <p><code>06 · WORKSPACE</code></p>
      <h3>Monochrome UI, Themes &amp; Account Controls</h3>
      <p>
        High-contrast editorial interface with <strong>Light, Dark, and System</strong> theme modes (zero-FOUC boot script), interactive landing page sandbox, profile name editing, password rotation (which revokes all other active sessions), and cascading account deletion.
      </p>
    </td>
  </tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Product Preview

> **Screenshots not yet added to this repository.** PostX ships with an editorial monochrome UI across four core views. Capture screenshots from a running local instance (`npm run dev`), place them in `docs/screenshots/`, and replace the placeholders below.

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>1. Landing Page &amp; Interactive Sandbox (<code>/</code>)</h4>
      <p><em>Placeholder: <code>docs/screenshots/landing.png</code></em></p>
      <p>Split hero featuring an interactive X-weighted composer with sample presets and a 3-layer system overview.</p>
    </td>
    <td width="50%" valign="top">
      <h4>2. Publishing Studio (<code>/dashboard</code>)</h4>
      <p><em>Placeholder: <code>docs/screenshots/studio.png</code></em></p>
      <p>Collapsible AI Draft Brief, weighted post editor with circular character gauge, live X preview card, and recent transmissions.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>3. X Connection Manager (<code>/connections</code>)</h4>
      <p><em>Placeholder: <code>docs/screenshots/connections.png</code></em></p>
      <p>Displays connected <code>@handle</code>, X user ID, token expiry, automatic refresh status, requested scopes, and two-step disconnect.</p>
    </td>
    <td width="50%" valign="top">
      <h4>4. Publishing History (<code>/history</code>)</h4>
      <p><em>Placeholder: <code>docs/screenshots/history.png</code></em></p>
      <p>Searchable, status-filterable audit log of published and failed posts with direct X links and Studio reuse.</p>
    </td>
  </tr>
</table>

<details>
<summary><strong>How to add real screenshots</strong></summary>

1. Start both servers with `npm run dev` and open `http://localhost:3000`.
2. Capture 16:10 or 16:9 PNGs (recommended `1440×900`) for `/`, `/dashboard`, `/connections`, and `/history`.
3. Save them to `docs/screenshots/` using the filenames listed above.
4. Replace each `Placeholder:` line with `<img src="./docs/screenshots/<file>.png" alt="..." width="100%" />`.

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## How It Works

The diagram below traces the complete publishing workflow—from signing into PostX to publishing a live post on X with automatic token refresh and audit logging.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Web as "Next.js Studio (my-app/)"
    participant API as "Express API (src/)"
    participant DB as "SQLite (WAL)"
    participant AI as "Gemini / OpenAI API"
    participant X as "X API v2"

    User->>Web: Sign in (Email, Google, or GitHub)
    Web->>API: POST /auth/login or OAuth callback
    API->>DB: Store HMAC-SHA256 session hash (7d TTL)
    API-->>Web: Set HttpOnly postx_session cookie

    User->>Web: Click "Connect X Account"
    Web->>API: GET /auth/x?next=/dashboard
    API->>DB: Save state + PKCE code_verifier (10m TTL)
    API-->>Web: Return X authorize URL (S256 challenge)
    Web->>X: User authorizes scopes (tweet.write, offline.access)
    X-->>API: GET /auth/x/callback?code=...&state=...
    API->>DB: Consume one-time state & verify user ownership
    API->>X: Exchange code + code_verifier for tokens
    API->>X: GET /2/users/me (fetch profile)
    API->>DB: Upsert user-scoped tokens in x_accounts
    API-->>Web: Redirect /dashboard?x=connected

    opt AI-Assisted Drafting
        User->>Web: Submit topic, tone, format, context
        Web->>API: POST /api/x/ai/generate
        API->>AI: Request 3 JSON drafts (<= 275 chars)
        AI-->>API: Structured drafts array
        API-->>Web: Render selectable variations
    end

    User->>Web: Refine copy & press Ctrl/Cmd + Enter
    Web->>API: POST /api/x/post { text, aiPrompt }
    API->>DB: Load user x_accounts row
    opt Token expiring within 60s or 401 retry
        API->>X: POST /2/oauth2/token (refresh_token)
        API->>DB: Persist refreshed access & refresh tokens
    end
    API->>X: POST /2/tweets { text }
    X-->>API: { data: { id, text } }
    API->>DB: Insert audit record in posts table
    API-->>Web: 201 Created { post, record }
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## System Architecture

PostX is organized as a single-repository full-stack application with a cleanly separated **Next.js App Router frontend** (`my-app/`) and **Express REST API** (`src/`) communicating over CORS with `credentials: "include"`.

```mermaid
flowchart LR
    subgraph Client["Frontend · Next.js 16 (my-app/)"]
        LP["Landing Sandbox (/)"]
        AUTHUI["Auth Screens (/login, /register)"]
        STUDIO["Studio Composer (/dashboard, /x/post)"]
        CONN["X Connections (/connections, /xoauth)"]
        HIST["History Log (/history)"]
        SET["Settings (/settings)"]
        FETCH["apiFetch (credentials: include)"]
    end

    subgraph Server["Backend · Express 4 (src/)"]
        MW["CORS + Cookie Parser + attachUser"]
        AR["Auth Routes (/auth/*)"]
        XR["X & AI Routes (/auth/x/*, /api/x/*)"]
        AS["auth.service.js"]
        OS["oauth.service.js"]
        XS["x.service.js"]
        AIS["ai.service.js"]
    end

    subgraph Store["Persistence · SQLite (better-sqlite3)"]
        DB[("data/postx.db<br/>WAL Mode · FK On")]
    end

    subgraph External["External APIs"]
        G["Google OAuth 2.0 / OIDC"]
        GH["GitHub OAuth 2.0"]
        XAPI["X API v2 (OAuth 2.0 PKCE + /2/tweets)"]
        LLM["Gemini API / OpenAI API"]
    end

    LP & AUTHUI & STUDIO & CONN & HIST & SET --> FETCH
    FETCH -->|"JSON + HttpOnly Cookie"| MW
    MW --> AR & XR
    AR --> AS & OS
    XR --> XS & AIS & AS
    AS & XR --> DB
    OS --> G & GH
    XS --> XAPI
    AIS --> LLM
```

<details>
<summary><strong>SQLite Database Schema (6 Tables · WAL Mode · Foreign Keys Enforced)</strong></summary>

Defined in `src/config/db.js` with `PRAGMA journal_mode = WAL` and `PRAGMA foreign_keys = ON`. Deleting a user cascades across all child tables.

| Table | Purpose | Key Columns & Constraints |
| :--- | :--- | :--- |
| `users` | Application user identities | `id`, `email` (`UNIQUE`), `name`, `avatar_url`, `password_hash`, `created_at`, `updated_at` |
| `oauth_accounts` | Linked Google / GitHub identities | `user_id` (FK), `provider`, `provider_user_id`, `email`, `UNIQUE(provider, provider_user_id)` |
| `sessions` | Active hashed app sessions | `user_id` (FK), `token_hash` (`UNIQUE`), `expires_at` (7-day TTL), `created_at` |
| `oauth_states` | Short-lived CSRF & PKCE state | `state` (PK), `provider`, `code_verifier`, `user_id` (FK), `redirect_to`, `expires_at` (10-min TTL) |
| `x_accounts` | Per-user isolated X OAuth tokens | `user_id` (`UNIQUE` FK), `x_user_id`, `x_username`, `access_token`, `refresh_token`, `expires_at` |
| `posts` | Publishing audit log | `user_id` (FK), `x_user_id`, `x_username`, `x_post_id`, `content`, `ai_prompt`, `status`, `error_message`, `created_at` |

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Tech Stack

| Layer | Technologies | Notes |
| :--- | :--- | :--- |
| **Frontend (`my-app/`)** | Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3` | Uses `@tailwindcss/turbopack`, `lucide-react`, and Google Fonts (`Geist`, `Geist Mono`, `Instrument Serif`) |
| **Backend (`src/`)** | Node.js (ESM), Express `4.21.2`, `cookie-parser`, `cors`, `dotenv` | Strict origin allowlist, `256kb` JSON payload cap, centralized `HttpError` handler |
| **Database** | SQLite via `better-sqlite3` `13.2.0` | Synchronous embedded storage in WAL mode with automatic expired-record cleanup |
| **Auth & Security** | `bcryptjs` `3.0.3`, Node `node:crypto` (HMAC-SHA256, PKCE `S256`) | Dual-layer separation between app session cookies and server-side X tokens |
| **External APIs** | X API v2, Google OAuth 2.0, GitHub OAuth 2.0, Gemini REST API, OpenAI API | Native `fetch` calls with zero heavy third-party SDK bloat |
| **Dev Tooling** | `concurrently` `9.1.2`, `nodemon` `3.1.9`, ESLint `10` (`eslint-config-next`) | Single command (`npm run dev`) runs API and web dev servers together |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Project Structure

```text
testing/
├── .env.example                    # Environment template for backend & integrations
├── package.json                    # Root Express API dependencies & monorepo scripts
├── src/                            # Express 4 Backend (ES Modules)
│   ├── server.js                   # App factory, CORS, middleware, route mounts, /health
│   ├── config/
│   │   ├── db.js                   # SQLite connection, WAL pragmas, schema & cleanup
│   │   └── env.js                  # Env loader (root .env or legacy src/.env) & validation
│   ├── controllers/
│   │   ├── auth.controller.js      # App auth, profile, password, Google/GitHub OAuth
│   │   └── x.controller.js         # X PKCE flow, token refresh, AI drafts, publishing, history
│   ├── middleware/
│   │   └── auth.middleware.js      # attachUser (cookie lookup) & requireAuth guard
│   ├── routes/
│   │   ├── auth.routes.js          # /auth/* route definitions
│   │   └── x.routes.js             # Mounted at both /auth/x/* and /api/x/*
│   ├── services/
│   │   ├── ai.service.js           # Prompt builder, Gemini & OpenAI REST clients, JSON parser
│   │   ├── auth.service.js         # bcryptjs, HMAC sessions, transactional OAuth upsert
│   │   ├── oauth.service.js        # Google OIDC & GitHub OAuth profile fetchers
│   │   └── x.service.js            # X OAuth 2.0 PKCE token exchange & /2/tweets client
│   └── utils/
│       ├── errors.js               # HttpError class
│       └── oauth.js                # PKCE verifier/challenge, state, token hashing, redirect guard
└── my-app/                         # Next.js 16 Frontend (App Router + TypeScript)
    ├── app/
    │   ├── page.tsx                # Landing page & interactive sandbox (/)
    │   ├── login/page.tsx          # Email, Google & GitHub sign-in (/login)
    │   ├── register/page.tsx       # Account registration (/register)
    │   ├── dashboard/page.tsx      # Protected Publishing Studio (/dashboard)
    │   ├── connections/page.tsx    # Protected X Account Connection Manager (/connections)
    │   ├── history/page.tsx        # Protected Publishing Audit Trail (/history)
    │   ├── settings/page.tsx       # Theme, profile, password & account deletion (/settings)
    │   ├── x/post/page.tsx         # Legacy alias for Publishing Studio
    │   └── xoauth/page.tsx         # Legacy alias for X Connection Manager
    ├── components/
    │   ├── app-shell.tsx           # Sticky navigation bar, X status pill, user menu
    │   ├── auth-provider.tsx       # Client session context & ProtectedRoute wrapper
    │   ├── auth-screen.tsx         # Split-panel monochrome login/register UI
    │   ├── history-view.tsx        # Filterable/searchable transmission log
    │   ├── icons.tsx               # PostXMark, XLogo, GoogleIcon, GithubIcon SVGs
    │   ├── landing-view.tsx        # Editorial landing page with live composer
    │   ├── settings-view.tsx       # Theme, profile, password & danger zone forms
    │   ├── studio-composer.tsx     # AI Draft Brief, weighted editor & live X preview
    │   ├── theme-provider.tsx      # Light/Dark/System state & cross-tab sync
    │   └── x-connection-panel.tsx  # X OAuth status, scopes, reconnect & disconnect
    └── lib/
        ├── api.ts                  # Typed apiFetch wrapper (credentials: "include")
        └── x-text.ts               # X 23-char URL weightedLength & localStorage draft sync
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Installation and Setup

### Prerequisites

- **Node.js 20+** (Node.js 22 recommended; required for native `fetch`, ESM, and Next.js 16)
- **npm** (comes with Node.js)
- An **X Developer App** with OAuth 2.0 enabled (required by `src/config/env.js` on startup)

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/anuragsinghofficial2611/testing.git
cd testing

# Install backend dependencies (root) and frontend dependencies (my-app/)
npm install
npm --prefix my-app install
```

### 2. Configure Environment Variables

```bash
# Backend environment (root .env)
cp .env.example .env

# Frontend environment (my-app/.env.local)
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > my-app/.env.local
```

Fill in at least the three required backend variables (`SESSION_SECRET`, `X_CLIENT_ID`, `X_CALLBACK_URL`) in `.env`.

<details>
<summary><strong>Provider Setup Guides (X OAuth 2.0, Google, GitHub, AI)</strong></summary>

#### X (Twitter) OAuth 2.0 PKCE *(Required)*
1. Open the [X Developer Portal](https://developer.x.com) and enable **OAuth 2.0 User Authentication** on your App.
2. Set App permissions to **Read and write** and App type to **Web App** (or Native/Public if omitting `X_CLIENT_SECRET`).
3. Set Callback URI to `http://localhost:5000/auth/x/callback` (must match `X_CALLBACK_URL` exactly).
4. Ensure scopes `tweet.read`, `tweet.write`, `users.read`, and `offline.access` are permitted.
5. Set `X_CLIENT_ID`, `X_CLIENT_SECRET`, and `X_CALLBACK_URL` in `.env`.

#### Google OAuth 2.0 *(Optional)*
1. Open [Google Cloud Console &rarr; Credentials](https://console.cloud.google.com/apis/credentials) and create an **OAuth client ID** (Web application).
2. Add authorized redirect URI: `http://localhost:5000/auth/google/callback`.
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in `.env`.

#### GitHub OAuth 2.0 *(Optional)*
1. Open [GitHub Developer Settings &rarr; OAuth Apps](https://github.com/settings/developers) and create a **New OAuth App**.
2. Set Authorization callback URL to `http://localhost:5000/auth/github/callback`.
3. Set `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `GITHUB_CALLBACK_URL` in `.env`.

#### AI Draft Generation *(Optional)*
Add `GEMINI_API_KEY` and/or `OPENAI_API_KEY` to `.env`. Manual drafting, live previewing, and direct X publishing continue to work without any AI keys configured.

</details>

### 3. Run in Development

Start both the Express API (`http://localhost:5000`) and the Next.js Studio (`http://localhost:3000`) concurrently from the repository root:

```bash
npm run dev
```

Or run each service independently:

```bash
npm run dev:api   # Express API via nodemon on http://localhost:5000
npm run dev:web   # Next.js dev server on http://localhost:3000
```

### 4. Production Build & Start

```bash
npm run build
NODE_ENV=production npm start
NODE_ENV=production npm --prefix my-app run start
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Environment Variables

All variables below are read by `src/config/env.js` (backend) or `my-app/lib/api.ts` (frontend).

| Variable | Scope | Required | Default | Description |
| :--- | :--- | :---: | :--- | :--- |
| `SESSION_SECRET` | Backend | **Yes** | — | Secret key used to HMAC-SHA256 hash session tokens stored in SQLite (32+ random chars). |
| `X_CLIENT_ID` | Backend | **Yes** | — | X Developer App OAuth 2.0 Client ID. |
| `X_CALLBACK_URL` | Backend | **Yes** | — | Exact OAuth 2.0 callback URL registered in the X Developer Portal. |
| `X_CLIENT_SECRET` | Backend | No | `""` | X OAuth 2.0 Client Secret (sent via HTTP Basic auth when set; omit for public PKCE clients). |
| `PORT` | Backend | No | `5000` | Port for the Express API server. |
| `NODE_ENV` | Backend | No | `development` | Enables `trust proxy`, production error redaction, and HTTPS cookie defaults when `production`. |
| `BACKEND_URL` | Backend | No | `http://localhost:<PORT>` | Public base URL of the API (used to derive default OAuth callback URLs). |
| `FRONTEND_URL` | Backend | No | `http://localhost:3000` | Allowed frontend origin(s) for CORS (supports comma-separated list) and OAuth redirects. |
| `DATABASE_PATH` | Backend | No | `./data/postx.db` | File path for the SQLite database (parent directory created automatically). |
| `COOKIE_SECURE` | Backend | No | Auto (`true` in prod HTTPS) | Explicitly override the `Secure` attribute on the `postx_session` cookie. |
| `COOKIE_SAME_SITE` | Backend | No | `lax` | `SameSite` policy for `postx_session` (`lax`, `strict`, or `none` for cross-site HTTPS). |
| `GOOGLE_CLIENT_ID` | Backend | No | `""` | Google OAuth 2.0 Client ID. |
| `GOOGLE_CLIENT_SECRET` | Backend | No | `""` | Google OAuth 2.0 Client Secret. |
| `GOOGLE_CALLBACK_URL` | Backend | No | `<BACKEND_URL>/auth/google/callback` | Google OAuth redirect URI. |
| `GITHUB_CLIENT_ID` | Backend | No | `""` | GitHub OAuth App Client ID. |
| `GITHUB_CLIENT_SECRET` | Backend | No | `""` | GitHub OAuth App Client Secret. |
| `GITHUB_CALLBACK_URL` | Backend | No | `<BACKEND_URL>/auth/github/callback` | GitHub OAuth redirect URI. |
| `AI_PROVIDER` | Backend | No | `auto` | Provider selection: `auto` (prefers Gemini, falls back to OpenAI), `gemini`, or `openai`. |
| `GEMINI_API_KEY` | Backend | No | `""` | Google Gemini API key for AI Draft Brief generation. |
| `GEMINI_MODEL` | Backend | No | `gemini-2.5-flash` | Gemini model identifier used with `generateContent`. |
| `OPENAI_API_KEY` | Backend | No | `""` | OpenAI API key for AI Draft Brief generation. |
| `OPENAI_MODEL` | Backend | No | `gpt-4o-mini` | OpenAI chat completions model identifier. |
| `NEXT_PUBLIC_API_URL` | Frontend | No | `http://localhost:5000` | Base URL of the Express API consumed by `my-app/lib/api.ts`. |

<details>
<summary><strong>Safe <code>.env.example</code> Template</strong></summary>

```env
# Server & Origins
PORT=5000
NODE_ENV=development
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
SESSION_SECRET=replace_with_a_long_random_secret_at_least_32_chars
DATABASE_PATH=./data/postx.db

# Optional Cookie Overrides (for cross-domain production HTTPS)
# COOKIE_SECURE=true
# COOKIE_SAME_SITE=lax

# Application OAuth: Google
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# Application OAuth: GitHub
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/auth/github/callback

# X (Twitter) OAuth 2.0 Publishing Integration
X_CLIENT_ID=your_x_client_id
X_CLIENT_SECRET=your_x_client_secret
X_CALLBACK_URL=http://localhost:5000/auth/x/callback

# AI Post Generation (configure Gemini and/or OpenAI)
AI_PROVIDER=auto
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## API Documentation

Authenticated endpoints require the `postx_session` `HttpOnly` cookie (`credentials: "include"`). Note that X routes are mounted under both `/auth/x` and `/api/x` in `src/server.js`.

### System & Application Authentication

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/health` | Public | Returns `{ ok: true, service: "postx-api" }`. |
| `GET` | `/auth/providers` | Public | Reports which integrations (`google`, `github`, `ai`, `x`) are configured. |
| `GET` | `/auth/session` | Optional | Returns `{ authenticated, user, xAccount }` without throwing `401`. |
| `GET` | `/auth/me` | Required | Returns `{ user, xAccount }` or `401` if unauthenticated. |
| `POST` | `/auth/register` | Public | Creates a user with `{ name, email, password }` and sets session cookie (`201`). |
| `POST` | `/auth/login` | Public | Verifies `{ email, password }` and sets session cookie. |
| `POST` | `/auth/logout` | Optional | Revokes current session in SQLite and clears `postx_session`. |
| `PATCH` | `/auth/profile` | Required | Updates display name (`2–80` characters). |
| `PATCH` | `/auth/password` | Required | Sets or changes password (`8–128` chars) and revokes all other active sessions. |
| `DELETE` | `/auth/account` | Required | Deletes user account, sessions, OAuth links, X tokens, and post history. |
| `GET` | `/auth/google` | Public | Starts Google OAuth 2.0 flow (supports `?next=/path`). |
| `GET` | `/auth/google/callback` | Public | Handles Google callback, upserts user, sets session cookie, redirects. |
| `GET` | `/auth/github` | Public | Starts GitHub OAuth 2.0 flow (supports `?next=/path`). |
| `GET` | `/auth/github/callback` | Public | Handles GitHub callback (requires verified email), sets session cookie, redirects. |

### X Integration, AI Drafting & Publishing

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/auth/x` | Required | Generates PKCE state/challenge and returns `{ authUrl }` for X authorization. |
| `GET` | `/auth/x/callback` | State-bound | Exchanges X auth code + PKCE verifier, fetches `/2/users/me`, stores tokens, redirects. |
| `GET` | `/auth/x/status` | Required | Returns `{ connected, user, expiresAt }` (tokens omitted). |
| `POST` | `/auth/x/disconnect` | Required | Deletes the authenticated user's `x_accounts` record. |
| `POST` | `/api/x/ai/generate` | Required | Generates 3 AI post drafts from `{ topic, tone, format, context, includeHashtags }`. |
| `POST` | `/api/x/post` *(or `/auth/x/post`)* | Required | Publishes `{ text, aiPrompt? }` to X API v2 (`/2/tweets`) and logs result (`201`). |
| `GET` | `/api/x/posts` | Required | Lists the user's publishing history (`?limit=1..100`, default `50`). |

<details>
<summary><strong>Request &amp; Response Examples</strong></summary>

#### `POST /api/x/ai/generate`

**Request:**
```json
{
  "topic": "Why shipping small increments beats long planning cycles",
  "tone": "sharp",
  "format": "insight",
  "context": "Audience: indie engineers building SaaS",
  "includeHashtags": false
}
```

**Response (`200 OK`):**
```json
{
  "provider": "gemini",
  "model": "gemini-2.5-flash",
  "drafts": [
    {
      "angle": "Speed of feedback",
      "text": "Long roadmaps optimize for certainty you don't have yet. Shipping a small slice today buys real user feedback tomorrow."
    }
  ]
}
```

#### `POST /api/x/post`

**Request:**
```json
{
  "text": "Shipped PostX v1: decoupled app auth, isolated X PKCE tokens, and a monochrome writing studio.",
  "aiPrompt": "PostX v1 launch update"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "post": {
    "id": "1890000000000000000",
    "text": "Shipped PostX v1: decoupled app auth, isolated X PKCE tokens, and a monochrome writing studio."
  },
  "record": {
    "id": 1,
    "x_user_id": "123456789",
    "x_username": "yourhandle",
    "x_post_id": "1890000000000000000",
    "content": "Shipped PostX v1: decoupled app auth, isolated X PKCE tokens, and a monochrome writing studio.",
    "ai_prompt": "PostX v1 launch update",
    "status": "published",
    "error_message": null,
    "created_at": "2026-12-11T16:45:00.000Z"
  }
}
```

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Security Considerations

### Implemented Protections
- **Strict Identity Isolation**: Application sessions (`sessions`) and X publishing tokens (`x_accounts`) are stored separately; X tokens are never returned to the browser.
- **Password & Session Cryptography**: Passwords use `bcryptjs` with 12 salt rounds; session tokens are 32-byte random `base64url` values stored only as `HMAC-SHA256(token, SESSION_SECRET)` hashes in SQLite.
- **Hardened Cookies**: `postx_session` is `HttpOnly`, expires after 7 days, and automatically enables `Secure` when `NODE_ENV=production` with an `https://` `BACKEND_URL`.
- **PKCE & Atomic State Consumption**: X OAuth uses `S256` PKCE (`32`-byte verifier) and `24`-byte hex `state` records with a 10-minute TTL consumed atomically in a SQLite transaction (`consumeStateTx`). The X callback also verifies `req.user.id === pending.user_id` when a session cookie is present.
- **Session Revocation & Redirect Hygiene**: Changing a password revokes all other active sessions for that user; `sanitizeRedirectPath` blocks open redirects (`//` or non-relative URLs); CORS enforces an explicit `FRONTEND_URL` allowlist.

### Production Hardening Notes
- **Token Encryption at Rest**: X `access_token` and `refresh_token` values are currently stored directly in SQLite (`x_accounts`). Before multi-tenant production deployment, encrypt token columns at rest (e.g., AES-256-GCM with a dedicated key) and restrict filesystem permissions on `data/postx.db`.
- **Rate Limiting**: Express rate limiting is not yet enabled on `/auth/*` or `/api/x/ai/generate`; place a reverse proxy or middleware rate limiter in front of public deployments.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Future Improvements

The following enhancements are **not yet implemented** and represent logical next milestones:

- [ ] **Encrypt X OAuth tokens at rest** in `x_accounts` using authenticated encryption (AES-256-GCM).
- [ ] **Thread composer & media uploads** for multi-post X threads and image attachments.
- [ ] **Post scheduling queue** with background job execution and timezone-aware calendar controls.
- [ ] **API rate limiting** on authentication and AI generation endpoints.
- [ ] **Automated test suite** covering auth flows, PKCE state verification, weighted character counting, and publishing error paths.
- [ ] **Multi-account X workspaces** allowing a single PostX user to link and switch between multiple X handles.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/divider-light.svg">
  <img alt="" src="./docs/assets/divider-dark.svg" width="100%">
</picture>

## Contributing

Contributions, bug reports, and architecture improvements are welcome:

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep frontend (`my-app/`) and backend (`src/`) changes cleanly scoped and run `npm --prefix my-app run lint` and `npm run build` before opening a PR.
3. Never commit `.env`, `src/.env`, `my-app/.env.local`, or `data/postx.db`.
4. Open a pull request describing what changed, why, and how you tested it.

## License

No `LICENSE` file is currently present in this repository. All rights remain reserved by the author until an explicit open-source license (such as MIT) is added to the project root.

## Author

Built and maintained by **Anurag Singh** ([@anuragsinghofficial2611](https://github.com/anuragsinghofficial2611)).

<br />

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/footer-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/footer-light.svg">
  <img alt="PostX — Draft with clarity. Publish without friction." src="./docs/assets/footer-dark.svg" width="100%">
</picture>

<br />

<p>
  <a href="[https://github.com/anuragsinghofficial2611/testing](https://github.com/anuragsinghofficial2611/testing)">Repository</a> &nbsp;&middot;&nbsp;
  <a href="[https://github.com/anuragsinghofficial2611/testing/issues](https://github.com/anuragsinghofficial2611/testing/issues)">Report an Issue</a> &nbsp;&middot;&nbsp;
  <a href="[https://github.com/anuragsinghofficial2611/testing/pulls](https://github.com/anuragsinghofficial2611/testing/pulls)">Pull Requests</a> &nbsp;&middot;&nbsp;
  <a href="#overview">Back to Top &uarr;</a>
</p>

</div>
