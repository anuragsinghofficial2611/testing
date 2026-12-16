import { Router } from "express";
import {
  disconnectLinkedIn,
  generateLinkedInPost,
  getLinkedInStatus,
  handleLinkedInCallback,
  listLinkedInPosts,
  publishLinkedInPost,
  startLinkedInAuth,
} from "../controllers/linkedin.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// OAuth callback is validated using the one-time state stored before redirect.
router.get("/", requireAuth, startLinkedInAuth);
router.get("/callback", handleLinkedInCallback);

// LinkedIn publishing endpoints.
router.get("/status", requireAuth, getLinkedInStatus);
router.post("/disconnect", requireAuth, disconnectLinkedIn);
router.post("/ai/generate", requireAuth, generateLinkedInPost);
router.post("/post", requireAuth, publishLinkedInPost);
router.get("/posts", requireAuth, listLinkedInPosts);

export default router;
