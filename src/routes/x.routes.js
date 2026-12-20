import { Router } from "express";
import {
  disconnectX,
  generateAiDrafts,
  getConnectionStatus,
  handleXCallback,
  listPosts,
  publishPost,
  startXAuth,
} from "../controllers/x.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";


const router = Router();

// X Account OAuth & connection management (System B)
router.get("/", requireAuth, startXAuth);
router.get("/callback", handleXCallback);
router.get("/status", requireAuth, getConnectionStatus);
router.post("/disconnect", requireAuth, disconnectX);

// AI drafting & X publishing
router.post("/ai/generate", requireAuth, generateAiDrafts);
router.post("/post", requireAuth, publishPost);
router.get("/posts", requireAuth, listPosts);


export default router;
