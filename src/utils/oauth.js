import crypto from "node:crypto";
import { env } from "../config/env.js";

export function createCodeVerifier() {
  return crypto.randomBytes(32).toString("base64url");
}

export function createCodeChallenge(verifier) {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

export function createState() {
  return crypto.randomBytes(24).toString("hex");
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashToken(token) {
  return crypto
    .createHmac("sha256", env.sessionSecret)
    .update(token)
    .digest("hex");
}

export function sanitizeRedirectPath(value, fallback = "/dashboard") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
