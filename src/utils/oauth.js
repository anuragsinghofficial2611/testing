import crypto from "node:crypto";

export function createCodeVerifier() {
  return crypto.randomBytes(32).toString("base64url");
}

export function createCodeChallenge(verifier) {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

export function createState() {
  return crypto.randomBytes(24).toString("hex");
}
