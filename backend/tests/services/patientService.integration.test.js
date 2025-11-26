// tests/services/patientService.test.js
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import mongoose from "mongoose";

vi.mock("../../models/PatientModel.js", () => {
  return {
    default: {
      create: vi.fn(),
      findById: vi.fn(),
      findOne: vi.fn(),
      findByIdAndUpdate: vi.fn(),
      findByIdAndDelete: vi.fn(),
      find: vi.fn(),
      countDocuments: vi.fn(),
    },
  };
});

// Import AFTER mocking
import Patient from "../../models/PatientModel.js";
import patientService from "../../services/patientService.js";

describe("PatientService", () => {
  const mockUserId = new mongoose.Types.ObjectId();
  const mockPatientId = new mongoose.Types.ObjectId();

  const validPatientData = {
    fullName: "John Doe",
    dateOfBirth: new Date("1990-01-01"),
    age: 34,
    biologicalSex: "male",
    preferredLanguage: "english",
    address: "123 Main St",
    city: "Colombo",
    province: "western",
    postalCode: "10100",
    primaryPhone: "+94771234567",
    secondaryPhone: "+94112345678",
    email: "john.doe@example.com",
    genderIdentity: "male",
    race: "Asian",
    maritalStatus: "single",
    emergencyName: "Jane Doe",
    emergencyRelationship: "spouse",
    emergencyPrimaryPhone: "+94779876543",
    emergencyAlternatePhone: "+94119876543",
    primaryInsuranceProvider: "Sri Lanka Insurance",
    primaryPolicyId: "POL-12345",
    primaryGroupNo: "GRP-001",
    primaryPolicyHolder: "John Doe",
    primaryEffectiveDate: new Date("2020-01-01"),
    guarantorName: "Jane Doe",
    guarantorRelationship: "spouse",
    allergies: "Penicillin",
    currentMedications: "None",
    pastMedicalHistory: "Hypertension",
    pastSurgicalHistory: "Appendectomy 2015",
    familyMedicalHistory: "Diabetes (father)",
    bloodType: "O+",
    privacyConsent: true,
    dataConsent: true,
  };

  const mockPatient = {
    _id: mockPatientId,
    userId: mockUserId,
    ...validPatientData,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  // ============================================
  // CREATE PATIENT TESTS
  // ============================================
  describe("createPatient", () => {
    it("should successfully create a patient with valid data", async () => {
      Patient.create.mockResolvedValue(mockPatient);

      const result = await patientService.createPatient(
        validPatientData,
        mockUserId
      );

      expect(Patient.create).toHaveBeenCalledTimes(1);
      expect(Patient.create).toHaveBeenCalledWith({
        ...validPatientData,
        userId: mockUserId,
      });
      expect(result).toEqual(mockPatient);
      expect(result._id).toBeDefined();
      expect(result.userId).toEqual(mockUserId);
    });

    it("should create patient with minimal required fields", async () => {
      const minimalData = {
        fullName: "Jane Smith",
        dateOfBirth: new Date("1995-05-15"),
        primaryPhone: "+94771234567",
        email: "jane@example.com",
        privacyConsent: true,
        dataConsent: true,
      };

      const minimalPatient = {
        _id: mockPatientId,
        userId: mockUserId,
        ...minimalData,
      };

      Patient.create.mockResolvedValue(minimalPatient);

      const result = await patientService.createPatient(
        minimalData,
        mockUserId
      );

      expect(Patient.create).toHaveBeenCalledWith({
        ...minimalData,
        userId: mockUserId,
      });
      expect(result).toEqual(minimalPatient);
    });

    it("should throw error when required field is missing", async () => {
      const invalidData = { ...validPatientData };
      delete invalidData.fullName;

      const validationError = new Error(
        "Patient validation failed: fullName: Path `fullName` is required."
      );
      Patient.create.mockRejectedValue(validationError);

      await expect(
        patientService.createPatient(invalidData, mockUserId)
      ).rejects.toThrow("Failed to create patient");
    });

    it("should throw error when email already exists", async () => {
      const duplicateError = new Error("E11000 duplicate key error");
      duplicateError.code = 11000;
      Patient.create.mockRejectedValue(duplicateError);

      await expect(
        patientService.createPatient(validPatientData, mockUserId)
      ).rejects.toThrow("Failed to create patient");
    });

    it("should throw error when userId is null", async () => {
      const nullIdError = new Error("userId is required");
      Patient.create.mockRejectedValue(nullIdError);

      await expect(
        patientService.createPatient(validPatientData, null)
      ).rejects.toThrow("Failed to create patient");
    });

    it("should handle database connection errors", async () => {
      const dbError = new Error("Database connection failed");
      Patient.create.mockRejectedValue(dbError);

      await expect(
        patientService.createPatient(validPatientData, mockUserId)
      ).rejects.toThrow("Failed to create patient: Database connection failed");
    });
  });

  // ============================================
  // GET PATIENT BY ID TESTS
  // ============================================
  describe("getPatientById", () => {
    it("should successfully retrieve patient by valid ID", async () => {
      Patient.findById.mockResolvedValue(mockPatient);

      const result = await patientService.getPatientById(mockPatientId);

      expect(Patient.findById).toHaveBeenCalledTimes(1);
      expect(Patient.findById).toHaveBeenCalledWith(mockPatientId);
      expect(result).toEqual(mockPatient);
      expect(result._id).toEqual(mockPatientId);
    });

    it("should throw error when patient ID does not exist", async () => {
      Patient.findById.mockResolvedValue(null);

      await expect(
        patientService.getPatientById(mockPatientId)
      ).rejects.toThrow("Patient not found");
    });

    it("should throw error with invalid ObjectId format", async () => {
      const invalidId = "invalid-id-format";
      const castError = new Error("Cast to ObjectId failed");
      Patient.findById.mockRejectedValue(castError);

      await expect(patientService.getPatientById(invalidId)).rejects.toThrow(
        "Cast to ObjectId failed"
      );
    });

    it("should handle database query errors", async () => {
      const dbError = new Error("Database query failed");
      Patient.findById.mockRejectedValue(dbError);

      await expect(
        patientService.getPatientById(mockPatientId)
      ).rejects.toThrow("Database query failed");
    });

    it("should throw error when patient ID is null", async () => {
      const nullError = new Error("Patient ID is required");
      Patient.findById.mockRejectedValue(nullError);

      await expect(patientService.getPatientById(null)).rejects.toThrow();
    });
  });

  // ============================================
  // GET PATIENT BY USER ID TESTS
  // ============================================
  describe("getPatientByUserId", () => {
    it("should successfully retrieve patient by user ID", async () => {
      Patient.findOne.mockResolvedValue(mockPatient);

      const result = await patientService.getPatientByUserId(mockUserId);

      expect(Patient.findOne).toHaveBeenCalledTimes(1);
      expect(Patient.findOne).toHaveBeenCalledWith({ userId: mockUserId });
      expect(result).toEqual(mockPatient);
      expect(result.userId).toEqual(mockUserId);
    });

    it("should throw error when no patient found for user ID", async () => {
      Patient.findOne.mockResolvedValue(null);

      await expect(
        patientService.getPatientByUserId(mockUserId)
      ).rejects.toThrow("Patient not found");
    });

    it("should handle invalid user ID format", async () => {
      const invalidUserId = "not-an-objectid";
      const castError = new Error("Cast to ObjectId failed");
      Patient.findOne.mockRejectedValue(castError);

      await expect(
        patientService.getPatientByUserId(invalidUserId)
      ).rejects.toThrow("Cast to ObjectId failed");
    });

    it("should handle database connection errors", async () => {
      const dbError = new Error("Connection timeout");
      Patient.findOne.mockRejectedValue(dbError);

      await expect(
        patientService.getPatientByUserId(mockUserId)
      ).rejects.toThrow("Connection timeout");
    });
  });

  // ============================================
  // GET PATIENT BY EMAIL TESTS
  // ============================================
  describe("getPatientByEmail", () => {
    it("should successfully retrieve patient by email", async () => {
      Patient.findOne.mockResolvedValue(mockPatient);

      const result = await patientService.getPatientByEmail(
        "john.doe@example.com"
      );

      expect(Patient.findOne).toHaveBeenCalledTimes(1);
      expect(Patient.findOne).toHaveBeenCalledWith({
        email: "john.doe@example.com",
      });
      expect(result).toEqual(mockPatient);
      expect(result.email).toBe("john.doe@example.com");
    });

    it("should return null when email does not exist", async () => {
      Patient.findOne.mockResolvedValue(null);

      const result = await patientService.getPatientByEmail(
        "nonexistent@example.com"
      );

      expect(result).toBeNull();
      expect(Patient.findOne).toHaveBeenCalledWith({
        email: "nonexistent@example.com",
      });
    });

    it("should handle email with special characters", async () => {
      const specialEmail = "user+test@example.com";
      Patient.findOne.mockResolvedValue({
        ...mockPatient,
        email: specialEmail,
      });

      const result = await patientService.getPatientByEmail(specialEmail);

      expect(result.email).toBe(specialEmail);
    });

    it("should handle case-sensitive email search", async () => {
      Patient.findOne.mockResolvedValue(null);

      await patientService.getPatientByEmail("JOHN.DOE@EXAMPLE.COM");

      expect(Patient.findOne).toHaveBeenCalledWith({
        email: "JOHN.DOE@EXAMPLE.COM",
      });
    });

    it("should throw error on database failure", async () => {
      const dbError = new Error("Database error");
      Patient.findOne.mockRejectedValue(dbError);

      await expect(
        patientService.getPatientByEmail("test@example.com")
      ).rejects.toThrow("Failed to fetch patient: Database error");
    });
  });

  // ============================================
  // UPDATE PATIENT TESTS
  // ============================================
  describe("updatePatient", () => {
    const updateData = {
      primaryPhone: "+94777777777",
      address: "456 New Address",
      city: "Kandy",
    };

    it("should successfully update patient with valid data", async () => {
      const updatedPatient = { ...mockPatient, ...updateData };
      Patient.findByIdAndUpdate.mockResolvedValue(updatedPatient);

      const result = await patientService.updatePatient(
        mockPatientId,
        updateData
      );

      expect(Patient.findByIdAndUpdate).toHaveBeenCalledTimes(1);
      expect(Patient.findByIdAndUpdate).toHaveBeenCalledWith(
        mockPatientId,
        updateData,
        { new: true, runValidators: true }
      );
      expect(result).toEqual(updatedPatient);
      expect(result.primaryPhone).toBe("+94777777777");
      expect(result.city).toBe("Kandy");
    });

    it("should update single field", async () => {
      const singleUpdate = { primaryPhone: "+94712345678" };
      const updatedPatient = { ...mockPatient, ...singleUpdate };
      Patient.findByIdAndUpdate.mockResolvedValue(updatedPatient);

      const result = await patientService.updatePatient(
        mockPatientId,
        singleUpdate
      );

      expect(result.primaryPhone).toBe("+94712345678");
    });

    it("should update emergency contact information", async () => {
      const emergencyUpdate = {
        emergencyName: "Updated Contact",
        emergencyPrimaryPhone: "+94711111111",
      };
      const updatedPatient = { ...mockPatient, ...emergencyUpdate };
      Patient.findByIdAndUpdate.mockResolvedValue(updatedPatient);

      const result = await patientService.updatePatient(
        mockPatientId,
        emergencyUpdate
      );

      expect(result.emergencyName).toBe("Updated Contact");
      expect(result.emergencyPrimaryPhone).toBe("+94711111111");
    });

    it("should throw error when patient not found", async () => {
      Patient.findByIdAndUpdate.mockResolvedValue(null);

      await expect(
        patientService.updatePatient(mockPatientId, updateData)
      ).rejects.toThrow("Patient not found");
    });

    it("should throw error on validation failure", async () => {
      const invalidUpdate = { primaryPhone: "invalid-phone" };
      const validationError = new Error("Validation failed");
      Patient.findByIdAndUpdate.mockRejectedValue(validationError);

      await expect(
        patientService.updatePatient(mockPatientId, invalidUpdate)
      ).rejects.toThrow("Failed to update patient");
    });

    it("should handle empty update object", async () => {
      const updatedPatient = mockPatient;
      Patient.findByIdAndUpdate.mockResolvedValue(updatedPatient);

      const result = await patientService.updatePatient(mockPatientId, {});

      expect(Patient.findByIdAndUpdate).toHaveBeenCalledWith(
        mockPatientId,
        {},
        { new: true, runValidators: true }
      );
      expect(result).toEqual(mockPatient);
    });

    it("should throw error with invalid patient ID", async () => {
      const invalidId = "invalid-id";
      const castError = new Error("Cast to ObjectId failed");
      Patient.findByIdAndUpdate.mockRejectedValue(castError);

      await expect(
        patientService.updatePatient(invalidId, updateData)
      ).rejects.toThrow("Failed to update patient");
    });

    it("should handle concurrent update conflicts", async () => {
      const conflictError = new Error("Document was modified");
      Patient.findByIdAndUpdate.mockRejectedValue(conflictError);

      await expect(
        patientService.updatePatient(mockPatientId, updateData)
      ).rejects.toThrow("Failed to update patient");
    });
  });

  // ============================================
  // DELETE PATIENT TESTS
  // ============================================
  describe("deletePatient", () => {
    it("should successfully delete patient by ID", async () => {
      Patient.findByIdAndDelete.mockResolvedValue(mockPatient);

      const result = await patientService.deletePatient(mockPatientId);

      expect(Patient.findByIdAndDelete).toHaveBeenCalledTimes(1);
      expect(Patient.findByIdAndDelete).toHaveBeenCalledWith(mockPatientId);
      expect(result).toEqual(mockPatient);
      expect(result._id).toEqual(mockPatientId);
    });

    it("should throw error when patient not found", async () => {
      Patient.findByIdAndDelete.mockResolvedValue(null);

      await expect(patientService.deletePatient(mockPatientId)).rejects.toThrow(
        "Patient not found"
      );
    });

    it("should handle invalid patient ID format", async () => {
      const invalidId = "not-valid-id";
      const castError = new Error("Cast to ObjectId failed");
      Patient.findByIdAndDelete.mockRejectedValue(castError);

      await expect(patientService.deletePatient(invalidId)).rejects.toThrow(
        "Failed to delete patient"
      );
    });

    it("should handle database errors during deletion", async () => {
      const dbError = new Error("Database connection lost");
      Patient.findByIdAndDelete.mockRejectedValue(dbError);

      await expect(patientService.deletePatient(mockPatientId)).rejects.toThrow(
        "Failed to delete patient: Database connection lost"
      );
    });

    it("should throw error when ID is null or undefined", async () => {
      const nullError = new Error("Patient ID required");
      Patient.findByIdAndDelete.mockRejectedValue(nullError);

      await expect(patientService.deletePatient(null)).rejects.toThrow();
    });
  });

  // ============================================
  // GET ALL PATIENTS TESTS
  // ============================================
  describe("getAllPatients", () => {
    const mockPatients = [
      mockPatient,
      {
        ...mockPatient,
        _id: new mongoose.Types.ObjectId(),
        email: "patient2@example.com",
      },
      {
        ...mockPatient,
        _id: new mongoose.Types.ObjectId(),
        email: "patient3@example.com",
      },
    ];

    beforeEach(() => {
      const mockQuery = {
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        sort: vi.fn().mockResolvedValue(mockPatients),
      };
      Patient.find.mockReturnValue(mockQuery);
      Patient.countDocuments.mockResolvedValue(15);
    });

    it("should retrieve all patients with default pagination", async () => {
      const result = await patientService.getAllPatients();

      expect(Patient.find).toHaveBeenCalledWith({});
      expect(result).toHaveProperty("patients");
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("page");
      expect(result).toHaveProperty("pages");
      expect(result.patients).toEqual(mockPatients);
      expect(result.total).toBe(15);
      expect(result.page).toBe(1);
      expect(result.pages).toBe(2);
    });

    it("should apply custom pagination parameters", async () => {
      const pagination = { page: 2, limit: 5 };
      await patientService.getAllPatients({}, pagination);

      const mockQuery = Patient.find.mock.results[0].value;
      expect(mockQuery.skip).toHaveBeenCalledWith(5);
      expect(mockQuery.limit).toHaveBeenCalledWith(5);
    });

    it("should filter patients by city", async () => {
      const filters = { city: "Colombo" };
      await patientService.getAllPatients(filters);

      expect(Patient.find).toHaveBeenCalledWith(filters);
      expect(Patient.countDocuments).toHaveBeenCalledWith(filters);
    });

    it("should filter patients by multiple criteria", async () => {
      const filters = {
        city: "Colombo",
        province: "western",
        maritalStatus: "single",
      };
      await patientService.getAllPatients(filters);

      expect(Patient.find).toHaveBeenCalledWith(filters);
    });

    it("should handle empty result set", async () => {
      const mockQuery = {
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        sort: vi.fn().mockResolvedValue([]),
      };
      Patient.find.mockReturnValue(mockQuery);
      Patient.countDocuments.mockResolvedValue(0);

      const result = await patientService.getAllPatients();

      expect(result.patients).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.pages).toBe(0);
    });

    it("should handle page beyond available results", async () => {
      const pagination = { page: 10, limit: 10 };
      const mockQuery = {
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        sort: vi.fn().mockResolvedValue([]),
      };
      Patient.find.mockReturnValue(mockQuery);
      Patient.countDocuments.mockResolvedValue(15);

      const result = await patientService.getAllPatients({}, pagination);

      expect(result.page).toBe(10);
      expect(result.patients).toEqual([]);
      expect(mockQuery.skip).toHaveBeenCalledWith(90);
    });

    it("should handle database query errors", async () => {
      const dbError = new Error("Query execution failed");
      const mockQuery = {
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        sort: vi.fn().mockRejectedValue(dbError),
      };
      Patient.find.mockReturnValue(mockQuery);

      await expect(patientService.getAllPatients()).rejects.toThrow(
        "Failed to fetch patients: Query execution failed"
      );
    });

    it("should sort patients by creation date descending", async () => {
      const mockQuery = {
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        sort: vi.fn().mockResolvedValue(mockPatients),
      };
      Patient.find.mockReturnValue(mockQuery);

      await patientService.getAllPatients();

      expect(mockQuery.sort).toHaveBeenCalledWith({ createdAt: -1 });
    });

    it("should calculate correct number of pages", async () => {
      Patient.countDocuments.mockResolvedValue(25);
      const pagination = { page: 1, limit: 10 };

      const result = await patientService.getAllPatients({}, pagination);

      expect(result.pages).toBe(3);
    });

    it("should handle large page numbers", async () => {
      const pagination = { page: 999, limit: 10 };
      const mockQuery = {
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        sort: vi.fn().mockResolvedValue([]),
      };
      Patient.find.mockReturnValue(mockQuery);

      await patientService.getAllPatients({}, pagination);

      expect(mockQuery.skip).toHaveBeenCalledWith(9980);
    });
  });

  // ============================================
  // EDGE CASES
  // ============================================
  describe("Edge Cases and Error Handling", () => {
    it("should handle special characters in patient names", async () => {
      const specialNameData = {
        ...validPatientData,
        fullName: "O'Brien-Smith Jr.",
      };
      const patientWithSpecialName = {
        ...mockPatient,
        fullName: "O'Brien-Smith Jr.",
      };
      Patient.create.mockResolvedValue(patientWithSpecialName);

      const result = await patientService.createPatient(
        specialNameData,
        mockUserId
      );

      expect(result.fullName).toBe("O'Brien-Smith Jr.");
    });

    it("should handle very long text in medical history fields", async () => {
      const longTextData = {
        ...validPatientData,
        pastMedicalHistory: "A".repeat(5000),
      };
      const patientWithLongText = {
        ...mockPatient,
        pastMedicalHistory: "A".repeat(5000),
      };
      Patient.create.mockResolvedValue(patientWithLongText);

      const result = await patientService.createPatient(
        longTextData,
        mockUserId
      );

      expect(result.pastMedicalHistory.length).toBe(5000);
    });

    it("should handle future dates in dateOfBirth", async () => {
      const futureDate = new Date("2030-01-01");
      const futureDateData = {
        ...validPatientData,
        dateOfBirth: futureDate,
      };
      const patientWithFutureDate = {
        ...mockPatient,
        dateOfBirth: futureDate,
      };
      Patient.create.mockResolvedValue(patientWithFutureDate);

      const result = await patientService.createPatient(
        futureDateData,
        mockUserId
      );

      expect(result.dateOfBirth).toEqual(futureDate);
    });

    it("should handle multiple concurrent read operations", async () => {
      Patient.findById.mockResolvedValue(mockPatient);

      const promises = Array(10)
        .fill()
        .map(() => patientService.getPatientById(mockPatientId));

      const results = await Promise.all(promises);

      expect(Patient.findById).toHaveBeenCalledTimes(10);
      results.forEach((result) => {
        expect(result).toEqual(mockPatient);
      });
    });

    it("should handle patient data with null optional fields", async () => {
      const minimalPatient = {
        _id: mockPatientId,
        userId: mockUserId,
        fullName: "Test Patient",
        dateOfBirth: new Date("1990-01-01"),
        primaryPhone: "+94771234567",
        email: "test@example.com",
        privacyConsent: true,
        dataConsent: true,
        secondaryPhone: null,
        emergencyName: null,
        allergies: null,
      };
      Patient.create.mockResolvedValue(minimalPatient);

      const result = await patientService.createPatient(
        {
          fullName: "Test Patient",
          dateOfBirth: new Date("1990-01-01"),
          primaryPhone: "+94771234567",
          email: "test@example.com",
          privacyConsent: true,
          dataConsent: true,
        },
        mockUserId
      );

      expect(result.secondaryPhone).toBeNull();
      expect(result.emergencyName).toBeNull();
    });

    it("should handle MongoDB connection timeout gracefully", async () => {
      const timeoutError = new Error("Operation timed out");
      timeoutError.name = "MongooseTimeoutError";
      Patient.findById.mockRejectedValue(timeoutError);

      await expect(
        patientService.getPatientById(mockPatientId)
      ).rejects.toThrow("Operation timed out");
    });

    it("should validate email format during update", async () => {
      const invalidEmailUpdate = { email: "not-an-email" };
      const validationError = new Error("Email validation failed");
      Patient.findByIdAndUpdate.mockRejectedValue(validationError);

      await expect(
        patientService.updatePatient(mockPatientId, invalidEmailUpdate)
      ).rejects.toThrow("Failed to update patient");
    });
  });
});
