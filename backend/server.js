import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";

import { verifyRoute } from "./utils/verifyRoutes.js";
import * as rawPatientRoutes from "./routes/patientRoutes.js"; // ❌ Raw import
import * as rawAuthRoutes from "./routes/authRoutes.js"; // ❌ Raw import
import * as rawDoctorRoutes from "./routes/doctorRoutes.js"; // ❌ Raw import
import * as rawAppointmentRoutes from "./routes/appointmentRoutes.js"; // ❌ Raw import

// Load environment variables and connect to DB
dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Verify and import routes
const patientRoutes = verifyRoute(rawPatientRoutes, "patientRoutes");

// ✅ Mount the routes
app.use("/api/patients", patientRoutes);
app.use("/api/auth", verifyRoute(rawAuthRoutes, "authRoutes"));
app.use("/api/doctors", verifyRoute(rawDoctorRoutes, "doctorRoutes"));
app.use(
  "/api/appointments",
  verifyRoute(rawAppointmentRoutes, "appointmentRoutes")
);

app.get("/", (req, res) => {
  res.send("Metro HealthCare API running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
