import express from "express";

import {
  loginUser,
  verifyToken,
  getCurrentUser,
} from "../controllers/authController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginUser);
router.get("/verify", verifyToken);
router.get("/me", authenticateToken, getCurrentUser);

export default router;
