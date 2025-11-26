import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Fetch full user details from DB
    const user = await User.findById(decoded.id).select("-passwordHash");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // ✅ Attach to request
    req.user = {
      id: user._id,
      email: user.email,
      role: user.role,
      patientId: user.patientId || null, // 👈 attach patientId if available
    };

    req.userDetails = user; // optional for more data access

    next();
  } catch (err) {
    console.error("❌ JWT Verification Error:", err.message);
    res.status(403).json({ message: "Invalid or expired token." });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. This resource is restricted to ${allowedRoles.join(
          ", "
        )}.`,
      });
    }
    next();
  };
};
