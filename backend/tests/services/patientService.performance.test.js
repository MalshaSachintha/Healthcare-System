// tests/services/patientService.performance.test.js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import Patient from "../../models/PatientModel.js";
import patientService from "../../services/patientService.js";
import {
  createMockPatientData,
  generateObjectId,
} from "../utils/testHelpers.js";

/**
 * Performance tests for PatientService
 */
describe("PatientService Performance Tests", () => {
  const TEST_DB_URI =
    process.env.TEST_MONGODB_URI || "mongodb://localhost:27017/healthcare_test";

  beforeAll(async () => {
    await mongoose.connect(TEST_DB_URI);
  });

  afterAll(async () => {
    await Patient.deleteMany({});
    await mongoose.connection.close();
  });

  it("should handle bulk patient creation efficiently", async () => {
    const startTime = Date.now();
    const promises = [];

    for (let i = 0; i < 50; i++) {
      const userId = generateObjectId();
      const patientData = createMockPatientData({
        email: `bulk${i}@test.com`,
      });
      promises.push(patientService.createPatient(patientData, userId));
    }

    await Promise.all(promises);
    const duration = Date.now() - startTime;

    console.log(`Created 50 patients in ${duration}ms`);
    expect(duration).toBeLessThan(10000); // Should complete in under 10 seconds
  });

  it("should retrieve patients quickly with pagination", async () => {
    const startTime = Date.now();

    await patientService.getAllPatients({}, { page: 1, limit: 20 });

    const duration = Date.now() - startTime;

    console.log(`Retrieved paginated patients in ${duration}ms`);
    expect(duration).toBeLessThan(1000); // Should complete in under 1 second
  });

  it("should handle concurrent reads efficiently", async () => {
    // Create a patient first
    const userId = generateObjectId();
    const patientData = createMockPatientData({ email: "concurrent@test.com" });
    const createdPatient = await patientService.createPatient(
      patientData,
      userId
    );

    const startTime = Date.now();

    // Simulate 100 concurrent reads
    const promises = Array(100)
      .fill()
      .map(() => patientService.getPatientById(createdPatient._id));

    await Promise.all(promises);

    const duration = Date.now() - startTime;

    console.log(`Handled 100 concurrent reads in ${duration}ms`);
    expect(duration).toBeLessThan(5000);
  });
});
