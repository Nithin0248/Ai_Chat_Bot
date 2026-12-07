import { Router } from "express";
import {
  listConversations,
  getMessages,
  renameConversation,
  deleteConversation,
  rateMessage,
  sendMessage,
} from "../controllers/chatController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);
router.get("/conversations", listConversations);
router.get("/conversations/:id", getMessages);
router.patch("/conversations/:id", renameConversation);
router.delete("/conversations/:id", deleteConversation);
router.post("/messages", sendMessage);
router.patch("/messages/:id/rating", rateMessage);

export default router;
