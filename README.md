# X OAuth 2.0 + React Demo

A full-stack example of X OAuth 2.0 Authorization Code Flow with PKCE. The frontend is React + Vite; the backend is Express. OAuth tokens remain on the server in the session.

## Requirements

- Node.js 20+
- An X Developer App configured for OAuth 2.0 user authentication

## Setup

1. Install dependencies from the repository root:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your X app credentials.

3. In the X Developer Portal, configure the callback URL to exactly match `X_CALLBACK_URL`. Enable user authentication and the scopes `tweet.read`, `tweet.write`, `users.read`, and `offline.access`.

4. Start both the Express API and React development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 and connect your X account.

## Production build

Build the React frontend:

```bash
npm run build
NODE_ENV=production npm start
```

The Express server serves the built React app from `client/dist` in production. Set `NODE_ENV=production` in your deployment environment and use HTTPS.

## Environment variables

| Variable | Description |
| --- | --- |
| `PORT` | Express API port (default: 5000) |
| `X_CLIENT_ID` | OAuth 2.0 client ID |
| `X_CLIENT_SECRET` | Client secret for a confidential web app; leave empty for a public client |
| `X_CALLBACK_URL` | Exact callback URL configured in the X Developer Portal |
| `SESSION_SECRET` | Long random secret used to sign the session cookie |

## API

- `GET /auth/x` — begin authorization
- `GET /auth/x/callback` — OAuth callback
- `GET /auth/x/status` — current session connection status
- `POST /auth/x/post` — publish JSON `{ "text": "..." }`
- `POST /auth/x/disconnect` — clear the local session's X credentials
- `GET /health` — API health check

## Project structure

```text
client/
  index.html
  vite.config.js
  src/
    App.jsx
    main.jsx
    styles.css
src/
  config/
  controllers/
  routes/
  services/
  utils/
  server.js
```

## Production notes

This is a learning/demo implementation, not a production multi-user deployment:

- The default `express-session` MemoryStore is not suitable for production. Use a persistent session store such as Redis.
- Persist tokens securely per application user; never expose tokens to browser JavaScript.
- Use HTTPS in production and set secure cookies.
- Add CSRF protection to state-changing application endpoints and rate limiting.
- Local disconnect clears this demo session only; it does not revoke authorization at X.
- Confirm the token endpoint authentication method required by your X Developer App client type.
- Respect X API limits and platform terms.

Never commit your real `.env`, client secret, access token, or refresh token.
