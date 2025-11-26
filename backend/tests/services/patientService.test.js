import { describe, it, expect, vi, beforeEach } from "vitest";
import Patient from "../../models/PatientModel.js";
import patientService from "../../services/patientService.js";

// ✅ Mock the Patient model
vi.mock("../../models/PatientModel.js");

describe("PatientService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // -------------------------------------------------
  // CREATE PATIENT
  // -------------------------------------------------
  describe("createPatient", () => {
    it("should create a new patient successfully", async () => {
      const mockData = { fullName: "John Doe", email: "john@example.com" };
      const mockPatient = { ...mockData, _id: "1", userId: "u1" };

      Patient.create.mockResolvedValueOnce(mockPatient);

      const result = await patientService.createPatient(mockData, "u1");

      expect(result).toEqual(mockPatient);
      expect(Patient.create).toHaveBeenCalledWith({
        ...mockData,
        userId: "u1",
      });
    });

    it("should throw error if Patient.create fails", async () => {
      Patient.create.mockRejectedValueOnce(new Error("DB Error"));
      await expect(
        patientService.createPatient({ fullName: "Jane" }, "u2")
      ).rejects.toThrow("Failed to create patient: DB Error");
    });
  });

  // -------------------------------------------------
  // GET BY ID
  // -------------------------------------------------
  describe("getPatientById", () => {
    it("should return patient if found", async () => {
      const mockPatient = { _id: "1", fullName: "Alice" };
      Patient.findById.mockResolvedValueOnce(mockPatient);

      const result = await patientService.getPatientById("1");
      expect(result).toEqual(mockPatient);
      expect(Patient.findById).toHaveBeenCalledWith("1");
    });

    it("should throw error if patient not found", async () => {
      Patient.findById.mockResolvedValueOnce(null);
      await expect(patientService.getPatientById("999")).rejects.toThrow(
        "Patient not found"
      );
    });

    it("should propagate DB error", async () => {
      Patient.findById.mockRejectedValueOnce(new Error("Mongo crashed"));
      await expect(patientService.getPatientById("bad")).rejects.toThrow(
        "Mongo crashed"
      );
    });
  });

  // -------------------------------------------------
  // GET BY USER ID
  // -------------------------------------------------
  describe("getPatientByUserId", () => {
    it("should return patient by userId", async () => {
      const mockPatient = { _id: "p1", userId: "u1" };
      Patient.findOne.mockResolvedValueOnce(mockPatient);

      const result = await patientService.getPatientByUserId("u1");
      expect(result).toEqual(mockPatient);
      expect(Patient.findOne).toHaveBeenCalledWith({ userId: "u1" });
    });

    it("should throw error if not found", async () => {
      Patient.findOne.mockResolvedValueOnce(null);
      await expect(
        patientService.getPatientByUserId("invalid")
      ).rejects.toThrow("Patient not found");
    });

    it("should propagate DB errors", async () => {
      Patient.findOne.mockRejectedValueOnce(new Error("Query failed"));
      await expect(patientService.getPatientByUserId("x")).rejects.toThrow(
        "Query failed"
      );
    });
  });

  // -------------------------------------------------
  // GET BY EMAIL
  // -------------------------------------------------
  describe("getPatientByEmail", () => {
    it("should return patient if found", async () => {
      const mockPatient = { email: "test@example.com" };
      Patient.findOne.mockResolvedValueOnce(mockPatient);

      const result = await patientService.getPatientByEmail("test@example.com");
      expect(result).toEqual(mockPatient);
      expect(Patient.findOne).toHaveBeenCalledWith({
        email: "test@example.com",
      });
    });

    it("should return null if patient not found", async () => {
      Patient.findOne.mockResolvedValueOnce(null);
      const result = await patientService.getPatientByEmail(
        "noone@example.com"
      );
      expect(result).toBeNull();
    });

    it("should throw error if DB fails", async () => {
      Patient.findOne.mockRejectedValueOnce(new Error("DB failed"));
      await expect(
        patientService.getPatientByEmail("err@example.com")
      ).rejects.toThrow("Failed to fetch patient: DB failed");
    });
  });

  // -------------------------------------------------
  // UPDATE PATIENT
  // -------------------------------------------------
  describe("updatePatient", () => {
    it("should return updated patient", async () => {
      const mockUpdated = { _id: "p1", fullName: "Updated" };
      Patient.findByIdAndUpdate.mockResolvedValueOnce(mockUpdated);

      const result = await patientService.updatePatient("p1", {
        fullName: "Updated",
      });
      expect(result).toEqual(mockUpdated);
      expect(Patient.findByIdAndUpdate).toHaveBeenCalledWith(
        "p1",
        { fullName: "Updated" },
        expect.objectContaining({ new: true, runValidators: true })
      );
    });

    it("should throw error if patient not found", async () => {
      Patient.findByIdAndUpdate.mockResolvedValueOnce(null);
      await expect(
        patientService.updatePatient("bad", { city: "Test" })
      ).rejects.toThrow("Patient not found");
    });

    it("should handle DB error", async () => {
      Patient.findByIdAndUpdate.mockRejectedValueOnce(
        new Error("Write failed")
      );
      await expect(
        patientService.updatePatient("x", { city: "Test" })
      ).rejects.toThrow("Failed to update patient: Write failed");
    });
  });

  // -------------------------------------------------
  // DELETE PATIENT
  // -------------------------------------------------
  describe("deletePatient", () => {
    it("should delete and return patient", async () => {
      const mockPatient = { _id: "p1" };
      Patient.findByIdAndDelete.mockResolvedValueOnce(mockPatient);

      const result = await patientService.deletePatient("p1");
      expect(result).toEqual(mockPatient);
    });

    it("should throw error if not found", async () => {
      Patient.findByIdAndDelete.mockResolvedValueOnce(null);
      await expect(patientService.deletePatient("missing")).rejects.toThrow(
        "Patient not found"
      );
    });

    it("should handle DB error", async () => {
      Patient.findByIdAndDelete.mockRejectedValueOnce(new Error("DB failed"));
      await expect(patientService.deletePatient("bad")).rejects.toThrow(
        "Failed to delete patient: DB failed"
      );
    });
  });

  // -------------------------------------------------
  // GET ALL PATIENTS
  // -------------------------------------------------
  describe("getAllPatients", () => {
    it("should return paginated patient list", async () => {
      const mockPatients = [{ _id: "1" }, { _id: "2" }];
      Patient.find.mockReturnValueOnce({
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        sort: vi.fn().mockResolvedValueOnce(mockPatients),
      });
      Patient.countDocuments.mockResolvedValueOnce(2);

      const result = await patientService.getAllPatients(
        {},
        { page: 1, limit: 10 }
      );
      expect(result).toEqual({
        patients: mockPatients,
        total: 2,
        page: 1,
        pages: 1,
      });
    });

    it("should handle DB error gracefully", async () => {
      Patient.find.mockImplementationOnce(() => {
        throw new Error("Query failed");
      });
      await expect(patientService.getAllPatients()).rejects.toThrow(
        "Failed to fetch patients: Query failed"
      );
    });
  });
});
