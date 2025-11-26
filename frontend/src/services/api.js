// src/services/api.js
import axios from "axios";
import { getStoredToken } from "../../utils/auth.js";

// Base API URL (from .env)
const BASE_URL = "/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================
// PATIENT API CALLS
// ============================================

/**
 * Register new patient
 */
export const registerPatient = async (patientData) => {
  try {
    const response = await api.post("/patients/register", patientData);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Registration Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

/**
 * Fetch patient by ID
 */
export const getPatientById = async (patientId) => {
  try {
    const response = await api.get(`/patients/${patientId}`);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Fetch Patient Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

/**
 * Fetch patient by User ID
 */
export const getPatientByUserId = async (userId) => {
  try {
    const response = await api.get(`/patients/by-user/${userId}`);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Fetch Patient by User ID Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

/**
 * Update patient information
 */
export const updatePatient = async (patientId, updateData) => {
  try {
    const response = await api.put(`/patients/${patientId}`, updateData);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Update Patient Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

/**
 * Fetch digital health card
 */
export const getHealthCard = async (patientId) => {
  try {
    const response = await api.get(`/patients/${patientId}/healthcard`);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Fetch Health Card Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

/**
 * Download health card as HTML file
 */
export const downloadHealthCard = async (patientId) => {
  try {
    const token = getStoredToken();
    const response = await fetch(
      `${BASE_URL}/patients/${patientId}/healthcard/download`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to download health card");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HealthCard_${patientId}.html`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    return { success: true };
  } catch (error) {
    console.error(
      "❌ Download Health Card Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

//get all doctors
export const getAllDoctors = async () => {
  try {
    const response = await api.get("/doctors");
    return response.data;
  } catch (error) {
    console.error(
      "❌ Fetch All Doctors Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

// ============================================
// AUTH API CALLS
// ============================================

export const authAPI = {
  login: async (credentials) => {
    try {
      const response = await api.post("/auth/login", credentials);
      return response.data;
    } catch (error) {
      console.error("❌ Login Error:", error.response?.data || error.message);
      throw error.response?.data || { message: "Network error" };
    }
  },

  verifyToken: async (token) => {
    try {
      const response = await api.get("/auth/verify", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      console.error(
        "❌ Verify Token Error:",
        error.response?.data || error.message
      );
      throw error.response?.data || { message: "Network error" };
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get("/auth/me");
      return response.data;
    } catch (error) {
      console.error(
        "❌ Get Current User Error:",
        error.response?.data || error.message
      );
      throw error.response?.data || { message: "Network error" };
    }
  },
};

// =========================
// DOCTOR & APPOINTMENT APIs
// =========================

export const getAvailableSlots = async (doctorId, date) => {
  try {
    const response = await api.get(
      `/appointments/doctor/${doctorId}/available-slots`,
      {
        params: { date },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "❌ Get Available Slots Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

export const bookAppointment = async (appointmentData) => {
  try {
    const response = await api.post(`/appointments/book`, appointmentData);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Book Appointment Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};
export const updatePaymentStatus = async (appointmentId, status) => {
  try {
    const response = await api.put(
      `/appointments/${appointmentId}/payment-status`,
      { status }
    );
    return response.data;
  } catch (error) {
    console.error(
      "❌ Update Payment Status Error:",
      error.response?.data || error.message
    );
    throw (
      error.response?.data || { message: "Failed to update payment status" }
    );
  }
};
export const getAppointmentsByPatient = async (patientId) => {
  try {
    const response = await api.get(`/appointments/patient/${patientId}`);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Get Appointments by Patient Error:",
      error.response?.data || error.message
    );
    throw error.response?.data || { message: "Network error" };
  }
};

export default api;
