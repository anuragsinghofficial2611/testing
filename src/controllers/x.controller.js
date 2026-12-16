import { db } from "../config/db.js";
import { env } from "../config/env.js";
import { generatePostDrafts } from "../services/ai.service.js";
import { consumeOAuthState, createOAuthState } from "../services/x/auth.service.js";
import {
  createPost,
  exchangeCode,
  getAuthorizationUrl,
  getXUser,
  refreshAccessToken,
} from "../services/x/x.service.js";
import { HttpError } from "../utils/errors.js";
import {
  createCodeChallenge,
  createCodeVerifier,
  createState,
  sanitizeRedirectPath,
} from "../utils/oauth.js";

const URL_REGEX = /https?:\/\/\S+/g;
const X_URL_WEIGHT = 23;
const MAX_X_WEIGHTED_LENGTH = 280;

function getWeightedPostLength(text) {
  const withoutUrls = text.replace(URL_REGEX, "");
  const urlCount = (text.match(URL_REGEX) ?? []).length;
  return Array.from(withoutUrls).length + urlCount * X_URL_WEIGHT;
}

function redirectXError(res, redirectPath, message) {
  const url = new URL(`${env.frontendUrl}${redirectPath}`);
  url.searchParams.set("x_error", message);
  return res.redirect(url.toString());
}

export function getSanitizedXAccount(userId) {
  const row = db
    .prepare(
      `SELECT x_user_id, x_username, x_name, x_profile_image_url, expires_at, connected_at, updated_at, refresh_token
       FROM x_accounts
       WHERE user_id = ?`
    )
    .get(userId);

  if (!row) return null;

  return {
    id: row.x_user_id,
    username: row.x_username,
    name: row.x_name || row.x_username,
    profile_image_url: row.x_profile_image_url || null,
    expiresAt: row.expires_at || null,
    connectedAt: row.connected_at,
    updatedAt: row.updated_at,
    hasRefreshToken: Boolean(row.refresh_token),
  };
}

export function startXAuth(req, res) {
  const codeVerifier = createCodeVerifier();
  const state = createState();
  const redirectTo = sanitizeRedirectPath(req.query.next, "/dashboard");

  createOAuthState({
    state,
    provider: "x",
    codeVerifier,
    userId: req.user.id,
    redirectTo,
  });

  const codeChallenge = createCodeChallenge(codeVerifier);
  const authUrl = getAuthorizationUrl({ state, codeChallenge });

  res.json({ authUrl });
}

export async function handleXCallback(req, res) {
  let redirectPath = "/dashboard";

  try {
    const { code, state, error } = req.query;

    if (error) {
      return redirectXError(res, redirectPath, `X authorization failed (${error}).`);
    }

    const pending = consumeOAuthState({
      state: typeof state === "string" ? state : "",
      provider: "x",
    });

    if (!code || !pending || !pending.user_id || !pending.code_verifier) {
      return redirectXError(
        res,
        redirectPath,
        "Invalid or expired X OAuth state. Please try connecting again."
      );
    }

    redirectPath = sanitizeRedirectPath(pending.redirect_to, "/dashboard");

    // Defense in depth: if an app session cookie is present, verify ownership matches.
    if (req.user && req.user.id !== pending.user_id) {
      return redirectXError(
        res,
        redirectPath,
        "Session user mismatch during X authorization."
      );
    }

    const tokens = await exchangeCode({
      code: String(code),
      codeVerifier: pending.code_verifier,
    });

    const profile = await getXUser(tokens.access_token);
    const xUser = profile.data;
    if (!xUser?.id || !xUser?.username) {
      throw new Error("Could not retrieve your X profile details.");
    }

    const now = new Date().toISOString();
    const expiresAt = Date.now() + (tokens.expires_in || 7200) * 1000;

    db.prepare(
      `INSERT INTO x_accounts (
         user_id, x_user_id, x_username, x_name, x_profile_image_url,
         access_token, refresh_token, expires_at, connected_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         x_user_id = excluded.x_user_id,
         x_username = excluded.x_username,
         x_name = excluded.x_name,
         x_profile_image_url = excluded.x_profile_image_url,
         access_token = excluded.access_token,
         refresh_token = CASE
           WHEN x_accounts.x_user_id = excluded.x_user_id
             THEN COALESCE(excluded.refresh_token, x_accounts.refresh_token)
           ELSE excluded.refresh_token
         END,
         expires_at = excluded.expires_at,
         updated_at = excluded.updated_at`
    ).run(
      pending.user_id,
      String(xUser.id),
      xUser.username,
      xUser.name || xUser.username,
      xUser.profile_image_url || null,
      tokens.access_token,
      tokens.refresh_token || null,
      expiresAt,
      now,
      now
    );

    const url = new URL(`${env.frontendUrl}${redirectPath}`);
    url.searchParams.set("x", "connected");
    return res.redirect(url.toString());
  } catch (error) {
    return redirectXError(
      res,
      redirectPath,
      error.message || "Could not complete X account connection."
    );
  }
}

export function getConnectionStatus(req, res) {
  const account = getSanitizedXAccount(req.user.id);
  res.json({
    connected: Boolean(account),
    user: account,
    expiresAt: account?.expiresAt || null,
  });
}

export function disconnectX(req, res) {
  db.prepare("DELETE FROM x_accounts WHERE user_id = ?").run(req.user.id);
  res.json({ success: true });
}

export async function generateAiDrafts(req, res, next) {
  try {
    const result = await generatePostDrafts(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function refreshAndPersistXTokens(xAccount) {
  if (!xAccount.refresh_token) {
    throw new HttpError(401, "Access token expired. Reconnect your X account.");
  }

  const refreshed = await refreshAccessToken(xAccount.refresh_token);
  const accessToken = refreshed.access_token;
  const refreshToken = refreshed.refresh_token || xAccount.refresh_token;
  const expiresAt = Date.now() + (refreshed.expires_in || 7200) * 1000;
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE x_accounts
     SET access_token = ?, refresh_token = ?, expires_at = ?, updated_at = ?
     WHERE user_id = ?`
  ).run(accessToken, refreshToken, expiresAt, now, xAccount.user_id);

  return accessToken;
}

async function ensureValidAccessToken(xAccount) {
  const isExpiringSoon =
    xAccount.expires_at && Date.now() >= xAccount.expires_at - 60_000;

  if (!isExpiringSoon) {
    return { accessToken: xAccount.access_token, refreshed: false };
  }

  const accessToken = await refreshAndPersistXTokens(xAccount);
  return { accessToken, refreshed: true };
}

function recordPostAttempt({
  userId,
  xUserId,
  xUsername,
  xPostId = null,
  content,
  aiPrompt = null,
  status,
  errorMessage = null,
}) {
  const createdAt = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO posts (user_id, x_user_id, x_username, x_post_id, content, ai_prompt, status, error_message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      xUserId,
      xUsername,
      xPostId,
      content,
      aiPrompt,
      status,
      errorMessage,
      createdAt
    );

  return db.prepare("SELECT * FROM posts WHERE id = ?").get(info.lastInsertRowid);
}

export async function publishPost(req, res, next) {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const aiPrompt =
    typeof req.body?.aiPrompt === "string" && req.body.aiPrompt.trim()
      ? req.body.aiPrompt.trim().slice(0, 500)
      : null;

  if (!text) {
    return res.status(400).json({ error: "Post text is required." });
  }
  if (getWeightedPostLength(text) > MAX_X_WEIGHTED_LENGTH || text.length > 1000) {
    return res.status(400).json({ error: "Post exceeds the 280-character X limit." });
  }

  const xAccount = db
    .prepare("SELECT * FROM x_accounts WHERE user_id = ?")
    .get(req.user.id);

  if (!xAccount?.access_token) {
    return res.status(401).json({ error: "Connect your X account first." });
  }

  try {
    let { accessToken, refreshed } = await ensureValidAccessToken(xAccount);
    let result;

    try {
      result = await createPost(accessToken, text);
    } catch (postError) {
      // Retry once if X returned 401 and we have a refresh token that wasn't just used.
      if (postError.status === 401 && !refreshed && xAccount.refresh_token) {
        accessToken = await refreshAndPersistXTokens(xAccount);
        result = await createPost(accessToken, text);
      } else {
        throw postError;
      }
    }

    const record = recordPostAttempt({
      userId: req.user.id,
      xUserId: xAccount.x_user_id,
      xUsername: xAccount.x_username,
      xPostId: result.data?.id || null,
      content: text,
      aiPrompt,
      status: "published",
    });

    return res.status(201).json({
      success: true,
      post: result.data,
      record,
    });
  } catch (error) {
    recordPostAttempt({
      userId: req.user.id,
      xUserId: xAccount.x_user_id,
      xUsername: xAccount.x_username,
      content: text,
      aiPrompt,
      status: "failed",
      errorMessage: error.message || "Failed to publish post.",
    });
    return next(error);
  }
}

export function listPosts(req, res) {
  const limitParam = Number(req.query.limit);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(Math.trunc(limitParam), 1), 100)
    : 50;

  const posts = db
    .prepare(
      `SELECT id, x_user_id, x_username, x_post_id, content, ai_prompt, status, error_message, created_at
       FROM posts
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(req.user.id, limit);

  res.json({ posts });
}
