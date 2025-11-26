// controllers/appointmentController.js
import appointmentService from "../services/appointmentService.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";
import react from "react";

export const bookAppointment = async (req, res) => {
  const {
    doctorId,
    appointmentDate,
    appointmentTime,
    consultationFee,
    reason,
  } = req.body;
  const patientId = req.user?.patientId; // Ensure authMiddleware attaches this

  try {
    // 1️⃣ Check if the doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res
        .status(404)
        .json({ status: "error", message: "Doctor not found." });
    }

    // 2️⃣ Delegate booking logic (availability check happens inside service)
    const appointmentData = {
      doctorId,
      appointmentDate,
      appointmentTime,
      consultationFee,
      patientId,
      reason,
    };
    const newAppointment = await appointmentService.createAppointment(
      appointmentData
    );

    // 3️⃣ Success
    res.status(201).json({
      status: "success",
      message: "Appointment reserved. Proceed to payment.",
      appointment: newAppointment,
    });
  } catch (error) {
    console.error("❌ Booking Appointment Error:", error);
    res.status(400).json({
      status: "error",
      message: error.message || "Failed to book appointment",
    });
  }
};

export const getAvailableSlots = async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query;

  try {
    const slots = await appointmentService.getAvailableSlots(doctorId, date);
    res.json({ status: "success", slots });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

export const updatePaymentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const updated = await appointmentService.updatePaymentStatus(id, status);
    res.json({ status: "success", appointment: updated });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};
export const getAppointmentsByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    const appointments = await Appointment.find({ patientId })
      .populate("doctorId", "name specialization hospital")
      .sort({ appointmentDate: -1 });

    res.status(200).json({ status: "success", appointments });
  } catch (error) {
    console.error("❌ Error fetching appointments:", error);
    res
      .status(500)
      .json({ status: "error", message: "Failed to fetch appointments" });
  }
};
