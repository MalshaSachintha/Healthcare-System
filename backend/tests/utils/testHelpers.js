import mongoose from "mongoose";

/**
 * Generate a valid MongoDB ObjectId
 */
export const generateObjectId = () => {
  return new mongoose.Types.ObjectId();
};

/**
 * Create mock patient data with customizable fields
 */
export const createMockPatientData = (overrides = {}) => {
  return {
    fullName: "Test Patient",
    dateOfBirth: new Date("1990-01-01"),
    age: 34,
    biologicalSex: "male",
    preferredLanguage: "english",
    address: "123 Test Street",
    city: "Colombo",
    province: "western",
    postalCode: "10100",
    primaryPhone: "+94771234567",
    secondaryPhone: "+94112345678",
    email: "test@example.com",
    genderIdentity: "male",
    race: "Asian",
    maritalStatus: "single",
    emergencyName: "Emergency Contact",
    emergencyRelationship: "spouse",
    emergencyPrimaryPhone: "+94779876543",
    emergencyAlternatePhone: "+94119876543",
    primaryInsuranceProvider: "Test Insurance",
    primaryPolicyId: "POL-12345",
    primaryGroupNo: "GRP-001",
    primaryPolicyHolder: "Test Patient",
    primaryEffectiveDate: new Date("2020-01-01"),
    guarantorName: "Guarantor Name",
    guarantorRelationship: "spouse",
    allergies: "None",
    currentMedications: "None",
    pastMedicalHistory: "None",
    pastSurgicalHistory: "None",
    familyMedicalHistory: "None",
    bloodType: "O+",
    privacyConsent: true,
    dataConsent: true,
    ...overrides,
  };
};

/**
 * Create mock patient document (as if from database)
 */
export const createMockPatient = (overrides = {}) => {
  const userId = overrides.userId || generateObjectId();
  const patientId = overrides._id || generateObjectId();

  return {
    _id: patientId,
    userId,
    ...createMockPatientData(overrides),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};

/**
 * Create multiple mock patients
 */
export const createMockPatients = (count = 3, baseOverrides = {}) => {
  return Array.from({ length: count }, (_, index) => {
    return createMockPatient({
      ...baseOverrides,
      _id: generateObjectId(),
      email: `patient${index + 1}@example.com`,
      fullName: `Patient ${index + 1}`,
    });
  });
};

/**
 * Simulate database errors
 */
export const mockDatabaseError = (errorType = "generic") => {
  const errors = {
    generic: new Error("Database operation failed"),
    connection: new Error("Database connection lost"),
    timeout: Object.assign(new Error("Operation timed out"), {
      name: "MongooseTimeoutError",
    }),
    validation: Object.assign(new Error("Validation failed"), {
      name: "ValidationError",
    }),
    duplicate: Object.assign(new Error("E11000 duplicate key error"), {
      code: 11000,
    }),
    cast: Object.assign(new Error("Cast to ObjectId failed"), {
      name: "CastError",
    }),
  };

  return errors[errorType] || errors.generic;
};

/**
 * Wait for async operations
 */
export const waitFor = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Assert error message contains specific text
 */
export const expectErrorMessage = (error, expectedMessage) => {
  expect(error).toBeDefined();
  expect(error.message).toContain(expectedMessage);
};
