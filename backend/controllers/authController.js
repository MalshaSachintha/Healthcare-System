// controllers/authController.js
import authService from "../services/authService.js";
import patientService from "../services/patientService.js";

/**
 * Login Controller
 * Uses auth service following Single Responsibility Principle
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Authenticate user
    const authResult = await authService.authenticateUser(email, password);

    // If patient, get patientId
    let patientId = null;
    if (authResult.user.role === "patient") {
      try {
        const patient = await patientService.getPatientByUserId(
          authResult.user.id
        );
        if (patient) patientId = patient._id;
      } catch (err) {
        // Patient not found, but login should still succeed
        console.warn("Patient record not found for user:", authResult.user.id);
      }
    }

    res.json({
      token: authResult.token,
      user: {
        ...authResult.user,
        patientId,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    const statusCode = error.message.includes("not found") ? 400 : 500;
    res.status(statusCode).json({
      message: error.message || "Server error during login",
    });
  }
};

/**
 * Verify Token Controller
 */
export const verifyToken = (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = authService.verifyToken(token);
    res.json({ valid: true, decoded });
  } catch (error) {
    res.status(401).json({
      valid: false,
      message: error.message || "Invalid token",
    });
  }
};

/**
 * Get Current User Profile
 */
export const getCurrentUser = async (req, res) => {
  try {
    const user = await authService.getUserById(req.user.id);
    res.json({
      status: "success",
      user,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message || "Error fetching user profile",
    });
  }
};
