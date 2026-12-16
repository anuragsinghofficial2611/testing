import { env } from "../../config/env.js";
import { HttpError } from "../../utils/errors.js";

export function isGoogleConfigured() {
  return Boolean(env.googleClientId && env.googleClientSecret);
}

export function isGithubConfigured() {
  return Boolean(env.githubClientId && env.githubClientSecret);
}

export function getGoogleAuthUrl(state) {
  if (!isGoogleConfigured()) {
    throw new HttpError(
      503,
      "Google OAuth is not configured on the server. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET."
    );
  }

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleCallbackUrl,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  }).toString();

  return url.toString();
}

export async function fetchGoogleProfile(code) {
  if (!isGoogleConfigured()) {
    throw new HttpError(503, "Google OAuth is not configured on the server.");
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      redirect_uri: env.googleCallbackUrl,
      grant_type: "authorization_code",
    }),
  });

  const tokenData = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new HttpError(
      401,
      tokenData.error_description || "Failed to exchange Google authorization code."
    );
  }

  const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  const profile = await userRes.json().catch(() => ({}));
  if (!userRes.ok || !profile.sub) {
    throw new HttpError(401, "Failed to fetch Google user profile.");
  }

  if (!profile.email || profile.email_verified === false) {
    throw new HttpError(400, "Your Google account must have a verified email address.");
  }

  return {
    provider: "google",
    providerUserId: String(profile.sub),
    email: profile.email,
    name: profile.name || profile.email.split("@")[0],
    avatarUrl: profile.picture || null,
  };
}

export function getGithubAuthUrl(state) {
  if (!isGithubConfigured()) {
    throw new HttpError(
      503,
      "GitHub OAuth is not configured on the server. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET."
    );
  }

  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: env.githubClientId,
    redirect_uri: env.githubCallbackUrl,
    scope: "read:user user:email",
    state,
  }).toString();

  return url.toString();
}

export async function fetchGithubProfile(code) {
  if (!isGithubConfigured()) {
    throw new HttpError(503, "GitHub OAuth is not configured on the server.");
  }

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: env.githubClientId,
      client_secret: env.githubClientSecret,
      code,
      redirect_uri: env.githubCallbackUrl,
    }),
  });

  const tokenData = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new HttpError(
      401,
      tokenData.error_description || "Failed to exchange GitHub authorization code."
    );
  }

  const ghHeaders = {
    Authorization: `Bearer ${tokenData.access_token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "PostX-App",
  };

  const userRes = await fetch("https://api.github.com/user", { headers: ghHeaders });
  const profile = await userRes.json().catch(() => ({}));
  if (!userRes.ok || !profile.id) {
    throw new HttpError(401, "Failed to fetch GitHub user profile.");
  }

  const emailsRes = await fetch("https://api.github.com/user/emails", {
    headers: ghHeaders,
  });
  const emails = emailsRes.ok ? await emailsRes.json().catch(() => []) : [];

  let verifiedEmail = null;
  if (Array.isArray(emails)) {
    const primary = emails.find((item) => item.primary && item.verified);
    const anyVerified = emails.find((item) => item.verified);
    verifiedEmail = primary?.email || anyVerified?.email || null;
  }

  if (!verifiedEmail) {
    throw new HttpError(
      400,
      "Your GitHub account must have a verified email address."
    );
  }

  return {
    provider: "github",
    providerUserId: String(profile.id),
    email: verifiedEmail,
    name: profile.name || profile.login || verifiedEmail.split("@")[0],
    avatarUrl: profile.avatar_url || null,
  };
}
