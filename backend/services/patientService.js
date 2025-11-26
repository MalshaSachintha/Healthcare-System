// services/patientService.js
import Patient from "../models/PatientModel.js";

/**
 * Service responsible for patient data operations
 * Following Single Responsibility Principle
 */

class PatientService {
  /**
   * Create a new patient record
   */
  async createPatient(patientData, userId) {
    try {
      const patient = await Patient.create({
        ...patientData,
        userId,
      });
      return patient;
    } catch (error) {
      throw new Error("Failed to create patient: " + error.message);
    }
  }

  /**
   * Get patient by ID
   */
  async getPatientById(patientId) {
    try {
      const patient = await Patient.findById(patientId);
      if (!patient) {
        throw new Error("Patient not found");
      }
      return patient;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get patient by user ID
   */
  async getPatientByUserId(userId) {
    try {
      const patient = await Patient.findOne({ userId });
      if (!patient) {
        throw new Error("Patient not found");
      }
      return patient;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get patient by email
   */
  async getPatientByEmail(email) {
    try {
      const patient = await Patient.findOne({ email });
      return patient; // Can be null
    } catch (error) {
      throw new Error("Failed to fetch patient: " + error.message);
    }
  }

  /**
   * Update patient information
   */
  async updatePatient(patientId, updateData) {
    try {
      const patient = await Patient.findByIdAndUpdate(patientId, updateData, {
        new: true,
        runValidators: true,
      });
      if (!patient) {
        throw new Error("Patient not found");
      }
      return patient;
    } catch (error) {
      throw new Error("Failed to update patient: " + error.message);
    }
  }

  /**
   * Delete patient record
   */
  async deletePatient(patientId) {
    try {
      const patient = await Patient.findByIdAndDelete(patientId);
      if (!patient) {
        throw new Error("Patient not found");
      }
      return patient;
    } catch (error) {
      throw new Error("Failed to delete patient: " + error.message);
    }
  }

  /**
   * Get all patients (for admin/staff)
   */
  async getAllPatients(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 10 } = pagination;
      const skip = (page - 1) * limit;

      const patients = await Patient.find(filters)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await Patient.countDocuments(filters);

      return {
        patients,
        total,
        page,
        pages: Math.ceil(total / limit),
      };
    } catch (error) {
      throw new Error("Failed to fetch patients: " + error.message);
    }
  }
}

export default new PatientService();
