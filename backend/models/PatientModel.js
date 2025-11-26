// models/PatientModel.js
import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Step 1: Identification
    fullName: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    age: Number,
    biologicalSex: String,
    preferredLanguage: String,

    // Step 2: Contact
    address: String,
    city: String,
    province: String,
    postalCode: String,
    primaryPhone: { type: String, required: true },
    secondaryPhone: String,
    email: { type: String, required: true, unique: true },
    genderIdentity: String,
    race: String,
    maritalStatus: String,

    // Step 3: Emergency
    emergencyName: String,
    emergencyRelationship: String,
    emergencyPrimaryPhone: String,
    emergencyAlternatePhone: String,

    // Step 4: Insurance
    primaryInsuranceProvider: String,
    primaryPolicyId: String,
    primaryGroupNo: String,
    primaryPolicyHolder: String,
    primaryEffectiveDate: Date,
    guarantorName: String,
    guarantorRelationship: String,

    // Step 5: Medical History
    allergies: String,
    currentMedications: String,
    pastMedicalHistory: String,
    pastSurgicalHistory: String,
    familyMedicalHistory: String,
    bloodType: String,

    // Step 6: Consents
    privacyConsent: { type: Boolean, required: true },
    dataConsent: { type: Boolean, required: true },

    // Auth (kept for backward compatibility, but passwordHash moved to User model)
    passwordHash: String,
  },
  {
    timestamps: true,
  }
);

const Patient = mongoose.model("Patient", patientSchema);
export default Patient;
