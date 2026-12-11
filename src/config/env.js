import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");

// Support both root .env (standard) and legacy src/.env without overriding process env.
const envCandidates = [
  path.join(rootDir, ".env"),
  path.join(rootDir, "src", ".env"),
];

for (const envPath of envCandidates) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

const required = ["X_CLIENT_ID", "X_CALLBACK_URL", "SESSION_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 5000);
const backendUrl = (process.env.BACKEND_URL || `http://localhost:${port}`).replace(/\/+$/, "");
const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/+$/, "");

export const env = {
  rootDir,
  isProduction,
  port,
  backendUrl,
  frontendUrl,
  sessionSecret: process.env.SESSION_SECRET,
  databasePath: process.env.DATABASE_PATH || path.join(rootDir, "data", "postx.db"),

  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === "true"
    : isProduction && backendUrl.startsWith("https://"),
  cookieSameSite: process.env.COOKIE_SAME_SITE || "lax",

  // X (Twitter) OAuth 2.0
  xClientId: process.env.X_CLIENT_ID,
  xClientSecret: process.env.X_CLIENT_SECRET || "",
  xCallbackUrl: process.env.X_CALLBACK_URL,

  // Google OAuth 2.0
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || `${backendUrl}/auth/google/callback`,

  // GitHub OAuth 2.0
  githubClientId: process.env.GITHUB_CLIENT_ID || "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || "",
  githubCallbackUrl: process.env.GITHUB_CALLBACK_URL || `${backendUrl}/auth/github/callback`,

  // AI Generation
  aiProvider: (process.env.AI_PROVIDER || "auto").toLowerCase(),
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
};
