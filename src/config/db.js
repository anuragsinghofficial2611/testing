import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { env } from "./env.js";

fs.mkdirSync(path.dirname(env.databasePath), { recursive: true });
export const db = new Database(env.databasePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
    avatar_url TEXT, password_hash TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS oauth_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL, provider_user_id TEXT NOT NULL, email TEXT, created_at TEXT NOT NULL,
    UNIQUE(provider, provider_user_id)
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT UNIQUE NOT NULL, expires_at INTEGER NOT NULL, created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS oauth_states (
    state TEXT PRIMARY KEY, provider TEXT NOT NULL, code_verifier TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, redirect_to TEXT, expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS x_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    x_user_id TEXT NOT NULL, x_username TEXT NOT NULL, x_name TEXT, x_profile_image_url TEXT,
    access_token TEXT NOT NULL, refresh_token TEXT, expires_at INTEGER, connected_at TEXT NOT NULL, updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS linkedin_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    linkedin_user_id TEXT NOT NULL, linkedin_name TEXT NOT NULL, linkedin_email TEXT,
    linkedin_profile_image_url TEXT, access_token TEXT NOT NULL, expires_at INTEGER,
    connected_at TEXT NOT NULL, updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    x_user_id TEXT, x_username TEXT, x_post_id TEXT, content TEXT NOT NULL, ai_prompt TEXT,
    status TEXT NOT NULL, error_message TEXT, created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS linkedin_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    linkedin_user_id TEXT NOT NULL, linkedin_post_id TEXT, content TEXT NOT NULL, ai_prompt TEXT,
    status TEXT NOT NULL, error_message TEXT, created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS idx_oauth_accounts_user_id ON oauth_accounts(user_id);
  CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
  CREATE INDEX IF NOT EXISTS idx_linkedin_posts_user_id ON linkedin_posts(user_id);
`);

export function purgeExpiredAuthRecords() {
  const now = Date.now();
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
  db.prepare("DELETE FROM oauth_states WHERE expires_at <= ?").run(now);
}
