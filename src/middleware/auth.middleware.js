import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  getUserBySessionToken,
} from "../services/x/auth.service.js";

export function attachUser(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token) {
    req.user = null;
    return next();
  }

  const user = getUserBySessionToken(token);
  if (!user) {
    res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
    req.user = null;
    return next();
  }

  req.user = user;
  req.sessionToken = token;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required. Please sign in." });
  }
  next();
}
