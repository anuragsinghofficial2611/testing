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
  const scopes = ["openid", "profile", "email", "w_member_social"];
  if (env.linkedinReadScopesEnabled) {
    scopes.push("r_member_social", "r_member_postAnalytics");
  }

  const url = new URL(AUTH_URL);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: env.linkedinClientId,
    redirect_uri: env.linkedinCallbackUrl,
    state,
    scope: scopes.join(" "),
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

function linkedinHeaders(accessToken, extra = {}) {
  return {
    Authorization: `Bearer ${accessToken}`,
    "LinkedIn-Version": env.linkedinApiVersion,
    "X-Restli-Protocol-Version": "2.0.0",
    ...extra,
  };
}

async function readLinkedInResponse(response, fallback) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.message || data.error_description || data.serviceErrorCode;
    if (response.status === 403) {
      throw new HttpError(403, "LinkedIn denied this request. Check that your app has access to the required LinkedIn API product and that the connected account granted the permission needed for this operation.");
    }
    throw new HttpError(response.status, typeof message === "string" ? message : fallback);
  }
  return data;
}

export async function uploadLinkedInImage(accessToken, memberId, image) {
  const mimeType = typeof image?.mimeType === "string" ? image.mimeType : "";
  const base64 = typeof image?.data === "string" ? image.data : "";
  if (!new Set(["image/jpeg", "image/png", "image/gif"]).has(mimeType)) {
    throw new HttpError(400, "Choose a JPG, PNG, or GIF image.");
  }
  if (!base64 || base64.length > 7_000_000) {
    throw new HttpError(400, "Image is missing or exceeds the 5 MB upload limit.");
  }
  const bytes = Buffer.from(base64, "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) {
    throw new HttpError(400, "Image must be 5 MB or smaller.");
  }

  const initResponse = await fetch(`${API_URL}/rest/images?action=initializeUpload`, {
    method: "POST",
    headers: linkedinHeaders(accessToken, { "Content-Type": "application/json" }),
    body: JSON.stringify({ initializeUploadRequest: { owner: `urn:li:person:${memberId}` } }),
  });
  const init = await readLinkedInResponse(initResponse, "Could not initialize LinkedIn image upload.");
  const uploadUrl = init.value?.uploadUrl;
  const imageUrn = init.value?.image;
  if (!uploadUrl || !imageUrn) {
    throw new HttpError(502, "LinkedIn did not return an image upload URL.");
  }

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": mimeType,
    },
    body: bytes,
  });
  if (!uploadResponse.ok) {
    throw new HttpError(uploadResponse.status, "LinkedIn image upload failed. Try another image.");
  }
  return imageUrn;
}

export async function publishLinkedInTextPost(accessToken, memberId, commentary, imageUrn = null) {
  const response = await fetch(`${API_URL}/rest/posts`, {
    method: "POST",
    headers: linkedinHeaders(accessToken, { "Content-Type": "application/json" }),
    body: JSON.stringify({
      author: `urn:li:person:${memberId}`,
      commentary,
      ...(imageUrn ? { content: { media: { title: "Post image", id: imageUrn } } } : {}),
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

export async function getLinkedInPosts(accessToken, memberId, start = 0, count = 20) {
  const params = new URLSearchParams({
    q: "author",
    author: `urn:li:person:${memberId}`,
    viewContext: "AUTHOR",
    start: String(start),
    count: String(Math.min(Math.max(count, 1), 100)),
    sortBy: "CREATED",
  });
  const response = await fetch(`${API_URL}/rest/posts?${params}`, {
    headers: linkedinHeaders(accessToken, { "X-RestLi-Method": "FINDER" }),
  });
  return readLinkedInResponse(response, "Could not retrieve LinkedIn posts.");
}

export async function getLinkedInPostMetric(accessToken, postUrn, metric, aggregation = "TOTAL", dateRange = null) {
  // Rest.li's entity discriminator is "ugc" for a URN of type ugcPost.
  const entityType = postUrn.startsWith("urn:li:share:")
    ? "share"
    : postUrn.startsWith("urn:li:ugcPost:")
      ? "ugc"
      : null;
  if (!entityType) {
    throw new HttpError(400, "Enter a LinkedIn post URN (urn:li:share:... or urn:li:ugcPost:...).");
  }
  const params = new URLSearchParams({
    q: "entity",
    entity: `(${entityType}:${postUrn})`,
    queryType: metric,
    aggregation,
  });
  if (dateRange) params.set("dateRange", dateRange);
  const response = await fetch(`${API_URL}/rest/memberCreatorPostAnalytics?${params}`, {
    headers: linkedinHeaders(accessToken),
  });
  return readLinkedInResponse(response, `Could not retrieve ${metric.toLowerCase()} analytics.`);
}

export async function getLinkedInMonthlyMetric(accessToken, metric, dateRange) {
  const params = new URLSearchParams({
    q: "me",
    queryType: metric,
    aggregation: "DAILY",
    dateRange,
  });
  const response = await fetch(`${API_URL}/rest/memberCreatorPostAnalytics?${params}`, {
    headers: linkedinHeaders(accessToken),
  });
  return readLinkedInResponse(response, `Could not retrieve monthly ${metric.toLowerCase()} analytics.`);
}

export async function getLinkedInOverviewMetric(accessToken, metric) {
  const params = new URLSearchParams({ q: "me", queryType: metric, aggregation: "TOTAL" });
  const response = await fetch(`${API_URL}/rest/memberCreatorPostAnalytics?${params}`, {
    headers: linkedinHeaders(accessToken),
  });
  return readLinkedInResponse(response, `Could not retrieve account ${metric.toLowerCase()} analytics.`);
}
