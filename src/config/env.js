import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
for (const envPath of [path.join(rootDir, ".env"), path.join(rootDir, "src", ".env")]) {
  if (fs.existsSync(envPath)) dotenv.config({ path: envPath });
}

if (!process.env.SESSION_SECRET) {
  throw new Error("Missing required environment variable: SESSION_SECRET");
}

const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 5000);
const backendUrl = (process.env.BACKEND_URL || `http://localhost:${port}`).replace(/\/+$/, "");
const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/+$/, "");

export const env = {
  rootDir, isProduction, port, backendUrl, frontendUrl,
  sessionSecret: process.env.SESSION_SECRET,
  databasePath: process.env.DATABASE_PATH || path.join(rootDir, "data", "postx.db"),
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === "true" : isProduction && backendUrl.startsWith("https://"),
  cookieSameSite: process.env.COOKIE_SAME_SITE || "lax",
  xClientId: process.env.X_CLIENT_ID || "",
  xClientSecret: process.env.X_CLIENT_SECRET || "",
  xCallbackUrl: process.env.X_CALLBACK_URL || `${backendUrl}/auth/x/callback`,
  linkedinClientId: process.env.LINKEDIN_CLIENT_ID || "",
  linkedinClientSecret: process.env.LINKEDIN_CLIENT_SECRET || "",
  linkedinCallbackUrl: process.env.LINKEDIN_CALLBACK_URL || `${backendUrl}/auth/linkedin/callback`,
  linkedinApiVersion: process.env.LINKEDIN_API_VERSION || "202607",
  linkedinReadScopesEnabled: process.env.LINKEDIN_READ_SCOPES_ENABLED === "true",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || `${backendUrl}/auth/google/callback`,
  githubClientId: process.env.GITHUB_CLIENT_ID || "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || "",
  githubCallbackUrl: process.env.GITHUB_CALLBACK_URL || `${backendUrl}/auth/github/callback`,
  aiProvider: (process.env.AI_PROVIDER || "auto").toLowerCase(),
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-4-hydrogen",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
};
