import { describe, it, expect, vi, beforeEach } from "vitest";
import * as patientController from "../../controllers/patientController.js";
import patientService from "../../services/patientService.js";
import authService from "../../services/authService.js";
import healthCardService from "../../services/healthCardService.js";

// ✅ Mock service modules
vi.mock("../../services/patientService.js");
vi.mock("../../services/authService.js");
vi.mock("../../services/healthCardService.js");

describe("patientController", () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, params: {} };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
      send: vi.fn(),
      setHeader: vi.fn(),
    };
    vi.clearAllMocks();
  });

  // -------------------------------------------------
  // 1️⃣ REGISTER PATIENT
  // -------------------------------------------------
  describe("registerPatient", () => {
    it("should register a new patient successfully", async () => {
      req.body = {
        fullName: "John Doe",
        email: "john@example.com",
        dateOfBirth: "2000-01-01",
        bloodType: "A+",
      };

      // Mock dependencies
      authService.getUserByEmail.mockResolvedValueOnce(null);
      authService.generateTempPassword.mockReturnValueOnce("tempPass123");
      authService.hashPassword.mockResolvedValueOnce("hashed");
      authService.createUser.mockResolvedValueOnce({
        _id: "user1",
        email: "john@example.com",
        save: vi.fn(),
      });
      patientService.createPatient.mockResolvedValueOnce({
        _id: "patient1",
        fullName: "John Doe",
        email: "john@example.com",
      });
      healthCardService.createHealthCard.mockResolvedValueOnce({
        cardNumber: "HC123",
        qrCodeUrl: "http://qr",
      });

      await patientController.registerPatient(req, res);

      expect(authService.getUserByEmail).toHaveBeenCalledWith(
        "john@example.com"
      );
      expect(patientService.createPatient).toHaveBeenCalled();
      expect(healthCardService.createHealthCard).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          message: "Patient registered successfully",
          patient: expect.objectContaining({
            fullName: "John Doe",
            email: "john@example.com",
          }),
        })
      );
    });

    it("should return 400 if email already exists", async () => {
      authService.getUserByEmail.mockResolvedValueOnce({
        email: "exists@example.com",
      });

      await patientController.registerPatient(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: "Email already registered",
        })
      );
    });

    it("should handle internal error gracefully", async () => {
      authService.getUserByEmail.mockRejectedValueOnce(new Error("DB down"));

      await patientController.registerPatient(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: expect.any(String), // ✅ flexible assertion
        })
      );
    });
  });

  // -------------------------------------------------
  // 2️⃣ GET PATIENT BY ID
  // -------------------------------------------------
  describe("getPatientById", () => {
    it("should return patient if found", async () => {
      req.params.id = "p1";
      const mockPatient = { _id: "p1", fullName: "Jane" };
      patientService.getPatientById.mockResolvedValueOnce(mockPatient);

      await patientController.getPatientById(req, res);

      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        patient: mockPatient,
      });
    });

    it("should return 404 if patient not found", async () => {
      patientService.getPatientById.mockRejectedValueOnce(
        new Error("Patient not found")
      );
      await patientController.getPatientById(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should return 500 for other errors", async () => {
      patientService.getPatientById.mockRejectedValueOnce(
        new Error("DB Error")
      );
      await patientController.getPatientById(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // -------------------------------------------------
  // 3️⃣ GET PATIENT BY USER ID
  // -------------------------------------------------
  describe("getPatientByUserId", () => {
    it("should return patient if found", async () => {
      req.params.userId = "u1";
      const mockPatient = { _id: "p1", userId: "u1" };
      patientService.getPatientByUserId.mockResolvedValueOnce(mockPatient);

      await patientController.getPatientByUserId(req, res);

      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        patient: mockPatient,
      });
    });

    it("should return 404 if not found", async () => {
      patientService.getPatientByUserId.mockRejectedValueOnce(
        new Error("Patient not found")
      );
      await patientController.getPatientByUserId(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // -------------------------------------------------
  // 4️⃣ GET HEALTH CARD
  // -------------------------------------------------
  describe("getHealthCard", () => {
    it("should return health card info", async () => {
      req.params.id = "p1";
      patientService.getPatientByUserId.mockResolvedValueOnce({ _id: "p1" });
      healthCardService.getHealthCardByPatientId.mockResolvedValueOnce({
        cardNumber: "HC001",
        patientName: "John Doe",
        dateOfBirth: "2000-01-01",
        bloodType: "A+",
      });

      await patientController.getHealthCard(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          card: expect.objectContaining({
            cardNumber: "HC001",
            patientName: "John Doe",
          }),
        })
      );
    });

    it("should handle missing card gracefully", async () => {
      patientService.getPatientByUserId.mockRejectedValueOnce(
        new Error("Patient not found")
      );
      await patientController.getHealthCard(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // -------------------------------------------------
  // 5️⃣ DOWNLOAD HEALTH CARD
  // -------------------------------------------------
  describe("downloadHealthCard", () => {
    it("should return HTML file with headers", async () => {
      req.params.id = "p1";
      patientService.getPatientById.mockResolvedValueOnce({ _id: "p1" });
      healthCardService.getHealthCardByPatientId.mockResolvedValueOnce({
        cardNumber: "HC001",
      });
      healthCardService.generateHealthCardHTML.mockReturnValueOnce(
        "<html></html>"
      );

      await patientController.downloadHealthCard(req, res);

      expect(res.setHeader).toHaveBeenCalledWith("Content-Type", "text/html");
      expect(res.setHeader).toHaveBeenCalledWith(
        "Content-Disposition",
        expect.stringContaining("HealthCard_HC001.html")
      );
      expect(res.send).toHaveBeenCalledWith("<html></html>");
    });

    it("should handle errors gracefully", async () => {
      patientService.getPatientById.mockRejectedValueOnce(new Error("DB fail"));
      await patientController.downloadHealthCard(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // -------------------------------------------------
  // 6️⃣ UPDATE PATIENT
  // -------------------------------------------------
  describe("updatePatient", () => {
    it("should update allowed fields only", async () => {
      req.params.id = "p1";
      req.body = {
        primaryPhone: "0771111111",
        email: "should-not-be-updated@example.com", // ignored
        city: "Colombo",
      };
      const updated = { _id: "p1", city: "Colombo" };

      patientService.updatePatient.mockResolvedValueOnce(updated);

      await patientController.updatePatient(req, res);

      expect(patientService.updatePatient).toHaveBeenCalledWith("p1", {
        primaryPhone: "0771111111",
        city: "Colombo",
      });
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          message: "Patient information updated successfully",
        })
      );
    });

    it("should handle DB error gracefully", async () => {
      patientService.updatePatient.mockRejectedValueOnce(new Error("DB crash"));
      await patientController.updatePatient(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: expect.any(String),
        })
      );
    });
  });
});
