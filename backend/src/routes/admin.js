import { Router } from "express";
import { stats, listUsers } from "../controllers/adminController.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireAdmin);
router.get("/stats", stats);
router.get("/users", listUsers);

export default router;
