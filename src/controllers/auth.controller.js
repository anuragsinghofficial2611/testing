import { env } from "../config/env.js";
import { getConfiguredAiProvider } from "../services/ai.service.js";
import {
  SESSION_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  deleteUserAccount,
  findOrCreateOAuthUser,
  getSessionCookieOptions,
  loginWithEmail,
  registerWithEmail,
  revokeSession,
  updateUserPassword,
  updateUserProfile,
} from "../services/auth.service.js";
import {
  fetchGithubProfile,
  fetchGoogleProfile,
  getGithubAuthUrl,
  getGoogleAuthUrl,
  isGithubConfigured,
  isGoogleConfigured,
} from "../services/oauth.service.js";
import { createState, sanitizeRedirectPath } from "../utils/oauth.js";
import { getSanitizedXAccount } from "./x.controller.js";

const OAUTH_PROVIDERS = {
  google: {
    label: "Google",
    getAuthUrl: getGoogleAuthUrl,
    fetchProfile: fetchGoogleProfile,
  },
  github: {
    label: "GitHub",
    getAuthUrl: getGithubAuthUrl,
    fetchProfile: fetchGithubProfile,
  },
};

function redirectLoginError(res, message) {
  const url = new URL(`${env.frontendUrl}/login`);
  url.searchParams.set("error", message);
  return res.redirect(url.toString());
}

function setSessionCookie(res, session) {
  res.cookie(
    SESSION_COOKIE_NAME,
    session.token,
    getSessionCookieOptions(session.expiresAt)
  );
}

export function getProviders(_req, res) {
  res.json({
    google: isGoogleConfigured(),
    github: isGithubConfigured(),
    ai: Boolean(getConfiguredAiProvider()),
    x: Boolean(env.xClientId),
    linkedin: Boolean(env.linkedinClientId && env.linkedinClientSecret),
  });
}

export function getSession(req, res) {
  if (!req.user) {
    return res.json({
      authenticated: false,
      user: null,
      xAccount: null,
    });
  }

  return res.json({
    authenticated: true,
    user: req.user,
    xAccount: getSanitizedXAccount(req.user.id),
  });
}

export function getMe(req, res) {
  res.json({
    user: req.user,
    xAccount: getSanitizedXAccount(req.user.id),
  });
}

export async function register(req, res, next) {
  try {
    const { email, password, name } = req.body ?? {};
    const { user, session } = await registerWithEmail({ email, password, name });
    setSessionCookie(res, session);
    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    const { user, session } = await loginWithEmail({ email, password });
    setSessionCookie(res, session);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res) {
  if (req.sessionToken) {
    revokeSession(req.sessionToken);
  }
  res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
  res.json({ success: true });
}

export function updateProfile(req, res, next) {
  try {
    const user = updateUserProfile(req.user.id, { name: req.body?.name });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function updatePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body ?? {};
    const user = await updateUserPassword(req.user.id, {
      currentPassword,
      newPassword,
      currentSessionToken: req.sessionToken,
    });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export function deleteAccount(req, res) {
  if (req.sessionToken) {
    revokeSession(req.sessionToken);
  }
  deleteUserAccount(req.user.id);
  res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
  res.json({ success: true });
}

function createOAuthStartHandler(providerKey) {
  const config = OAUTH_PROVIDERS[providerKey];
  return (req, res) => {
    try {
      const state = createState();
      const redirectTo = sanitizeRedirectPath(req.query.next);
      const authUrl = config.getAuthUrl(state);

      createOAuthState({ state, provider: providerKey, redirectTo });
      res.redirect(authUrl);
    } catch (error) {
      redirectLoginError(res, error.message || `${config.label} sign-in is unavailable.`);
    }
  };
}

function createOAuthCallbackHandler(providerKey) {
  const config = OAUTH_PROVIDERS[providerKey];
  return async (req, res) => {
    try {
      const { code, state, error } = req.query;
      if (error) {
        return redirectLoginError(
          res,
          `${config.label} sign-in cancelled or failed (${error}).`
        );
      }

      const pending = consumeOAuthState({
        state: typeof state === "string" ? state : "",
        provider: providerKey,
      });

      if (!code || !pending) {
        return redirectLoginError(
          res,
          `Invalid or expired ${config.label} sign-in state. Try again.`
        );
      }

      const profile = await config.fetchProfile(String(code));
      const { session } = findOrCreateOAuthUser(profile);
      setSessionCookie(res, session);

      const nextPath = sanitizeRedirectPath(pending.redirect_to);
      res.redirect(`${env.frontendUrl}${nextPath}`);
    } catch (error) {
      redirectLoginError(res, error.message || `${config.label} sign-in failed.`);
    }
  };
}

export const startGoogleAuth = createOAuthStartHandler("google");
export const handleGoogleCallback = createOAuthCallbackHandler("google");
export const startGithubAuth = createOAuthStartHandler("github");
export const handleGithubCallback = createOAuthCallbackHandler("github");
