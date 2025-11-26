// controllers/doctorController.js
import Doctor from "../models/Doctor.js";

export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find(
      {},
      "fullName specialization hospital consultationFee status"
    );

    // Optional normalization for frontend
    const normalized = doctors.map((d) => ({
      _id: d._id,
      name: d.fullName,
      specialization: d.specialization,
      hospital: d.hospital,
      fee: d.consultationFee,
      status: d.status || "active",
    }));

    res.json({ status: "success", doctors: normalized });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to fetch doctors",
      error: error.message,
    });
  }
};
