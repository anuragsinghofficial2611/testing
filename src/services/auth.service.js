import bcrypt from "bcryptjs";
import { db, purgeExpiredAuthRecords } from "../../config/db.js";
import { env } from "../../config/env.js";
import { HttpError } from "../../utils/errors.js";
import { createSessionToken, hashToken } from "../../utils/oauth.js";

export const SESSION_COOKIE_NAME = "postx_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
const BCRYPT_ROUNDS = 12;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getSessionCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: "/",
    ...(expiresAt ? { expires: new Date(expiresAt) } : {}),
  };
}

export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function getUserProviders(userId) {
  const rows = db
    .prepare("SELECT provider FROM oauth_accounts WHERE user_id = ? ORDER BY provider")
    .all(userId);
  return rows.map((row) => row.provider);
}

export function sanitizeUser(userRow) {
  if (!userRow) return null;
  return {
    id: userRow.id,
    email: userRow.email,
    name: userRow.name,
    avatarUrl: userRow.avatar_url || null,
    hasPassword: Boolean(userRow.password_hash),
    providers: getUserProviders(userRow.id),
    createdAt: userRow.created_at,
  };
}

export async function registerWithEmail({ email, password, name }) {

  //things to improve - implement zod validation directly rather than manual verification
  const cleanEmail = normalizeEmail(email);
  const cleanName = typeof name === "string" ? name.trim() : "";

  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new HttpError(400, "Please enter a valid email address.");
  }
  if (!cleanName || cleanName.length < 2 || cleanName.length > 80) {
    throw new HttpError(400, "Name must be between 2 and 80 characters.");
  }
  if (typeof password !== "string" || password.length < 8) {
    throw new HttpError(400, "Password must be at least 8 characters long.");
  }
  if (password.length > 128) {
    throw new HttpError(400, "Password must be 128 characters or fewer.");
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(cleanEmail);
  if (existing) {
    throw new HttpError(
      409,
      "An account with this email already exists. Please sign in instead."
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const now = new Date().toISOString();

  let insertResult;
  try {
    insertResult = db
      .prepare(
        `INSERT INTO users (email, name, password_hash, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(cleanEmail, cleanName, passwordHash, now, now);
  } catch (error) {
    if (error?.code === "SQLITE_CONSTRAINT_UNIQUE") {
      throw new HttpError(
        409,
        "An account with this email already exists. Please sign in instead."
      );
    }
    throw error;
  }

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(insertResult.lastInsertRowid);
  const session = createSession(user.id);
  return { user: sanitizeUser(user), session };
}

export async function loginWithEmail({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  if (!EMAIL_REGEX.test(cleanEmail) || typeof password !== "string" || !password) {
    throw new HttpError(400, "Email and password are required.");
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(cleanEmail);
  if (!user) {
    throw new HttpError(401, "Invalid email or password.");
  }

  if (!user.password_hash) {
    const providers = getUserProviders(user.id);
    const providerList = providers.length > 0 ? providers.join(" or ") : "OAuth";
    throw new HttpError(
      401,
      `This account uses ${providerList} sign-in. Continue with your provider or set a password in Settings.`
    );
  }

  const matches = await bcrypt.compare(password, user.password_hash);
  if (!matches) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const session = createSession(user.id);
  return { user: sanitizeUser(user), session };
}

const upsertOAuthTransaction = db.transaction(
  ({ provider, providerUserId, email, name, avatarUrl }) => {
    const cleanEmail = normalizeEmail(email);
    const now = new Date().toISOString();

    const linked = db
      .prepare(
        "SELECT user_id FROM oauth_accounts WHERE provider = ? AND provider_user_id = ?"
      )
      .get(provider, String(providerUserId));

    if (linked) {
      if (avatarUrl) {
        db.prepare(
          "UPDATE users SET avatar_url = COALESCE(avatar_url, ?), updated_at = ? WHERE id = ?"
        ).run(avatarUrl, now, linked.user_id);
      }
      return db.prepare("SELECT * FROM users WHERE id = ?").get(linked.user_id);
    }

    let user = db.prepare("SELECT * FROM users WHERE email = ?").get(cleanEmail);

    if (!user) {
      const displayName =
        (typeof name === "string" && name.trim()) ||
        cleanEmail.split("@")[0] ||
        "PostX User";

      const insertUser = db
        .prepare(
          `INSERT INTO users (email, name, avatar_url, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(cleanEmail, displayName.slice(0, 80), avatarUrl || null, now, now);

      user = db
        .prepare("SELECT * FROM users WHERE id = ?")
        .get(insertUser.lastInsertRowid);
    } else if (avatarUrl && !user.avatar_url) {
      db.prepare("UPDATE users SET avatar_url = ?, updated_at = ? WHERE id = ?").run(
        avatarUrl,
        now,
        user.id
      );
      user = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
    }

    db.prepare(
      `INSERT INTO oauth_accounts (user_id, provider, provider_user_id, email, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(user.id, provider, String(providerUserId), cleanEmail, now);

    return user;
  }
);

export function findOrCreateOAuthUser(profile) {
  if (!profile?.email) {
    throw new HttpError(
      400,
      `Your ${profile?.provider || "OAuth"} account did not provide a verified email address.`
    );
  }
  const user = upsertOAuthTransaction(profile);
  const session = createSession(user.id);
  return { user: sanitizeUser(user), session };
}

export function createSession(userId) {
  purgeExpiredAuthRecords();
  const token = createSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO sessions (user_id, token_hash, expires_at, created_at)
     VALUES (?, ?, ?, ?)`
  ).run(userId, tokenHash, expiresAt, now);

  return { token, expiresAt };
}

export function getUserBySessionToken(token) {
  if (!token || typeof token !== "string") return null;

  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at, u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash);

  if (!row) return null;

  if (row.expires_at <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE id = ?").run(row.session_id);
    return null;
  }

  return sanitizeUser(row);
}

export function revokeSession(token) {
  if (!token || typeof token !== "string") return;
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

export function createOAuthState({
  state,
  provider,
  codeVerifier = null,
  userId = null,
  redirectTo = null,
}) {
  purgeExpiredAuthRecords();
  const expiresAt = Date.now() + OAUTH_STATE_TTL_MS;
  db.prepare(
    `INSERT INTO oauth_states (state, provider, code_verifier, user_id, redirect_to, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(state, provider, codeVerifier, userId, redirectTo, expiresAt);
}

const consumeStateTx = db.transaction((state, provider) => {
  const row = db
    .prepare("SELECT * FROM oauth_states WHERE state = ? AND provider = ?")
    .get(state, provider);

  if (!row) return null;
  db.prepare("DELETE FROM oauth_states WHERE state = ?").run(state);

  if (row.expires_at <= Date.now()) {
    return null;
  }
  return row;
});

export function consumeOAuthState({ state, provider }) {
  if (!state || typeof state !== "string") return null;
  return consumeStateTx(state, provider);
}

export function updateUserProfile(userId, { name }) {
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanName || cleanName.length < 2 || cleanName.length > 80) {
    throw new HttpError(400, "Name must be between 2 and 80 characters.");
  }
  const now = new Date().toISOString();
  db.prepare("UPDATE users SET name = ?, updated_at = ? WHERE id = ?").run(
    cleanName,
    now,
    userId
  );
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  return sanitizeUser(user);
}

export async function updateUserPassword(
  userId,
  { currentPassword, newPassword, currentSessionToken = null }
) {
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    throw new HttpError(400, "New password must be at least 8 characters long.");
  }
  if (newPassword.length > 128) {
    throw new HttpError(400, "New password must be 128 characters or fewer.");
  }

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  if (!user) {
    throw new HttpError(404, "User not found.");
  }

  if (user.password_hash) {
    if (typeof currentPassword !== "string" || !currentPassword) {
      throw new HttpError(400, "Current password is required.");
    }
    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) {
      throw new HttpError(401, "Current password is incorrect.");
    }
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  const now = new Date().toISOString();
  db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
    passwordHash,
    now,
    userId
  );

  // Revoke other active sessions after a password change while keeping this session active.
  if (currentSessionToken) {
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").run(
      userId,
      hashToken(currentSessionToken)
    );
  }

  const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  return sanitizeUser(updated);
}

export function deleteUserAccount(userId) {
  db.prepare("DELETE FROM users WHERE id = ?").run(userId);
}
