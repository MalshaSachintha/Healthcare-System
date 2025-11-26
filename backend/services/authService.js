// services/authService.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

/**
 * Service responsible for authentication operations
 * Following Single Responsibility Principle
 */

class AuthService {
  /**
   * Generate a temporary password
   */
  generateTempPassword(maxLength = 10) {
    return Math.random().toString(36).slice(-maxLength);
  }

  /**
   * Hash a password
   */
  async hashPassword(password) {
    try {
      return await bcrypt.hash(password, 10);
    } catch (error) {
      throw new Error("Failed to hash password: " + error.message);
    }
  }

  /**
   * Compare password with hash
   */
  async comparePassword(password, hash) {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      throw new Error("Failed to compare password: " + error.message);
    }
  }

  /**
   * Generate JWT token
   */
  generateToken(userId, role) {
    try {
      return jwt.sign({ id: userId, role }, JWT_SECRET, {
        expiresIn: "7d",
      });
    } catch (error) {
      throw new Error("Failed to generate token: " + error.message);
    }
  }

  /**
   * Verify JWT token
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error("Invalid or expired token");
    }
  }

  /**
   * Create a new user
   */
  async createUser(userData) {
    try {
      const user = await User.create(userData);
      return user;
    } catch (error) {
      throw new Error("Failed to create user: " + error.message);
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email) {
    try {
      const user = await User.findOne({ email });
      return user; // Can be null
    } catch (error) {
      throw new Error("Failed to fetch user: " + error.message);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    try {
      const user = await User.findById(userId).select("-passwordHash");
      if (!user) {
        throw new Error("User not found");
      }
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Authenticate user and return token
   */
  async authenticateUser(email, password) {
    try {
      const user = await this.getUserByEmail(email);
      if (!user) {
        throw new Error("User not found");
      }

      const isMatch = await this.comparePassword(password, user.passwordHash);
      if (!isMatch) {
        throw new Error("Invalid password");
      }

      const token = this.generateToken(user._id, user.role);

      return {
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          patientId: user.patientId,
        },
      };
    } catch (error) {
      throw error;
    }
  }
}

export default new AuthService();
