import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  bookAppointment,
  getAvailableSlots,
  updatePaymentStatus,
  getAppointmentsByPatient,
} from "../controllers/appointmentController.js";

const router = express.Router();

router.post("/book", authenticateToken, bookAppointment);
router.get("/doctor/:doctorId/available-slots", getAvailableSlots);
router.put("/:id/payment-status", updatePaymentStatus);
router.get("/patient/:patientId", authenticateToken, getAppointmentsByPatient);

export default router;
