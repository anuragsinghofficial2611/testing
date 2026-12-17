import { Router } from "express";
import {
  disconnectLinkedIn,
  generateLinkedInPost,
  getLinkedInMonthlyAnalytics,
  getLinkedInOverviewAnalytics,
  getLinkedInPostAnalytics,
  getLinkedInStatus,
  handleLinkedInCallback,
  listLinkedInPosts,
  listRemoteLinkedInPosts,
  publishLinkedInPost,
  startLinkedInAuth,
} from "../controllers/linkedin.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", requireAuth, startLinkedInAuth);
router.get("/callback", handleLinkedInCallback);
router.get("/status", requireAuth, getLinkedInStatus);
router.post("/disconnect", requireAuth, disconnectLinkedIn);
router.post("/ai/generate", requireAuth, generateLinkedInPost);
router.post("/post", requireAuth, publishLinkedInPost);
router.get("/posts", requireAuth, listLinkedInPosts);
router.get("/posts/remote", requireAuth, listRemoteLinkedInPosts);
router.get("/analytics/post", requireAuth, getLinkedInPostAnalytics);
router.get("/analytics/overview", requireAuth, getLinkedInOverviewAnalytics);
router.get("/analytics/monthly", requireAuth, getLinkedInMonthlyAnalytics);

export default router;
