import express from "express";
import { getAllDoctors } from "../controllers/doctorController.js";

const router = express.Router();

// GET /api/doctors
router.get("/", getAllDoctors);

export default router;
