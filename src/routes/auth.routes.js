import { Router } from "express";
import {
  disconnectX,
  getConnectionStatus,
  handleXCallback,
  publishPost,
  startXAuth
} from "../controllers/auth.controller.js";

const router = Router();

router.get("/x", startXAuth);
router.get("/x/callback", handleXCallback);
router.get("/x/status", getConnectionStatus);
router.post("/x/post", publishPost);
router.post("/x/disconnect", disconnectX);

export default router;
