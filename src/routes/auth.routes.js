import { Router } from "express";
import {
  deleteAccount,
  getMe,
  getProviders,
  getSession,
  handleGithubCallback,
  handleGoogleCallback,
  login,
  logout,
  register,
  startGithubAuth,
  startGoogleAuth,
  updatePassword,
  updateProfile,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/providers", getProviders);
router.get("/session", getSession);
router.get("/me", requireAuth, getMe);

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

router.patch("/profile", requireAuth, updateProfile);
router.patch("/password", requireAuth, updatePassword);
router.delete("/account", requireAuth, deleteAccount);

router.get("/google", startGoogleAuth);
router.get("/google/callback", handleGoogleCallback);

router.get("/github", startGithubAuth);
router.get("/github/callback", handleGithubCallback);

export default router;
