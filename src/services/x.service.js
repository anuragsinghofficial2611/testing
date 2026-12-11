import { env } from "../config/env.js";
import { HttpError } from "../utils/errors.js";

const AUTHORIZE_URL = "https://x.com/i/oauth2/authorize";
const TOKEN_URL = "https://api.x.com/2/oauth2/token";
const API_BASE_URL = "https://api.x.com/2";
const SCOPES = ["tweet.read", "tweet.write", "users.read", "offline.access"];

export function getAuthorizationUrl({ state, codeChallenge }) {
  const url = new URL(AUTHORIZE_URL);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: env.xClientId,
    redirect_uri: env.xCallbackUrl,
    scope: SCOPES.join(" "),
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  }).toString();
  return url.toString();
}

async function requestToken(params) {
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };

  // Confidential web apps authenticate with client credentials.
  if (env.xClientSecret) {
    headers.Authorization = `Basic ${Buffer.from(
      `${env.xClientId}:${env.xClientSecret}`
    ).toString("base64")}`;
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers,
    body: new URLSearchParams(params),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new HttpError(
      response.status >= 400 && response.status < 500 ? 401 : 502,
      data.error_description || data.error || "X token request failed"
    );
  }
  return data;
}

export function exchangeCode({ code, codeVerifier }) {
  return requestToken({
    grant_type: "authorization_code",
    code,
    redirect_uri: env.xCallbackUrl,
    code_verifier: codeVerifier,
    ...(env.xClientSecret ? {} : { client_id: env.xClientId }),
  });
}

export function refreshAccessToken(refreshToken) {
  return requestToken({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    ...(env.xClientSecret ? {} : { client_id: env.xClientId }),
  });
}

async function xRequest(path, accessToken, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new HttpError(
      response.status,
      data.detail || data.title || data.error || "X API request failed"
    );
  }
  return data;
}

export function getXUser(accessToken) {
  return xRequest("/users/me?user.fields=id,name,username,profile_image_url", accessToken);
}

export function createPost(accessToken, text) {
  return xRequest("/tweets", accessToken, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}
