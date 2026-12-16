import { env } from "../../config/env.js";
import { HttpError } from "../../utils/errors.js";

const AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const API_URL = "https://api.linkedin.com";

export function isLinkedInConfigured() {
  return Boolean(env.linkedinClientId && env.linkedinClientSecret);
}

export function getLinkedInAuthorizationUrl(state) {
  if (!isLinkedInConfigured()) {
    throw new HttpError(503, "LinkedIn OAuth is not configured. Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET.");
  }
  const url = new URL(AUTH_URL);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: env.linkedinClientId,
    redirect_uri: env.linkedinCallbackUrl,
    state,
    scope: "openid profile email w_member_social",
  }).toString();
  return url.toString();
}

export async function exchangeLinkedInCode(code) {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: env.linkedinClientId,
      client_secret: env.linkedinClientSecret,
      redirect_uri: env.linkedinCallbackUrl,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new HttpError(response.status >= 400 && response.status < 500 ? 401 : 502,
      data.error_description || data.error || "LinkedIn token exchange failed.");
  }
  return data;
}

export async function getLinkedInProfile(accessToken) {
  const response = await fetch(`${API_URL}/v2/userinfo`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.sub) {
    throw new HttpError(response.status || 502, data.message || "Could not retrieve LinkedIn profile.");
  }
  return data;
}

export async function publishLinkedInTextPost(accessToken, memberId, commentary) {
  const response = await fetch(`${API_URL}/rest/posts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "LinkedIn-Version": env.linkedinApiVersion,
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify({
      author: `urn:li:person:${memberId}`,
      commentary,
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.message || data.error_description || data.serviceErrorCode;
    throw new HttpError(response.status, typeof message === "string" ? message : "LinkedIn post request failed.");
  }
  return { id: response.headers.get("x-restli-id"), data };
}
