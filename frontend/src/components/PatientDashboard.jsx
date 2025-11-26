import React, { useState, useEffect } from "react";
import {
  User,
  Calendar,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  Heart,
  Clock,
  CheckCircle,
  XCircle,
  Download,
  Eye,
  Search,
  Filter,
  ChevronRight,
  Edit,
  Save,
  X,
  Plus,
  Stethoscope,
  Shield,
  BadgeDollarSign,
} from "lucide-react";
import { logout, getStoredUser } from "../../utils/auth.js";
import {
  getPatientByUserId,
  downloadHealthCard,
  getHealthCard,
  updatePatient,
  getAvailableSlots,
  bookAppointment,
  updatePaymentStatus,
  getAllDoctors,
  getAppointmentsByPatient,
} from "../services/api.js";

export default function PatientDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditMode, setIsEditMode] = useState(false);
  const [patientData, setPatientData] = useState(null);
  const [healthCardData, setHealthCardData] = useState(null);

  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!patientData?._id) return;
      try {
        const res = await getAppointmentsByPatient(patientData._id);
        if (res.status === "success") {
          setAppointments(res.appointments);
        }
      } catch (error) {
        console.error("Error fetching appointments:", error);
      }
    };

    fetchAppointments();
  }, [patientData]);

  const [medicalRecords] = useState([
    {
      id: 1,
      visitDate: "2025-10-20",
      doctor: "Dr. Sarah Johnson",
      specialization: "Cardiologist",
      visitType: "consultation",
      diagnosis: "Hypertension - Stage 1",
      prescriptions: [
        { medication: "Amlodipine", dosage: "5mg", frequency: "Once daily" },
      ],
      vitalSigns: {
        bloodPressure: "140/90",
        heartRate: 78,
        temperature: 36.8,
        weight: 75,
      },
    },
    {
      id: 2,
      visitDate: "2025-09-15",
      doctor: "Dr. Michael Chen",
      specialization: "Dermatologist",
      visitType: "follow-up",
      diagnosis: "Mild Eczema",
      prescriptions: [
        {
          medication: "Hydrocortisone Cream",
          dosage: "1%",
          frequency: "Twice daily",
        },
      ],
    },
    {
      id: 3,
      visitDate: "2025-08-10",
      doctor: "Dr. Emily Davis",
      specialization: "Pediatrician",
      visitType: "consultation",
      diagnosis: "high blood sugar",
      prescriptions: [
        { medication: "Metformin", dosage: "500mg", frequency: "Once daily" },
      ],
    },
  ]);

  const [showBookAppointment, setShowBookAppointment] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  // Removed unused error state

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const user = getStoredUser();
        if (!user || !user.id) {
          logout();
          return;
        }
        const response = await getPatientByUserId(user.id);
        const cardResponse = await getHealthCard(user.id);
        if (cardResponse.status === "success") {
          setHealthCardData(cardResponse.card);
        }
        if (response.status === "success") {
          setPatientData(response.patient);
        } else {
          setError("Unable to fetch patient data.");
        }
      } catch (err) {
        console.error("Error fetching patient:", err);
        setError("Server error while loading data.");
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleLogout = () => {
    logout();
  };

  // Replace the handleSaveProfile function:
  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      const updateData = {
        primaryPhone: patientData.primaryPhone,
        secondaryPhone: patientData.secondaryPhone,
        address: patientData.address,
        city: patientData.city,
        province: patientData.province,
        postalCode: patientData.postalCode,
        emergencyName: patientData.emergencyName,
        emergencyRelationship: patientData.emergencyRelationship,
        emergencyPrimaryPhone: patientData.emergencyPrimaryPhone,
        emergencyAlternatePhone: patientData.emergencyAlternatePhone,
      };

      const response = await updatePatient(patientData._id, updateData);

      if (response.status === "success") {
        setPatientData(response.patient);
        setIsEditMode(false);
        alert("Profile updated successfully!");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(error.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading patient data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
            Error
          </h2>
          <p className="text-gray-600 text-center mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!patientData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 font-semibold">
            No patient data available
          </p>
          <button
            onClick={handleLogout}
            className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }
  const handleDownloadHealthCard = async () => {
    try {
      setLoading(true);
      await downloadHealthCard(patientData._id);
      alert("Health card downloaded successfully!");
    } catch (error) {
      console.error("Error downloading health card:", error);
      alert("Failed to download health card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b-4 border-teal-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-7 h-7 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  ></path>
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Metro HealthCare
                </h1>
                <p className="text-sm text-gray-600">Patient Portal</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  {patientData.fullName}
                </p>
                <p className="text-xs text-gray-600">
                  {patientData.cardNumber}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
              <nav className="space-y-2">
                {[
                  { id: "overview", icon: User, label: "Profile Overview" },
                  { id: "appointments", icon: Calendar, label: "Appointments" },
                  { id: "medical", icon: FileText, label: "Medical Records" },
                  { id: "healthcard", icon: CreditCard, label: "Health Card" },
                  { id: "settings", icon: Settings, label: "Update Profile" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        activeTab === item.id
                          ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === "overview" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <User className="w-7 h-7 text-teal-600" />
                    Profile Overview
                  </h2>

                  {/* Personal Information */}
                  <div className="mb-8">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <User className="w-5 h-5 text-teal-600" />
                      Personal Information
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm text-gray-600">
                            Full Name
                          </label>
                          <p className="text-lg font-semibold text-gray-900">
                            {patientData.fullName}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">
                            Date of Birth
                          </label>
                          <p className="text-lg font-semibold text-gray-900">
                            {new Date(
                              patientData.dateOfBirth
                            ).toLocaleDateString()}{" "}
                            ({patientData.age} years)
                          </p>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">
                            Biological Sex
                          </label>
                          <p className="text-lg font-semibold text-gray-900 capitalize">
                            {patientData.biologicalSex}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">
                            Gender Identity
                          </label>
                          <p className="text-lg font-semibold text-gray-900">
                            {patientData.genderIdentity || "Not specified"}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="text-sm text-gray-600">
                            Marital Status
                          </label>
                          <p className="text-lg font-semibold text-gray-900">
                            {patientData.maritalStatus || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">
                            Race/Ethnicity
                          </label>
                          <p className="text-lg font-semibold text-gray-900">
                            {patientData.race || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">
                            Preferred Language
                          </label>
                          <p className="text-lg font-semibold text-gray-900">
                            {patientData.preferredLanguage || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">
                            Health Card Number
                          </label>
                          <p className="text-lg font-semibold text-teal-600">
                            {patientData.cardNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="mb-8 pt-6 border-t">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Phone className="w-5 h-5 text-teal-600" />
                      Contact Information
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-4 bg-teal-50 rounded-lg">
                        <Phone className="w-5 h-5 text-teal-600" />
                        <div>
                          <p className="text-xs text-gray-600">Primary Phone</p>
                          <p className="font-semibold text-gray-900">
                            {patientData.primaryPhone}
                          </p>
                        </div>
                      </div>
                      {patientData.secondaryPhone && (
                        <div className="flex items-center gap-3 p-4 bg-teal-50 rounded-lg">
                          <Phone className="w-5 h-5 text-teal-600" />
                          <div>
                            <p className="text-xs text-gray-600">
                              Secondary Phone
                            </p>
                            <p className="font-semibold text-gray-900">
                              {patientData.secondaryPhone}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                        <Mail className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="text-xs text-gray-600">Email</p>
                          <p className="font-semibold text-gray-900">
                            {patientData.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                        <MapPin className="w-5 h-5 text-purple-600" />
                        <div>
                          <p className="text-xs text-gray-600">Address</p>
                          <p className="font-semibold text-gray-900">
                            {patientData.address}
                          </p>
                          <p className="text-sm text-gray-600">
                            {patientData.city}, {patientData.province}{" "}
                            {patientData.postalCode}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div className="mb-8 pt-6 border-t">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      Emergency Contact
                    </h3>
                    <div className="bg-red-50 p-6 rounded-lg">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Contact Name</p>
                          <p className="font-semibold text-gray-900 text-lg">
                            {patientData.emergencyName}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Relationship</p>
                          <p className="font-semibold text-gray-900">
                            {patientData.emergencyRelationship}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Primary Phone</p>
                          <p className="font-semibold text-gray-900">
                            {patientData.emergencyPrimaryPhone}
                          </p>
                        </div>
                        {patientData.emergencyAlternatePhone && (
                          <div>
                            <p className="text-sm text-gray-600">
                              Alternate Phone
                            </p>
                            <p className="font-semibold text-gray-900">
                              {patientData.emergencyAlternatePhone}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Insurance Information */}
                  {patientData.primaryInsuranceProvider && (
                    <div className="pt-6 border-t">
                      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-600" />
                        Insurance Information
                      </h3>
                      <div className="bg-blue-50 p-6 rounded-lg">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">
                              Insurance Provider
                            </p>
                            <p className="font-semibold text-gray-900">
                              {patientData.primaryInsuranceProvider}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Policy ID</p>
                            <p className="font-semibold text-gray-900">
                              {patientData.primaryPolicyId}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">
                              Group Number
                            </p>
                            <p className="font-semibold text-gray-900">
                              {patientData.primaryGroupNo || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">
                              Policy Holder
                            </p>
                            <p className="font-semibold text-gray-900">
                              {patientData.primaryPolicyHolder}
                            </p>
                          </div>
                          {patientData.primaryEffectiveDate && (
                            <div>
                              <p className="text-sm text-gray-600">
                                Effective Date
                              </p>
                              <p className="font-semibold text-gray-900">
                                {new Date(
                                  patientData.primaryEffectiveDate
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                          {patientData.guarantorName && (
                            <div>
                              <p className="text-sm text-gray-600">Guarantor</p>
                              <p className="font-semibold text-gray-900">
                                {patientData.guarantorName} (
                                {patientData.guarantorRelationship})
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Consents */}
                  <div className="pt-6 border-t">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      Consent Status
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border-2 border-green-200">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            Privacy Consent
                          </p>
                          <p className="text-xs text-gray-600">
                            {patientData.privacyConsent
                              ? "Granted"
                              : "Not granted"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border-2 border-green-200">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            Data Sharing Consent
                          </p>
                          <p className="text-xs text-gray-600">
                            {patientData.dataConsent
                              ? "Granted"
                              : "Not granted"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
                    <Calendar className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-3xl font-bold">
                      {
                        appointments.filter((a) => a.status === "scheduled")
                          .length
                      }
                    </p>
                    <p className="text-teal-100">Upcoming Appointments</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
                    <FileText className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-3xl font-bold">
                      {medicalRecords.length}
                    </p>
                    <p className="text-blue-100">Medical Records</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
                    <CheckCircle className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-3xl font-bold">
                      {
                        appointments.filter((a) => a.status === "completed")
                          .length
                      }
                    </p>
                    <p className="text-purple-100">Completed Visits</p>
                  </div>
                </div>
              </div>
            )}

            {/* Appointments Tab */}
            {activeTab === "appointments" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Calendar className="w-7 h-7 text-teal-600" />
                      My Appointments
                    </h2>
                    <button
                      onClick={() => setShowBookAppointment(true)}
                      className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-all shadow-lg hover:shadow-xl"
                    >
                      <Plus className="w-5 h-5" />
                      Book New Appointment
                    </button>

                    {showBookAppointment && (
                      <BookAppointmentModal
                        onClose={() => setShowBookAppointment(false)}
                        onAppointmentBooked={async (appointment) => {
                          setSelectedAppointment(appointment);
                          setShowBookAppointment(false);
                          setShowPayment(true);

                          // ✅ Refresh appointments list
                          const res = await getAppointmentsByPatient(
                            patientData._id
                          );
                          if (res.status === "success")
                            setAppointments(res.appointments);
                        }}
                      />
                    )}
                  </div>

                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <div
                        key={appointment._id}
                        className="border-2 border-gray-200 rounded-xl p-6 hover:border-teal-300 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                              <Stethoscope className="w-6 h-6 text-teal-600" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">
                                {appointment.doctorId?.name ||
                                  "Doctor Unassigned"}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {appointment.doctorId?.specialization || "—"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {appointment.doctorId?.hospital || "—"}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                              appointment.status
                            )}`}
                          >
                            {appointment.status}
                          </span>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4 mb-4">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span className="text-sm">
                              {new Date(
                                appointment.appointmentDate
                              ).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm">
                              {appointment.appointmentTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <CreditCard className="w-4 h-4" />
                            <span className="text-sm font-semibold">
                              LKR {appointment.payment?.amount || "—"}
                            </span>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-3 rounded-lg mb-4">
                          <p className="text-sm text-gray-600">
                            Reason:{" "}
                            <span className="font-semibold text-gray-900">
                              {appointment.reason}
                            </span>
                          </p>
                        </div>

                        <div className="flex gap-3">
                          {appointment.payment?.status === "pending" && (
                            <button
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setShowPayment(true);
                              }}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm font-semibold"
                            >
                              Pay Now
                            </button>
                          )}
                          {appointment.payment?.status === "completed" && (
                            <div className="flex items-center gap-2 text-green-600 text-sm font-semibold">
                              <CheckCircle className="w-4 h-4" />
                              Payment Completed
                            </div>
                          )}
                          {appointment.status === "scheduled" && (
                            <button className="px-4 py-2 border-2 border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition-all text-sm font-semibold">
                              Cancel Appointment
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Medical Records Tab */}
            {activeTab === "medical" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <FileText className="w-7 h-7 text-teal-600" />
                    Medical Records
                  </h2>

                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg mb-6">
                    <p className="text-sm text-amber-800 font-semibold">
                      These records are read-only and can only be updated by
                      medical staff
                    </p>
                  </div>

                  <div className="space-y-4">
                    {medicalRecords.map((record) => (
                      <div
                        key={record.id}
                        className="border-2 border-gray-200 rounded-xl p-6 hover:border-teal-300 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                              <Heart className="w-5 h-5 text-red-500" />
                              <h3 className="text-lg font-bold text-gray-900">
                                {record.visitType.toUpperCase()}
                              </h3>
                            </div>
                            <p className="text-sm text-gray-600">
                              {new Date(record.visitDate).toLocaleDateString()}{" "}
                              {record.doctor} ({record.specialization})
                            </p>
                          </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg mb-4">
                          <p className="text-sm font-semibold text-gray-700 mb-1">
                            Diagnosis
                          </p>
                          <p className="text-gray-900">{record.diagnosis}</p>
                        </div>

                        {record.vitalSigns && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                            <div className="bg-gray-50 p-3 rounded-lg">
                              <p className="text-xs text-gray-600">
                                Blood Pressure
                              </p>
                              <p className="font-bold text-gray-900">
                                {record.vitalSigns.bloodPressure}
                              </p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-lg">
                              <p className="text-xs text-gray-600">
                                Heart Rate
                              </p>
                              <p className="font-bold text-gray-900">
                                {record.vitalSigns.heartRate} bpm
                              </p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-lg">
                              <p className="text-xs text-gray-600">
                                Temperature
                              </p>
                              <p className="font-bold text-gray-900">
                                {record.vitalSigns.temperature}Â°C
                              </p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-lg">
                              <p className="text-xs text-gray-600">Weight</p>
                              <p className="font-bold text-gray-900">
                                {record.vitalSigns.weight} kg
                              </p>
                            </div>
                          </div>
                        )}

                        {record.prescriptions &&
                          record.prescriptions.length > 0 && (
                            <div className="bg-green-50 p-4 rounded-lg">
                              <p className="text-sm font-semibold text-gray-700 mb-2">
                                Prescriptions
                              </p>
                              {record.prescriptions.map((prescription, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between py-2 border-b border-green-200 last:border-0"
                                >
                                  <div>
                                    <p className="font-semibold text-gray-900">
                                      {prescription.medication}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      {prescription.dosage} -{" "}
                                      {prescription.frequency}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                        <button className="mt-4 flex items-center gap-2 px-4 py-2 border-2 border-teal-500 text-teal-600 rounded-lg hover:bg-teal-50 transition-all text-sm font-semibold">
                          <Download className="w-4 h-4" />
                          Download Report
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "healthcard" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <CreditCard className="w-7 h-7 text-teal-600" />
                    Digital Health Card
                  </h2>

                  <div className="max-w-2xl mx-auto">
                    <div className="bg-gradient-to-r from-teal-600 to-blue-600 rounded-2xl shadow-2xl overflow-hidden transform hover:scale-105 transition-all duration-300">
                      <div className="p-6 text-white">
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h3 className="text-2xl font-bold">
                              Metro HealthCare
                            </h3>
                            <p className="text-teal-100">Digital Health Card</p>
                          </div>
                          <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center">
                            <svg
                              className="w-10 h-10 text-teal-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              ></path>
                            </svg>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <p className="text-sm text-teal-100 mb-1">
                              Card Number
                            </p>
                            <p className="text-xl font-bold">
                              {healthCardData.cardNumber}
                            </p>

                            <div className="mt-4">
                              <p className="text-sm text-teal-100 mb-1">
                                Patient Name
                              </p>
                              <p className="text-lg font-semibold">
                                {healthCardData.patientName}
                              </p>
                            </div>

                            <div className="mt-3">
                              <p className="text-sm text-teal-100 mb-1">
                                Date of Birth
                              </p>
                              <p className="text-sm">
                                {new Date(
                                  healthCardData.dateOfBirth
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-center">
                            <div className="bg-white p-4 rounded-xl">
                              <img
                                src={healthCardData.qrCodeUrl}
                                alt="Health Card QR Code"
                                className="w-40 h-40"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex gap-4 justify-center">
                      <button
                        onClick={handleDownloadHealthCard}
                        disabled={loading}
                        className={`px-6 py-3 font-semibold rounded-lg transition-all shadow-lg flex items-center gap-2 ${
                          loading
                            ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                            : "bg-teal-600 text-white hover:bg-teal-700"
                        }`}
                      >
                        {loading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Download className="w-5 h-5" />
                            Download Card
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>📱 How to use:</strong> Show this QR code at any
                        Metro HealthCare facility for instant access to your
                        medical records.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Update Profile Tab */}
            {activeTab === "settings" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Settings className="w-7 h-7 text-teal-600" />
                      Update Profile
                    </h2>
                    {!isEditMode ? (
                      <button
                        onClick={() => setIsEditMode(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-all"
                      >
                        <Edit className="w-5 h-5" />
                        Edit Profile
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          onClick={handleSaveProfile}
                          className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all"
                        >
                          <Save className="w-5 h-5" />
                          Save Changes
                        </button>
                        <button
                          onClick={() => setIsEditMode(false)}
                          className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all"
                        >
                          <X className="w-5 h-5" />
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg mb-6">
                    <p className="text-sm text-amber-800 font-semibold">
                      âš ï¸ You can only update contact information and
                      emergency details. Medical information cannot be modified.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Primary Phone
                        </label>
                        <input
                          type="tel"
                          value={patientData.primaryPhone}
                          disabled={!isEditMode}
                          onChange={(e) =>
                            setPatientData({
                              ...patientData,
                              primaryPhone: e.target.value,
                            })
                          }
                          className={`w-full px-4 py-3 border-2 rounded-lg ${
                            isEditMode
                              ? "border-teal-300 focus:border-teal-500"
                              : "border-gray-200 bg-gray-50"
                          } transition-all`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Secondary Phone
                        </label>
                        <input
                          type="tel"
                          value={patientData.secondaryPhone}
                          disabled={!isEditMode}
                          onChange={(e) =>
                            setPatientData({
                              ...patientData,
                              secondaryPhone: e.target.value,
                            })
                          }
                          className={`w-full px-4 py-3 border-2 rounded-lg ${
                            isEditMode
                              ? "border-teal-300 focus:border-teal-500"
                              : "border-gray-200 bg-gray-50"
                          } transition-all`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Street Address
                      </label>
                      <input
                        type="text"
                        value={patientData.address || ""} // ✅ CORRECT
                        disabled={!isEditMode}
                        onChange={(e) =>
                          setPatientData({
                            ...patientData,
                            address: e.target.value, // ✅ CORRECT - direct assignment
                          })
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg ${
                          isEditMode
                            ? "border-teal-300 focus:border-teal-500"
                            : "border-gray-200 bg-gray-50"
                        } transition-all`}
                      />
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mt-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          value={patientData.city || ""}
                          disabled={!isEditMode}
                          onChange={(e) =>
                            setPatientData({
                              ...patientData,
                              city: e.target.value,
                            })
                          }
                          className={`w-full px-4 py-3 border-2 rounded-lg ${
                            isEditMode
                              ? "border-teal-300 focus:border-teal-500"
                              : "border-gray-200 bg-gray-50"
                          } transition-all`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Province
                        </label>
                        <input
                          type="text"
                          value={patientData.province || ""}
                          disabled={!isEditMode}
                          onChange={(e) =>
                            setPatientData({
                              ...patientData,
                              province: e.target.value,
                            })
                          }
                          className={`w-full px-4 py-3 border-2 rounded-lg ${
                            isEditMode
                              ? "border-teal-300 focus:border-teal-500"
                              : "border-gray-200 bg-gray-50"
                          } transition-all`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={patientData.postalCode || ""}
                          disabled={!isEditMode}
                          onChange={(e) =>
                            setPatientData({
                              ...patientData,
                              postalCode: e.target.value,
                            })
                          }
                          className={`w-full px-4 py-3 border-2 rounded-lg ${
                            isEditMode
                              ? "border-teal-300 focus:border-teal-500"
                              : "border-gray-200 bg-gray-50"
                          } transition-all`}
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">
                        Emergency Contact
                      </h3>
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Contact Name
                            </label>
                            <input
                              type="text"
                              value={patientData.emergencyName || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  emergencyName: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Relationship
                            </label>
                            <input
                              type="text"
                              value={patientData.emergencyRelationship || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  emergencyRelationship: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Primary Phone
                            </label>
                            <input
                              type="tel"
                              value={patientData.emergencyPrimaryPhone || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  emergencyPrimaryPhone: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Alternate Phone
                            </label>
                            <input
                              type="tel"
                              value={patientData.emergencyAlternatePhone || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  emergencyAlternatePhone: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="pt-6 border-t">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">
                        Insuarance Information
                      </h3>
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Insuarance Provider
                            </label>
                            <input
                              type="text"
                              value={patientData.primaryInsuranceProvider || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  primaryInsuranceProvider: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Policy ID
                            </label>
                            <input
                              type="text"
                              value={patientData.primaryPolicyId || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  primaryPolicyId: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Group Number
                            </label>
                            <input
                              type="text"
                              value={patientData.primaryGroupNo || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  primaryGroupNo: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Policy Holder
                            </label>
                            <input
                              type="text"
                              value={patientData.primaryPolicyHolder || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  primaryPolicyHolder: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Effective Date
                            </label>
                            <input
                              type="date"
                              value={
                                new Date(patientData.primaryEffectiveDate)
                                  .toISOString()
                                  .split("T")[0] || ""
                              } // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  primaryEffectiveDate: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Guarantor
                            </label>
                            <input
                              type="text"
                              value={patientData.guarantorName || ""} // ✅ Direct field
                              disabled={!isEditMode}
                              onChange={(e) =>
                                setPatientData({
                                  ...patientData,
                                  guarantorName: e.target.value, // ✅ Direct field
                                })
                              }
                              className={`w-full px-4 py-3 border-2 rounded-lg ${
                                isEditMode
                                  ? "border-teal-300 focus:border-teal-500"
                                  : "border-gray-200 bg-gray-50"
                              } transition-all`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="pt-6 border-t bg-gray-50 p-6 rounded-lg">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">
                        Read-Only Information
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        The following information cannot be modified by
                        patients:
                      </p>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-white p-3 rounded border">
                          <p className="text-xs text-gray-600">Full Name</p>
                          <p className="font-semibold text-gray-900">
                            {patientData.fullName}
                          </p>
                        </div>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-xs text-gray-600">Date of Birth</p>
                          <p className="font-semibold text-gray-900">
                            {new Date(
                              patientData.dateOfBirth
                            ).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-xs text-gray-600">Email</p>
                          <p className="font-semibold text-gray-900">
                            {patientData.email}
                          </p>
                        </div>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-xs text-gray-600">
                            Health Card Number
                          </p>
                          <p className="font-semibold text-gray-900">
                            {patientData.cardNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && selectedAppointment && (
        <PaymentModal
          appointment={selectedAppointment}
          onClose={() => {
            setShowPayment(false);
            setSelectedAppointment(null);
          }}
          refreshAppointments={async () => {
            const res = await getAppointmentsByPatient(patientData._id);
            if (res.status === "success") setAppointments(res.appointments);
          }}
        />
      )}

      <style jsx="true">{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}

// Book Appointment Modal Component
function BookAppointmentModal({ onClose, onAppointmentBooked }) {
  const [step, setStep] = useState(1);
  const [specializations, setSpecializations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [setError] = useState(null);

  // ✅ Fetch doctors list once
  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const res = await getAllDoctors();
        setDoctors(res.doctors || []);
        const specs = [...new Set(res.doctors.map((d) => d.specialization))];
        setSpecializations(specs);
      } catch {
        setError("Error loading doctors list.");
      }
    };
    loadDoctors();
  }, []);

  // ✅ Fetch available slots when doctor and date change
  useEffect(() => {
    const fetchSlots = async () => {
      if (!selectedDoctor || !selectedDate) return;
      try {
        const res = await getAvailableSlots(selectedDoctor._id, selectedDate);
        setAvailableSlots(res.slots);
      } catch {
        setError("Failed to load available slots.");
      }
    };
    fetchSlots();
  }, [selectedDoctor, selectedDate]);

  const handleSubmit = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot || !reason) {
      alert("Please fill in all details.");
      return;
    }

    try {
      setLoading(true);
      const res = await bookAppointment({
        doctorId: selectedDoctor._id,
        appointmentDate: selectedDate,
        appointmentTime: selectedSlot.time,
        reason,
        consultationFee: selectedDoctor.fee || 3000,
      });

      if (res.status === "success") {
        alert("Appointment booked! Proceeding to payment...");
        onAppointmentBooked(res.appointment);
      } else {
        alert(res.message || "Failed to book appointment");
      }
    } catch (err) {
      alert(err.message || "Error booking appointment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-red-600"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold text-teal-700 mb-6 flex items-center gap-2">
          <Calendar className="w-6 h-6" /> Book Appointment
        </h2>

        {/* Step 1: Specialization */}
        {step === 1 && (
          <>
            <h3 className="font-semibold mb-3 text-gray-700">
              Select Specialization
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {specializations.map((spec) => (
                <button
                  key={spec}
                  onClick={() => {
                    setSelectedSpecialization(spec);
                    setStep(2);
                  }}
                  className={`p-3 rounded-lg border-2 font-medium ${
                    selectedSpecialization === spec
                      ? "bg-teal-50 border-teal-500 text-teal-700"
                      : "border-gray-200 hover:border-teal-400"
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Step 2: Doctor */}
        {step === 2 && (
          <>
            <h3 className="font-semibold mb-3 text-gray-700">Select Doctor</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {doctors
                .filter((doc) => doc.specialization === selectedSpecialization)
                .map((doc) => (
                  <button
                    key={doc._id}
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setStep(3);
                    }}
                    className={`w-full flex justify-between p-3 rounded-lg border-2 ${
                      selectedDoctor?._id === doc._id
                        ? "bg-teal-50 border-teal-600"
                        : "border-gray-200 hover:border-teal-400"
                    }`}
                  >
                    <div>
                      <p className="font-semibold">
                        {doc.fullName || doc.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {doc.specialization} – {doc.hospital}
                      </p>
                    </div>
                    <p className="text-teal-600 font-bold">
                      LKR {doc.consultationFee || doc.fee || 3000}
                    </p>
                  </button>
                ))}
            </div>
            <button
              onClick={() => setStep(1)}
              className="mt-4 text-sm text-gray-600 hover:text-teal-700"
            >
              ← Back
            </button>
          </>
        )}

        {/* Step 3: Slots */}
        {step === 3 && (
          <>
            <h3 className="font-semibold mb-3 text-gray-700">
              Select Date & Time
            </h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-lg p-2 mb-4 focus:border-teal-500"
            />
            {selectedDate && (
              <div className="grid grid-cols-3 gap-2">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.time}
                    onClick={() => setSelectedSlot(slot)}
                    disabled={!slot.available}
                    className={`p-2 rounded-lg border-2 text-sm ${
                      !slot.available
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : selectedSlot?.time === slot.time
                        ? "bg-teal-600 text-white border-teal-600"
                        : "border-gray-200 hover:border-teal-400"
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
            <div className="flex justify-between mt-4">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Back
              </button>
              {selectedSlot && (
                <button
                  onClick={() => setStep(4)}
                  className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                >
                  Next
                </button>
              )}
            </div>
          </>
        )}

        {/* Step 4: Reason */}
        {step === 4 && (
          <>
            <h3 className="font-semibold mb-3 text-gray-700">
              Reason for Appointment
            </h3>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-lg p-3 mb-4 focus:border-teal-500"
              placeholder="Briefly describe your symptoms..."
            />
            <div className="flex justify-between">
              <button
                onClick={() => setStep(3)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !reason}
                className={`px-6 py-2 rounded-lg font-semibold ${
                  loading
                    ? "bg-gray-400 text-gray-200"
                    : "bg-teal-600 text-white hover:bg-teal-700"
                }`}
              >
                {loading ? "Booking..." : "Submit & Proceed to Payment"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Payment Modal Component
function PaymentModal({ appointment, onClose, refreshAppointments }) {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [paymentState, setPaymentState] = useState("idle"); // idle | processing | success | cancelled
  const [setError] = useState(null);

  const handlePayment = async () => {
    try {
      setPaymentState("processing");

      // Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // ✅ Update backend payment status
      const res = await updatePaymentStatus(appointment._id, "completed");

      if (res.status === "success") {
        setPaymentState("success");
        // Refresh appointment list after a short delay
        setTimeout(async () => {
          await refreshAppointments?.();
        }, 1500);
      } else {
        throw new Error(res.message || "Payment update failed.");
      }
    } catch (err) {
      console.error("Payment error:", err);
      setError("Payment failed. Please try again.");
      setPaymentState("idle");
    }
  };

  const handleCancel = async () => {
    // Only revert if user cancels mid-process (not after success)
    if (paymentState !== "success") {
      await updatePaymentStatus(appointment._id, "pending");
      setPaymentState("cancelled");
      await refreshAppointments?.();
    }
    onClose();
  };

  // ==========================
  // 🟡 Render Based on State
  // ==========================

  if (paymentState === "processing") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Processing Payment...
          </h2>
          <p className="text-gray-600">
            Please wait while we process your payment securely.
          </p>
        </div>
      </div>
    );
  }

  if (paymentState === "success") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h2>
          <p className="text-gray-600 mb-4">
            Your appointment has been confirmed.
          </p>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Transaction ID</p>
            <p className="font-mono font-bold text-green-600">
              TXN-{Date.now()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="mt-6 px-6 py-3 bg-teal-600 text-white rounded-lg font-semibold hover:bg-teal-700"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  // ==========================
  // 🩵 Main Payment UI (Idle)
  // ==========================

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Complete Payment</h2>
            <button
              onClick={handleCancel}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-bold text-gray-900 mb-3">Payment Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Doctor:</span>
                <span className="font-semibold">
                  {appointment.doctorId?.fullName || "Unknown Doctor"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date & Time:</span>
                <span className="font-semibold">
                  {new Date(appointment.appointmentDate).toLocaleDateString()}{" "}
                  at {appointment.appointmentTime}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="text-gray-600">Consultation Fee:</span>
                <span className="font-bold text-teal-600 text-lg">
                  LKR{" "}
                  {appointment.payment?.amount || appointment.consultationFee}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Payment Method
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "card", label: "Card", icon: CreditCard },
                { id: "cash", label: "Cash", icon: BadgeDollarSign },
                { id: "insurance", label: "Insurance", icon: Shield },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    paymentMethod === method.id
                      ? "border-teal-500 bg-teal-50"
                      : "border-gray-200 hover:border-teal-300"
                  }`}
                >
                  <method.icon className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm font-semibold text-gray-900">
                    {method.label}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Card Form */}
          {paymentMethod === "card" && (
            <div className="space-y-4 mb-6">
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="Card Number"
                maxLength="19"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              />
              <input
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="Cardholder Name"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  placeholder="MM/YY"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  placeholder="CVV"
                  maxLength="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
              </div>
            </div>
          )}

          {/* Removed unused error display */}

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={
                paymentMethod === "card" &&
                (!cardNumber || !cardName || !expiryDate || !cvv)
              }
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                paymentMethod !== "card" ||
                (cardNumber && cardName && expiryDate && cvv)
                  ? "bg-teal-600 text-white hover:bg-teal-700 shadow-lg hover:shadow-xl"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {paymentMethod === "card"
                ? `Pay LKR ${
                    appointment.payment?.amount || appointment.consultationFee
                  }`
                : "Confirm Appointment"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
