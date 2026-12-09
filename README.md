# X OAuth 2.0 Demo

A small Express + vanilla frontend example demonstrating X OAuth 2.0 Authorization Code Flow with PKCE and publishing a post with the authenticated user's account.

## Requirements

- Node.js 20+ (uses the built-in `fetch` API)
- An X Developer App configured for OAuth 2.0 user authentication

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your X app credentials.

3. In the X Developer Portal, configure the OAuth 2.0 callback URL to exactly match `X_CALLBACK_URL`. Enable user authentication and the scopes `tweet.read`, `tweet.write`, `users.read`, and `offline.access`.

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5000 and connect your X account.

## Environment variables

| Variable | Description |
| --- | --- |
| `PORT` | Local server port (default: 5000) |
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

## Important production notes

This is a learning/demo implementation, not a production multi-user deployment:

- The default `express-session` MemoryStore is not suitable for production. Use a persistent session store such as Redis.
- Persist tokens securely per application user; never expose tokens to browser JavaScript.
- Use HTTPS in production and set secure cookies.
- Add CSRF protection to state-changing application endpoints and rate limiting.
- Local disconnect clears the demo session only; it does not revoke the authorization at X.
- Confirm the token endpoint authentication method required by the client type configured in your X Developer App.
- Respect X API limits and platform terms.

Never commit your real `.env`, client secret, access token, or refresh token.
