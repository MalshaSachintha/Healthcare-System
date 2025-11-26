import express from "express";
import {
  registerPatient,
  getPatientById,
  getPatientByUserId,
  getHealthCard,
  downloadHealthCard,
  updatePatient,
} from "../controllers/patientController.js";
import validatePatient from "../middleware/validatePatient.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", validatePatient, registerPatient);

router.get("/by-user/:userId", getPatientByUserId);
// Protected routes - require authentication
router.get("/by-user/:userId", authenticateToken, getPatientByUserId);
router.get("/:id", authenticateToken, getPatientById);
router.put("/:id", authenticateToken, updatePatient);

// Health card routes
router.get("/:id/healthcard", authenticateToken, getHealthCard);
router.get("/:id/healthcard/download", downloadHealthCard);

export default router;
