import { describe, it, expect, vi, beforeEach } from "vitest";
import authService from "../../services/authService.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../models/User.js";

// ✅ Mock external modules
vi.mock("bcryptjs");
vi.mock("jsonwebtoken");
vi.mock("../../models/User.js");

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // -------------------------------------------------
  // 1️⃣ generateTempPassword()
  // -------------------------------------------------
  describe("generateTempPassword", () => {
    it("should generate a random password of given length", () => {
      const password = authService.generateTempPassword(8);
      expect(password).toBeTypeOf("string");
      expect(password.length).toBeLessThanOrEqual(8);
    });
  });

  // -------------------------------------------------
  // 2️⃣ hashPassword()
  // -------------------------------------------------
  describe("hashPassword", () => {
    it("should return a hashed password", async () => {
      bcrypt.hash.mockResolvedValueOnce("hashedPassword");
      const result = await authService.hashPassword("mypassword");
      expect(bcrypt.hash).toHaveBeenCalledWith("mypassword", 10);
      expect(result).toBe("hashedPassword");
    });

    it("should throw error if hashing fails", async () => {
      bcrypt.hash.mockRejectedValueOnce(new Error("Hash error"));
      await expect(authService.hashPassword("abc")).rejects.toThrow(
        "Failed to hash password: Hash error"
      );
    });
  });

  // -------------------------------------------------
  // 3️⃣ comparePassword()
  // -------------------------------------------------
  describe("comparePassword", () => {
    it("should return true for matching password", async () => {
      bcrypt.compare.mockResolvedValueOnce(true);
      const result = await authService.comparePassword("pass", "hash");
      expect(result).toBe(true);
    });

    it("should throw error if comparison fails", async () => {
      bcrypt.compare.mockRejectedValueOnce(new Error("Compare fail"));
      await expect(authService.comparePassword("x", "y")).rejects.toThrow(
        "Failed to compare password: Compare fail"
      );
    });
  });

  // -------------------------------------------------
  // 4️⃣ generateToken()
  // -------------------------------------------------
  describe("generateToken", () => {
    it("should generate a valid JWT token", () => {
      jwt.sign.mockReturnValueOnce("fakeToken");
      const token = authService.generateToken("u1", "patient");
      expect(jwt.sign).toHaveBeenCalledWith(
        { id: "u1", role: "patient" },
        expect.any(String),
        expect.objectContaining({ expiresIn: "7d" })
      );
      expect(token).toBe("fakeToken");
    });

    it("should throw error if token generation fails", () => {
      jwt.sign.mockImplementationOnce(() => {
        throw new Error("JWT fail");
      });
      expect(() => authService.generateToken("u1", "admin")).toThrow(
        "Failed to generate token: JWT fail"
      );
    });
  });

  // -------------------------------------------------
  // 5️⃣ verifyToken()
  // -------------------------------------------------
  describe("verifyToken", () => {
    it("should verify token successfully", () => {
      jwt.verify.mockReturnValueOnce({ id: "u1", role: "patient" });
      const result = authService.verifyToken("validToken");
      expect(jwt.verify).toHaveBeenCalled();
      expect(result).toEqual({ id: "u1", role: "patient" });
    });

    it("should throw error for invalid token", () => {
      jwt.verify.mockImplementationOnce(() => {
        throw new Error("Invalid");
      });
      expect(() => authService.verifyToken("badToken")).toThrow(
        "Invalid or expired token"
      );
    });
  });

  // -------------------------------------------------
  // 6️⃣ createUser()
  // -------------------------------------------------
  describe("createUser", () => {
    it("should create a user successfully", async () => {
      const mockUser = { _id: "u1", email: "john@example.com" };
      User.create.mockResolvedValueOnce(mockUser);

      const result = await authService.createUser(mockUser);
      expect(User.create).toHaveBeenCalledWith(mockUser);
      expect(result).toBe(mockUser);
    });

    it("should throw error if user creation fails", async () => {
      User.create.mockRejectedValueOnce(new Error("DB fail"));
      await expect(
        authService.createUser({ email: "fail@example.com" })
      ).rejects.toThrow("Failed to create user: DB fail");
    });
  });

  // -------------------------------------------------
  // 7️⃣ getUserByEmail()
  // -------------------------------------------------
  describe("getUserByEmail", () => {
    it("should return user if found", async () => {
      const user = { _id: "u1", email: "test@example.com" };
      User.findOne.mockResolvedValueOnce(user);
      const result = await authService.getUserByEmail("test@example.com");
      expect(User.findOne).toHaveBeenCalledWith({ email: "test@example.com" });
      expect(result).toBe(user);
    });

    it("should handle DB error gracefully", async () => {
      User.findOne.mockRejectedValueOnce(new Error("DB error"));
      await expect(authService.getUserByEmail("x")).rejects.toThrow(
        "Failed to fetch user: DB error"
      );
    });
  });

  // -------------------------------------------------
  // 8️⃣ getUserById()
  // -------------------------------------------------
  describe("getUserById", () => {
    it("should return user if found", async () => {
      const user = { _id: "u1", email: "abc@example.com" };
      const selectMock = vi.fn().mockResolvedValueOnce(user);
      User.findById.mockReturnValueOnce({ select: selectMock });

      const result = await authService.getUserById("u1");
      expect(User.findById).toHaveBeenCalledWith("u1");
      expect(result).toBe(user);
    });

    it("should throw error if user not found", async () => {
      const selectMock = vi.fn().mockResolvedValueOnce(null);
      User.findById.mockReturnValueOnce({ select: selectMock });

      await expect(authService.getUserById("u404")).rejects.toThrow(
        "User not found"
      );
    });

    it("should handle DB error", async () => {
      const selectMock = vi.fn().mockRejectedValueOnce(new Error("DB fail"));
      User.findById.mockReturnValueOnce({ select: selectMock });

      await expect(authService.getUserById("u1")).rejects.toThrow("DB fail");
    });
  });

  // -------------------------------------------------
  // 9️⃣ authenticateUser()
  // -------------------------------------------------
  describe("authenticateUser", () => {
    const mockUser = {
      _id: "u1",
      email: "john@example.com",
      fullName: "John",
      passwordHash: "hashed",
      role: "patient",
      patientId: "p1",
    };

    it("should authenticate user and return token", async () => {
      vi.spyOn(authService, "getUserByEmail").mockResolvedValueOnce(mockUser);
      vi.spyOn(authService, "comparePassword").mockResolvedValueOnce(true);
      vi.spyOn(authService, "generateToken").mockReturnValueOnce("token123");

      const result = await authService.authenticateUser(
        "john@example.com",
        "1234"
      );

      expect(result).toEqual(
        expect.objectContaining({
          token: "token123",
          user: expect.objectContaining({
            id: "u1",
            email: "john@example.com",
            fullName: "John",
            role: "patient",
          }),
        })
      );
    });

    it("should throw error if user not found", async () => {
      vi.spyOn(authService, "getUserByEmail").mockResolvedValueOnce(null);
      await expect(
        authService.authenticateUser("notfound@example.com", "1234")
      ).rejects.toThrow("User not found");
    });

    it("should throw error if password is invalid", async () => {
      vi.spyOn(authService, "getUserByEmail").mockResolvedValueOnce(mockUser);
      vi.spyOn(authService, "comparePassword").mockResolvedValueOnce(false);
      await expect(
        authService.authenticateUser("john@example.com", "wrongpass")
      ).rejects.toThrow("Invalid password");
    });
  });
});
