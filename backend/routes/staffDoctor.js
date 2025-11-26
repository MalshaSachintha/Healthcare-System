const express = require("express");
const router = express.Router();
const Patient = require("../models/Patient");
const HealthCard = require("../models/HealthCard");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");
const Doctor = require("../models/Doctor");
const Staff = require("../models/Staff");
const { protect, authorize } = require("../middleware/auth");

// Apply auth middleware - accessible by both staff and doctors
router.use(protect);
router.use(authorize("staff", "doctor"));

// @route   GET /api/staff-doctor/scan-qr/:cardNumber
// @desc    Scan QR code to get patient info
// @access  Private (Staff/Doctor)
router.get("/scan-qr/:cardNumber", async (req, res) => {
  try {
    const healthCard = await HealthCard.findOne({
      cardNumber: req.params.cardNumber,
    });

    if (!healthCard) {
      return res.status(404).json({
        success: false,
        message: "Health card not found",
      });
    }

    const patient = await Patient.findById(healthCard.patientId).populate(
      "healthCard"
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    console.error("QR scan error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/staff-doctor/patients/search
// @desc    Search patients by name or card number
// @access  Private (Staff/Doctor)
router.get("/patients/search", async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Please provide a search query",
      });
    }

    // Search by name
    const patientsByName = await Patient.find({
      fullName: { $regex: query, $options: "i" },
    })
      .populate("healthCard")
      .limit(10);

    // Search by health card number
    const healthCards = await HealthCard.find({
      cardNumber: { $regex: query, $options: "i" },
    });

    const cardPatientIds = healthCards.map((card) => card.patientId);
    const patientsByCard = await Patient.find({
      _id: { $in: cardPatientIds },
    }).populate("healthCard");

    // Combine and remove duplicates
    const allPatients = [...patientsByName, ...patientsByCard];
    const uniquePatients = Array.from(
      new Map(allPatients.map((p) => [p._id.toString(), p])).values()
    );

    res.status(200).json({
      success: true,
      count: uniquePatients.length,
      data: uniquePatients,
    });
  } catch (error) {
    console.error("Search patients error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/staff-doctor/patient/:patientId
// @desc    Get patient details
// @access  Private (Staff/Doctor)
router.get("/patient/:patientId", async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId).populate(
      "healthCard"
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    console.error("Get patient error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/staff-doctor/patient/:patientId/medical-records
// @desc    Get patient's medical records
// @access  Private (Staff/Doctor)
router.get("/patient/:patientId/medical-records", async (req, res) => {
  try {
    const records = await MedicalRecord.find({
      patientId: req.params.patientId,
    })
      .populate("doctorId", "fullName specialization")
      .populate("staffId", "fullName position")
      .sort({ visitDate: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    console.error("Get medical records error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   POST /api/staff-doctor/medical-record
// @desc    Create a new medical record (Doctor only)
// @access  Private (Doctor)
router.post("/medical-record", authorize("doctor"), async (req, res) => {
  try {
    const {
      patientId,
      appointmentId,
      visitType,
      chiefComplaint,
      diagnosis,
      symptoms,
      vitalSigns,
      prescriptions,
      labTests,
      procedures,
      notes,
      followUpRequired,
      followUpDate,
    } = req.body;

    if (!patientId || !visitType || !chiefComplaint) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const doctor = await Doctor.findOne({ userId: req.user._id });

    const medicalRecord = await MedicalRecord.create({
      patientId,
      appointmentId,
      doctorId: doctor._id,
      visitType,
      chiefComplaint,
      diagnosis,
      symptoms,
      vitalSigns,
      prescriptions,
      labTests,
      procedures,
      notes,
      followUpRequired,
      followUpDate,
    });

    // Update appointment status if linked
    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, {
        status: "completed",
      });
    }

    res.status(201).json({
      success: true,
      message: "Medical record created successfully",
      data: medicalRecord,
    });
  } catch (error) {
    console.error("Create medical record error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// @route   PUT /api/staff-doctor/medical-record/:recordId
// @desc    Update a medical record (Doctor only)
// @access  Private (Doctor)
router.put(
  "/medical-record/:recordId",
  authorize("doctor"),
  async (req, res) => {
    try {
      const record = await MedicalRecord.findById(req.params.recordId);

      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Medical record not found",
        });
      }

      const doctor = await Doctor.findOne({ userId: req.user._id });

      // Only the doctor who created the record can update it
      if (record.doctorId.toString() !== doctor._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to update this record",
        });
      }

      const allowedUpdates = [
        "diagnosis",
        "symptoms",
        "vitalSigns",
        "prescriptions",
        "labTests",
        "procedures",
        "notes",
        "followUpRequired",
        "followUpDate",
      ];

      allowedUpdates.forEach((field) => {
        if (req.body[field] !== undefined) {
          record[field] = req.body[field];
        }
      });

      await record.save();

      res.status(200).json({
        success: true,
        message: "Medical record updated successfully",
        data: record,
      });
    } catch (error) {
      console.error("Update medical record error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// DOCTOR SPECIFIC ROUTES

// @route   GET /api/staff-doctor/doctor/appointments
// @desc    Get doctor's appointments
// @access  Private (Doctor)
router.get("/doctor/appointments", authorize("doctor"), async (req, res) => {
  try {
    const { date, status } = req.query;
    const doctor = await Doctor.findOne({ userId: req.user._id });

    const filter = { doctorId: doctor._id };

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
    }

    if (status) {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate("patientId", "fullName dateOfBirth primaryPhone email")
      .sort({ appointmentDate: 1, appointmentTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get doctor appointments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/staff-doctor/doctor/profile
// @desc    Get doctor profile
// @access  Private (Doctor)
router.get("/doctor/profile", authorize("doctor"), async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    console.error("Get doctor profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   PUT /api/staff-doctor/doctor/profile
// @desc    Update doctor profile
// @access  Private (Doctor)
router.put("/doctor/profile", authorize("doctor"), async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    const allowedUpdates = ["phone", "availableSlots"];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    });

    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: doctor,
    });
  } catch (error) {
    console.error("Update doctor profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/staff-doctor/doctor/dashboard-stats
// @desc    Get doctor dashboard statistics
// @access  Private (Doctor)
router.get("/doctor/dashboard-stats", authorize("doctor"), async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = await Appointment.countDocuments({
      doctorId: doctor._id,
      appointmentDate: { $gte: today, $lt: tomorrow },
      status: "scheduled",
    });

    const totalPatients = await Appointment.distinct("patientId", {
      doctorId: doctor._id,
    });

    const completedAppointments = await Appointment.countDocuments({
      doctorId: doctor._id,
      status: "completed",
    });

    const pendingAppointments = await Appointment.countDocuments({
      doctorId: doctor._id,
      status: "scheduled",
    });

    res.status(200).json({
      success: true,
      data: {
        todayAppointments,
        totalPatients: totalPatients.length,
        completedAppointments,
        pendingAppointments,
      },
    });
  } catch (error) {
    console.error("Get doctor stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// STAFF SPECIFIC ROUTES

// @route   GET /api/staff-doctor/staff/profile
// @desc    Get staff profile
// @access  Private (Staff)
router.get("/staff/profile", authorize("staff"), async (req, res) => {
  try {
    const staff = await Staff.findOne({ userId: req.user._id });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff profile not found",
      });
    }

    res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    console.error("Get staff profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/staff-doctor/staff/appointments/today
// @desc    Get today's appointments (for reception desk)
// @access  Private (Staff)
router.get(
  "/staff/appointments/today",
  authorize("staff"),
  async (req, res) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const appointments = await Appointment.find({
        appointmentDate: { $gte: today, $lt: tomorrow },
      })
        .populate("patientId", "fullName primaryPhone email")
        .populate("doctorId", "fullName specialization")
        .sort({ appointmentTime: 1 });

      res.status(200).json({
        success: true,
        count: appointments.length,
        data: appointments,
      });
    } catch (error) {
      console.error("Get today appointments error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

module.exports = router;
// routes/staffDoctorExtended.js - Add these routes to existing staffDoctor.js

// @route   PUT /api/staff-doctor/patient/:patientId
// @desc    Update patient information (Staff only)
// @access  Private (Staff)
router.put("/patient/:patientId", authorize("staff"), async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Allowed fields for staff to update
    const allowedUpdates = [
      "primaryPhone",
      "secondaryPhone",
      "email",
      "address",
      "emergencyContact",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        patient[field] = req.body[field];
      }
    });

    await patient.save();

    res.status(200).json({
      success: true,
      message: "Patient information updated successfully",
      data: patient,
    });
  } catch (error) {
    console.error("Update patient error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   POST /api/staff-doctor/patient/:patientId/regenerate-card
// @desc    Regenerate health card for a patient
// @access  Private (Staff)
router.post(
  "/patient/:patientId/regenerate-card",
  authorize("staff"),
  async (req, res) => {
    try {
      const patient = await Patient.findById(req.params.patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      // Deactivate old card
      if (patient.healthCard) {
        await HealthCard.findByIdAndUpdate(patient.healthCard, {
          isActive: false,
        });
      }

      // Generate new card
      const cardNumber = HealthCard.generateCardNumber();
      const qrCodeData = `${cardNumber}-${patient.fullName.replace(
        /\s+/g,
        "-"
      )}`;
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
        qrCodeData
      )}`;

      const newHealthCard = await HealthCard.create({
        cardNumber,
        patientId: patient._id,
        qrCode: qrCodeUrl,
      });

      patient.healthCard = newHealthCard._id;
      await patient.save();

      res.status(200).json({
        success: true,
        message: "Health card regenerated successfully",
        data: {
          cardNumber: newHealthCard.cardNumber,
          qrCode: newHealthCard.qrCode,
        },
      });
    } catch (error) {
      console.error("Regenerate card error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// @route   GET /api/staff-doctor/appointments
// @desc    Get all appointments with filters
// @access  Private (Staff/Doctor)
router.get("/appointments", async (req, res) => {
  try {
    const { date, status, doctorId, patientId } = req.query;

    const filter = {};

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
    }

    if (status) {
      filter.status = status;
    }

    if (doctorId) {
      filter.doctorId = doctorId;
    }

    if (patientId) {
      filter.patientId = patientId;
    }

    const appointments = await Appointment.find(filter)
      .populate("patientId", "fullName primaryPhone email")
      .populate("doctorId", "fullName specialization consultationFee")
      .sort({ appointmentDate: 1, appointmentTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get appointments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/staff-doctor/appointment/:id
// @desc    Get single appointment details
// @access  Private (Staff/Doctor)
router.get("/appointment/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patientId")
      .populate("doctorId");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error("Get appointment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   POST /api/staff-doctor/appointment
// @desc    Create new appointment (Staff)
// @access  Private (Staff)
router.post("/appointment", authorize("staff"), async (req, res) => {
  try {
    const {
      patientId,
      doctorId,
      appointmentDate,
      appointmentTime,
      reason,
      consultationType,
    } = req.body;

    if (
      !patientId ||
      !doctorId ||
      !appointmentDate ||
      !appointmentTime ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Check if slot is available
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      status: { $in: ["scheduled", "checked-in"] },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "This time slot is already booked",
      });
    }

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      reason,
      consultationType: consultationType || "in-person",
      payment: {
        amount: doctor.consultationFee,
        status: "pending",
      },
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("patientId", "fullName primaryPhone")
      .populate("doctorId", "fullName specialization");

    res.status(201).json({
      success: true,
      message: "Appointment created successfully",
      data: populatedAppointment,
    });
  } catch (error) {
    console.error("Create appointment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   PUT /api/staff-doctor/appointment/:id
// @desc    Update appointment
// @access  Private (Staff)
router.put("/appointment/:id", authorize("staff"), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const allowedUpdates = [
      "appointmentDate",
      "appointmentTime",
      "status",
      "consultationType",
      "reason",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        appointment[field] = req.body[field];
      }
    });

    await appointment.save();

    const updatedAppointment = await Appointment.findById(appointment._id)
      .populate("patientId", "fullName primaryPhone")
      .populate("doctorId", "fullName specialization");

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      data: updatedAppointment,
    });
  } catch (error) {
    console.error("Update appointment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   PUT /api/staff-doctor/appointment/:id/check-in
// @desc    Check in patient for appointment
// @access  Private (Staff)
router.put(
  "/appointment/:id/check-in",
  authorize("staff"),
  async (req, res) => {
    try {
      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found",
        });
      }

      if (appointment.status !== "scheduled") {
        return res.status(400).json({
          success: false,
          message: "Only scheduled appointments can be checked in",
        });
      }

      appointment.status = "checked-in";
      await appointment.save();

      res.status(200).json({
        success: true,
        message: "Patient checked in successfully",
        data: appointment,
      });
    } catch (error) {
      console.error("Check-in error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// @route   PUT /api/staff-doctor/appointment/:id/cancel
// @desc    Cancel appointment
// @access  Private (Staff)
router.put("/appointment/:id/cancel", authorize("staff"), async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    appointment.status = "cancelled";
    appointment.cancelledBy = "staff";
    appointment.cancelReason = reason || "Cancelled by staff";
    appointment.cancelledAt = Date.now();

    // Refund if payment was made
    if (appointment.payment.status === "completed") {
      appointment.payment.status = "refunded";
    }

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    console.error("Cancel appointment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   PUT /api/staff-doctor/appointment/:id/complete
// @desc    Mark appointment as completed
// @access  Private (Staff/Doctor)
router.put("/appointment/:id/complete", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    appointment.status = "completed";
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment completed successfully",
      data: appointment,
    });
  } catch (error) {
    console.error("Complete appointment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;
