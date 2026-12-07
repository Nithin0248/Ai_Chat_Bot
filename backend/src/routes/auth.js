import { Router } from "express";
import { signup, login, me, updateSettings } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.post("/signup", signup);
router.post("/login", login);
router.get("/me", requireAuth, me);
router.put("/settings", requireAuth, updateSettings);

export default router;
