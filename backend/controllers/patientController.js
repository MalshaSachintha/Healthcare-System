// controllers/patientController.js
import patientService from "../services/patientService.js";
import authService from "../services/authService.js";
import healthCardService from "../services/healthCardService.js";

/**
 * Patient Registration Controller
 * Orchestrates services following Single Responsibility Principle
 */
export const registerPatient = async (req, res) => {
  try {
    // 1. Check for duplicate email
    const existingUser = await authService.getUserByEmail(req.body.email);
    if (existingUser) {
      return res.status(400).json({
        status: "error",
        message: "Email already registered",
      });
    }

    // 2. Generate temporary password and hash
    const tempPassword = authService.generateTempPassword(10);
    const passwordHash = await authService.hashPassword(tempPassword);

    // 3. Create User
    const newUser = await authService.createUser({
      fullName: req.body.fullName,
      email: req.body.email,
      passwordHash,
      role: "patient",
    });

    // 4. Create Patient
    const newPatient = await patientService.createPatient(
      req.body,
      newUser._id
    );

    // 5. Create Health Card
    const healthCard = await healthCardService.createHealthCard(
      newPatient._id,
      newUser._id,
      {
        fullName: req.body.fullName,
        dateOfBirth: req.body.dateOfBirth,
        bloodType: req.body.bloodType,
      }
    );

    // 6. Update user record with patientId
    newUser.patientId = newPatient._id;
    await newUser.save();

    // 7. Respond with success
    res.status(201).json({
      status: "success",
      message: "Patient registered successfully",
      patient: {
        id: newPatient._id,
        userId: newUser._id,
        fullName: newPatient.fullName,
        cardNumber: healthCard.cardNumber,
        qrCodeUrl: healthCard.qrCodeUrl,
        email: newPatient.email,
      },
      loginCredentials: {
        username: newPatient.email,
        password: tempPassword,
      },
    });
  } catch (err) {
    console.error("❌ Patient Registration Error:", err);
    res.status(500).json({
      status: "error",
      message: err.message || "Server error during patient registration",
    });
  }
};

/**
 * Get Patient by ID
 */
export const getPatientById = async (req, res) => {
  try {
    const patient = await patientService.getPatientById(req.params.id);
    res.json({ status: "success", patient });
  } catch (error) {
    const statusCode = error.message === "Patient not found" ? 404 : 500;
    res.status(statusCode).json({
      status: "error",
      message: error.message || "Error fetching patient",
    });
  }
};

/**
 * Get Patient by User ID
 */
export const getPatientByUserId = async (req, res) => {
  try {
    const patient = await patientService.getPatientByUserId(req.params.userId);
    res.json({ status: "success", patient });
  } catch (error) {
    const statusCode = error.message === "Patient not found" ? 404 : 500;
    res.status(statusCode).json({
      status: "error",
      message: error.message || "Error fetching patient data",
    });
  }
};

/**
 * Get Health Card by Patient ID
 */
export const getHealthCard = async (req, res) => {
  try {
    const patient = await patientService.getPatientByUserId(req.params.id);
    const healthCard = await healthCardService.getHealthCardByPatientId(
      patient._id
    );

    res.json({
      status: "success",
      card: {
        cardNumber: healthCard.cardNumber,
        patientName: healthCard.patientName,
        dateOfBirth: healthCard.dateOfBirth,
        bloodType: healthCard.bloodType,
        qrCodeUrl: healthCard.qrCodeUrl,
        issueDate: healthCard.issueDate,
        expiryDate: healthCard.expiryDate,
      },
    });
  } catch (error) {
    const statusCode = error.message.includes("not found") ? 404 : 500;
    res.status(statusCode).json({
      status: "error",
      message: error.message || "Unable to get health card",
    });
  }
};

/**
 * Download Health Card
 */
export const downloadHealthCard = async (req, res) => {
  try {
    const patient = await patientService.getPatientById(req.params.id);
    const healthCard = await healthCardService.getHealthCardByPatientId(
      patient._id
    );

    const htmlContent = healthCardService.generateHealthCardHTML(healthCard);

    res.setHeader("Content-Type", "text/html");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="HealthCard_${healthCard.cardNumber}.html"`
    );
    res.send(htmlContent);
  } catch (error) {
    console.error("❌ Download Health Card Error:", error);
    res.status(500).json({
      status: "error",
      message: error.message || "Unable to download health card",
    });
  }
};

/**
 * Update Patient Information
 */
export const updatePatient = async (req, res) => {
  try {
    // Only allow updating specific fields (not core identity info)
    const allowedUpdates = {
      primaryPhone: req.body.primaryPhone,
      secondaryPhone: req.body.secondaryPhone,
      address: req.body.address,
      city: req.body.city,
      province: req.body.province,
      postalCode: req.body.postalCode,
      emergencyName: req.body.emergencyName,
      emergencyRelationship: req.body.emergencyRelationship,
      emergencyPrimaryPhone: req.body.emergencyPrimaryPhone,
      emergencyAlternatePhone: req.body.emergencyAlternatePhone,
    };

    // Remove undefined fields
    Object.keys(allowedUpdates).forEach(
      (key) => allowedUpdates[key] === undefined && delete allowedUpdates[key]
    );

    const updatedPatient = await patientService.updatePatient(
      req.params.id,
      allowedUpdates
    );

    res.json({
      status: "success",
      message: "Patient information updated successfully",
      patient: updatedPatient,
    });
  } catch (error) {
    console.error("❌ Update Patient Error:", error);
    res.status(500).json({
      status: "error",
      message: error.message || "Error updating patient information",
    });
  }
};
