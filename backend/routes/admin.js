// routes/admin.js - Complete Admin Routes with Analytics
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Staff = require("../models/Staff");
const Patient = require("../models/Patient");
const HealthCard = require("../models/HealthCard");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");
const { protect, authorize } = require("../middleware/auth");

// Apply auth middleware to all admin routes
router.use(protect);
router.use(authorize("admin"));

// ============================================
// DOCTOR MANAGEMENT
// ============================================

// @route   POST /api/admin/doctor
// @desc    Create a new doctor account
// @access  Private (Admin only)
router.post("/doctor", async (req, res) => {
  try {
    const {
      email,
      password,
      fullName,
      employeeId,
      specialization,
      qualification,
      licenseNumber,
      phone,
      hospital,
      consultationFee,
      availableSlots,
    } = req.body;

    // Validate required fields
    if (
      !email ||
      !password ||
      !fullName ||
      !employeeId ||
      !specialization ||
      !qualification ||
      !licenseNumber ||
      !phone ||
      !hospital ||
      !consultationFee
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Check if employee ID or license number already exists
    const existingDoctor = await Doctor.findOne({
      $or: [{ employeeId }, { licenseNumber }],
    });

    if (existingDoctor) {
      return res.status(400).json({
        success: false,
        message: "Employee ID or License Number already exists",
      });
    }

    // Create user account
    const user = await User.create({
      email,
      password,
      role: "doctor",
    });

    // Create doctor profile
    const doctor = await Doctor.create({
      userId: user._id,
      fullName,
      employeeId,
      specialization,
      qualification,
      licenseNumber,
      phone,
      hospital,
      consultationFee,
      availableSlots: availableSlots || [],
    });

    // Update user with profile reference
    user.profile = doctor._id;
    await user.save();

    res.status(201).json({
      success: true,
      message: "Doctor account created successfully",
      data: {
        doctor: {
          id: doctor._id,
          fullName: doctor.fullName,
          employeeId: doctor.employeeId,
          email: user.email,
          specialization: doctor.specialization,
        },
        credentials: {
          email: user.email,
          temporaryPassword: password,
        },
      },
    });
  } catch (error) {
    console.error("Create doctor error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating doctor account",
      error: error.message,
    });
  }
});

// @route   GET /api/admin/doctors
// @desc    Get all doctors
// @access  Private (Admin only)
router.get("/doctors", async (req, res) => {
  try {
    const doctors = await Doctor.find().populate("userId", "email isActive");

    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    console.error("Get doctors error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   PUT /api/admin/doctor/:doctorId
// @desc    Update doctor information
// @access  Private (Admin only)
router.put("/doctor/:doctorId", async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Update fields
    const allowedUpdates = [
      "fullName",
      "specialization",
      "qualification",
      "phone",
      "hospital",
      "consultationFee",
      "availableSlots",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    });

    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Doctor information updated successfully",
      data: doctor,
    });
  } catch (error) {
    console.error("Update doctor error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// ============================================
// STAFF MANAGEMENT
// ============================================

// @route   POST /api/admin/staff
// @desc    Create a new staff account
// @access  Private (Admin only)
router.post("/staff", async (req, res) => {
  try {
    const {
      email,
      password,
      fullName,
      employeeId,
      department,
      position,
      phone,
      hospital,
    } = req.body;

    // Validate required fields
    if (
      !email ||
      !password ||
      !fullName ||
      !employeeId ||
      !department ||
      !position ||
      !phone ||
      !hospital
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Check if employee ID already exists
    const existingStaff = await Staff.findOne({ employeeId });
    if (existingStaff) {
      return res.status(400).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    // Create user account
    const user = await User.create({
      email,
      password,
      role: "staff",
    });

    // Create staff profile
    const staff = await Staff.create({
      userId: user._id,
      fullName,
      employeeId,
      department,
      position,
      phone,
      hospital,
    });

    // Update user with profile reference
    user.profile = staff._id;
    await user.save();

    res.status(201).json({
      success: true,
      message: "Staff account created successfully",
      data: {
        staff: {
          id: staff._id,
          fullName: staff.fullName,
          employeeId: staff.employeeId,
          email: user.email,
          department: staff.department,
          position: staff.position,
        },
        credentials: {
          email: user.email,
          temporaryPassword: password,
        },
      },
    });
  } catch (error) {
    console.error("Create staff error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating staff account",
      error: error.message,
    });
  }
});

// @route   GET /api/admin/staff
// @desc    Get all staff members
// @access  Private (Admin only)
router.get("/staff", async (req, res) => {
  try {
    const staff = await Staff.find().populate("userId", "email isActive");

    res.status(200).json({
      success: true,
      count: staff.length,
      data: staff,
    });
  } catch (error) {
    console.error("Get staff error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   PUT /api/admin/staff/:staffId
// @desc    Update staff information
// @access  Private (Admin only)
router.put("/staff/:staffId", async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.staffId);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found",
      });
    }

    // Update fields
    const allowedUpdates = [
      "fullName",
      "department",
      "position",
      "phone",
      "hospital",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        staff[field] = req.body[field];
      }
    });

    await staff.save();

    res.status(200).json({
      success: true,
      message: "Staff information updated successfully",
      data: staff,
    });
  } catch (error) {
    console.error("Update staff error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// ============================================
// PATIENT MANAGEMENT
// ============================================

// @route   GET /api/admin/patients
// @desc    Get all patients
// @access  Private (Admin only)
router.get("/patients", async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate("userId", "email isActive")
      .populate("healthCard");

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    console.error("Get patients error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// ============================================
// USER MANAGEMENT
// ============================================

// @route   PUT /api/admin/user/:userId/toggle-status
// @desc    Activate/Deactivate user account
// @access  Private (Admin only)
router.put("/user/:userId/toggle-status", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Toggle active status
    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account ${
        user.isActive ? "activated" : "deactivated"
      } successfully`,
      data: {
        userId: user._id,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Toggle status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   DELETE /api/admin/user/:userId
// @desc    Delete user account (soft delete by deactivating)
// @access  Private (Admin only)
router.delete("/user/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Soft delete by deactivating
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User account deactivated successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/admin/search
// @desc    Search users by name, email, or employee ID
// @access  Private (Admin only)
router.get("/search", async (req, res) => {
  try {
    const { query, role } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Please provide a search query",
      });
    }

    let results = [];

    if (role === "doctor" || !role) {
      const doctors = await Doctor.find({
        $or: [
          { fullName: { $regex: query, $options: "i" } },
          { employeeId: { $regex: query, $options: "i" } },
        ],
      }).populate("userId", "email");
      results.push(
        ...doctors.map((d) => ({ ...d.toObject(), role: "doctor" }))
      );
    }

    if (role === "staff" || !role) {
      const staff = await Staff.find({
        $or: [
          { fullName: { $regex: query, $options: "i" } },
          { employeeId: { $regex: query, $options: "i" } },
        ],
      }).populate("userId", "email");
      results.push(...staff.map((s) => ({ ...s.toObject(), role: "staff" })));
    }

    if (role === "patient" || !role) {
      const patients = await Patient.find({
        $or: [
          { fullName: { $regex: query, $options: "i" } },
          { email: { $regex: query, $options: "i" } },
        ],
      }).populate("userId", "email");
      results.push(
        ...patients.map((p) => ({ ...p.toObject(), role: "patient" }))
      );
    }

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// ============================================
// DASHBOARD & ANALYTICS
// ============================================

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private (Admin only)
router.get("/dashboard", async (req, res) => {
  try {
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalStaff = await Staff.countDocuments();
    const activeHealthCards = await HealthCard.countDocuments({
      isActive: true,
    });

    // Get recent registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentPatients = await Patient.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    const recentDoctors = await Doctor.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    const recentStaff = await Staff.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    res.status(200).json({
      success: true,
      data: {
        total: {
          patients: totalPatients,
          doctors: totalDoctors,
          staff: totalStaff,
          activeHealthCards,
        },
        recent: {
          patients: recentPatients,
          doctors: recentDoctors,
          staff: recentStaff,
        },
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/admin/analytics/overview
// @desc    Get comprehensive analytics overview
// @access  Private (Admin only)
router.get("/analytics/overview", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Default to last 30 days if no dates provided
    const start = startDate
      ? new Date(startDate)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    // Total counts
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalStaff = await Staff.countDocuments();

    // Appointments in period
    const appointmentsInPeriod = await Appointment.countDocuments({
      appointmentDate: { $gte: start, $lte: end },
    });

    const completedAppointments = await Appointment.countDocuments({
      appointmentDate: { $gte: start, $lte: end },
      status: "completed",
    });

    const cancelledAppointments = await Appointment.countDocuments({
      appointmentDate: { $gte: start, $lte: end },
      status: "cancelled",
    });

    // New patient registrations
    const newPatients = await Patient.countDocuments({
      createdAt: { $gte: start, $lte: end },
    });

    // Revenue (from completed appointments)
    const revenueData = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: start, $lte: end },
          "payment.status": "completed",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$payment.amount" },
        },
      },
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    // Average appointments per day
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const avgAppointmentsPerDay = (appointmentsInPeriod / daysDiff).toFixed(1);

    // Completion rate
    const completionRate = appointmentsInPeriod
      ? ((completedAppointments / appointmentsInPeriod) * 100).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        period: { start, end },
        resources: {
          totalPatients,
          totalDoctors,
          totalStaff,
        },
        appointments: {
          total: appointmentsInPeriod,
          completed: completedAppointments,
          cancelled: cancelledAppointments,
          avgPerDay: parseFloat(avgAppointmentsPerDay),
          completionRate: parseFloat(completionRate),
        },
        patients: {
          newRegistrations: newPatients,
        },
        revenue: {
          total: totalRevenue,
          avgPerAppointment:
            completedAppointments > 0
              ? (totalRevenue / completedAppointments).toFixed(2)
              : 0,
        },
      },
    });
  } catch (error) {
    console.error("Analytics overview error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/admin/analytics/patient-flow
// @desc    Get patient flow analytics over time
// @access  Private (Admin only)
router.get("/analytics/patient-flow", async (req, res) => {
  try {
    const { period = "7" } = req.query;
    const days = parseInt(period);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // Get daily patient registrations
    const registrations = await Patient.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Get daily appointments
    const appointments = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$appointmentDate" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        period: days,
        registrations,
        appointments,
      },
    });
  } catch (error) {
    console.error("Patient flow error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/admin/analytics/revenue
// @desc    Get revenue analytics
// @access  Private (Admin only)
router.get("/analytics/revenue", async (req, res) => {
  try {
    const { period = "30" } = req.query;
    const days = parseInt(period);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // Daily revenue
    const dailyRevenue = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: startDate },
          "payment.status": "completed",
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$appointmentDate" },
          },
          revenue: { $sum: "$payment.amount" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Revenue by payment method
    const revenueByMethod = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: startDate },
          "payment.status": "completed",
        },
      },
      {
        $group: {
          _id: "$payment.method",
          total: { $sum: "$payment.amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Revenue by doctor specialization
    const revenueBySpecialization = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: startDate },
          "payment.status": "completed",
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "doctorId",
          foreignField: "_id",
          as: "doctor",
        },
      },
      {
        $unwind: "$doctor",
      },
      {
        $group: {
          _id: "$doctor.specialization",
          revenue: { $sum: "$payment.amount" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { revenue: -1 },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        period: days,
        dailyRevenue,
        byPaymentMethod: revenueByMethod,
        bySpecialization: revenueBySpecialization,
      },
    });
  } catch (error) {
    console.error("Revenue analytics error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/admin/analytics/staff-performance
// @desc    Get staff and doctor performance metrics
// @access  Private (Admin only)
router.get("/analytics/staff-performance", async (req, res) => {
  try {
    const { period = "30" } = req.query;
    const days = parseInt(period);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // Doctor performance
    const doctorPerformance = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: startDate },
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "doctorId",
          foreignField: "_id",
          as: "doctor",
        },
      },
      {
        $unwind: "$doctor",
      },
      {
        $group: {
          _id: "$doctorId",
          doctorName: { $first: "$doctor.fullName" },
          specialization: { $first: "$doctor.specialization" },
          totalAppointments: { $sum: 1 },
          completedAppointments: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          cancelledAppointments: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
          },
          revenue: {
            $sum: {
              $cond: [
                { $eq: ["$payment.status", "completed"] },
                "$payment.amount",
                0,
              ],
            },
          },
        },
      },
      {
        $addFields: {
          completionRate: {
            $multiply: [
              {
                $divide: ["$completedAppointments", "$totalAppointments"],
              },
              100,
            ],
          },
        },
      },
      {
        $sort: { totalAppointments: -1 },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        period: days,
        doctors: doctorPerformance,
      },
    });
  } catch (error) {
    console.error("Staff performance error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/admin/analytics/patient-demographics
// @desc    Get patient demographic information
// @access  Private (Admin only)
router.get("/analytics/patient-demographics", async (req, res) => {
  try {
    // Age distribution
    const ageDistribution = await Patient.aggregate([
      {
        $bucket: {
          groupBy: "$age",
          boundaries: [0, 18, 30, 45, 60, 100],
          default: "Other",
          output: {
            count: { $sum: 1 },
          },
        },
      },
    ]);

    // Gender distribution
    const genderDistribution = await Patient.aggregate([
      {
        $group: {
          _id: "$biologicalSex",
          count: { $sum: 1 },
        },
      },
    ]);

    // Province distribution
    const provinceDistribution = await Patient.aggregate([
      {
        $group: {
          _id: "$address.province",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // Language preference
    const languageDistribution = await Patient.aggregate([
      {
        $group: {
          _id: "$preferredLanguage",
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        ageDistribution,
        genderDistribution,
        provinceDistribution,
        languageDistribution,
      },
    });
  } catch (error) {
    console.error("Patient demographics error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/admin/reports/export
// @desc    Export reports in various formats
// @access  Private (Admin only)
router.get("/reports/export", async (req, res) => {
  try {
    const { reportType, startDate, endDate, format = "json" } = req.query;

    if (!reportType || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide reportType, startDate, and endDate",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    let data;

    switch (reportType) {
      case "appointments":
        data = await Appointment.find({
          appointmentDate: { $gte: start, $lte: end },
        })
          .populate("patientId", "fullName email phone")
          .populate("doctorId", "fullName specialization");
        break;

      case "revenue":
        data = await Appointment.find({
          appointmentDate: { $gte: start, $lte: end },
          "payment.status": "completed",
        })
          .populate("doctorId", "fullName specialization")
          .select("appointmentDate payment doctorId");
        break;

      case "patients":
        data = await Patient.find({
          createdAt: { $gte: start, $lte: end },
        }).select(
          "fullName email primaryPhone dateOfBirth age address createdAt"
        );
        break;

      default:
        return res.status(400).json({
          success: false,
          message: "Invalid report type",
        });
    }

    res.status(200).json({
      success: true,
      reportType,
      period: { start, end },
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Export report error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;
