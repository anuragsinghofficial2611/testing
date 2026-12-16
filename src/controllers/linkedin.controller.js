import { db } from "../config/db.js";
import { env } from "../config/env.js";
import { consumeOAuthState, createOAuthState } from "../services/x/auth.service.js";
import { generateLinkedInDrafts } from "../services/linkedin/ai.service.js";
import {
  exchangeLinkedInCode,
  getLinkedInAuthorizationUrl,
  getLinkedInProfile,
  isLinkedInConfigured,
  publishLinkedInTextPost,
} from "../services/linkedin/linkedin.service.js";
import { HttpError } from "../utils/errors.js";
import { createState, sanitizeRedirectPath } from "../utils/oauth.js";

function redirectLinkedInError(res, path, message) {
  const url = new URL(`${env.frontendUrl}${path}`);
  url.searchParams.set("linkedin_error", message);
  return res.redirect(url.toString());
}

export function startLinkedInAuth(req, res, next) {
  try {
    const state = createState();
    const redirectTo = sanitizeRedirectPath(req.query.next, "/connections");
    createOAuthState({ state, provider: "linkedin", userId: req.user.id, redirectTo });
    res.json({ authUrl: getLinkedInAuthorizationUrl(state) });
  } catch (error) { next(error); }
}

export async function handleLinkedInCallback(req, res) {
  let redirectPath = "/connections";
  try {
    const { code, state, error } = req.query;
    if (error) return redirectLinkedInError(res, redirectPath, `LinkedIn authorization failed (${error}).`);
    const pending = consumeOAuthState({ state: typeof state === "string" ? state : "", provider: "linkedin" });
    if (!code || !pending?.user_id) return redirectLinkedInError(res, redirectPath, "Invalid or expired LinkedIn OAuth state. Please connect again.");
    redirectPath = sanitizeRedirectPath(pending.redirect_to, "/connections");

    const tokens = await exchangeLinkedInCode(String(code));
    const profile = await getLinkedInProfile(tokens.access_token);
    const memberId = String(profile.sub);
    const displayName = [profile.given_name, profile.family_name].filter(Boolean).join(" ") || profile.name || "LinkedIn member";
    const now = new Date().toISOString();
    const expiresAt = Date.now() + Number(tokens.expires_in || 5184000) * 1000;

    db.prepare(`
      INSERT INTO linkedin_accounts (
        user_id, linkedin_user_id, linkedin_name, linkedin_email, linkedin_profile_image_url,
        access_token, expires_at, connected_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        linkedin_user_id = excluded.linkedin_user_id,
        linkedin_name = excluded.linkedin_name,
        linkedin_email = excluded.linkedin_email,
        linkedin_profile_image_url = excluded.linkedin_profile_image_url,
        access_token = excluded.access_token,
        expires_at = excluded.expires_at,
        updated_at = excluded.updated_at
    `).run(pending.user_id, memberId, displayName, profile.email || null, profile.picture || null,
      tokens.access_token, expiresAt, now, now);

    const url = new URL(`${env.frontendUrl}${redirectPath}`);
    url.searchParams.set("linkedin", "connected");
    return res.redirect(url.toString());
  } catch (error) {
    return redirectLinkedInError(res, redirectPath, error.message || "Could not connect LinkedIn.");
  }
}

function getSafeAccount(userId) {
  const row = db.prepare(`
    SELECT linkedin_user_id, linkedin_name, linkedin_email, linkedin_profile_image_url,
      expires_at, connected_at, updated_at
    FROM linkedin_accounts WHERE user_id = ?
  `).get(userId);
  if (!row) return null;
  return {
    id: row.linkedin_user_id, name: row.linkedin_name, email: row.linkedin_email,
    profile_image_url: row.linkedin_profile_image_url, expiresAt: row.expires_at,
    connectedAt: row.connected_at, updatedAt: row.updated_at,
  };
}

export function getLinkedInStatus(req, res) {
  const account = getSafeAccount(req.user.id);
  res.json({ connected: Boolean(account), user: account });
}

export function disconnectLinkedIn(req, res) {
  db.prepare("DELETE FROM linkedin_accounts WHERE user_id = ?").run(req.user.id);
  res.json({ success: true });
}

export async function generateLinkedInPost(req, res, next) {
  try { res.json(await generateLinkedInDrafts(req.body)); }
  catch (error) { next(error); }
}

export async function publishLinkedInPost(req, res, next) {
  const content = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const aiPrompt = typeof req.body?.aiPrompt === "string" ? req.body.aiPrompt.trim().slice(0, 800) : null;
  if (!content) return res.status(400).json({ error: "Post text is required." });
  if (content.length > 3000) return res.status(400).json({ error: "LinkedIn text post must be 3,000 characters or fewer." });

  const account = db.prepare("SELECT * FROM linkedin_accounts WHERE user_id = ?").get(req.user.id);
  if (!account?.access_token) return res.status(401).json({ error: "Connect your LinkedIn account first." });
  if (account.expires_at && Date.now() >= account.expires_at) {
    return res.status(401).json({ error: "LinkedIn access token expired. Reconnect your LinkedIn account." });
  }

  try {
    const published = await publishLinkedInTextPost(account.access_token, account.linkedin_user_id, content);
    const createdAt = new Date().toISOString();
    const result = db.prepare(`
      INSERT INTO linkedin_posts (user_id, linkedin_user_id, linkedin_post_id, content, ai_prompt, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'published', ?)
    `).run(req.user.id, account.linkedin_user_id, published.id, content, aiPrompt, createdAt);
    const record = db.prepare("SELECT * FROM linkedin_posts WHERE id = ?").get(result.lastInsertRowid);
    return res.status(201).json({ success: true, post: { id: published.id }, record });
  } catch (error) {
    const createdAt = new Date().toISOString();
    db.prepare(`
      INSERT INTO linkedin_posts (user_id, linkedin_user_id, content, ai_prompt, status, error_message, created_at)
      VALUES (?, ?, ?, ?, 'failed', ?, ?)
    `).run(req.user.id, account.linkedin_user_id, content, aiPrompt, error.message || "Publishing failed.", createdAt);
    return next(error);
  }
}

export function listLinkedInPosts(req, res) {
  const limitValue = Number(req.query.limit);
  const limit = Number.isFinite(limitValue) ? Math.min(Math.max(Math.trunc(limitValue), 1), 100) : 50;
  const posts = db.prepare(`
    SELECT id, linkedin_user_id, linkedin_post_id, content, ai_prompt, status, error_message, created_at
    FROM linkedin_posts WHERE user_id = ? ORDER BY id DESC LIMIT ?
  `).all(req.user.id, limit);
  res.json({ posts });
}
