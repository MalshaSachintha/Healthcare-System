import React, { useState } from "react";
import {
  Calendar,
  FileText,
  Users,
  Clock,
  Search,
  Filter,
  Stethoscope,
  Plus,
  Edit,
  Save,
  X,
  LogOut,
  Heart,
  Activity,
  Pill,
  TestTube,
  FileCheck,
} from "lucide-react";

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAddRecord, setShowAddRecord] = useState(false);

  const [doctorInfo] = useState({
    name: "Dr. Sarah Johnson",
    specialization: "Cardiologist",
    licenseNumber: "MD-12345",
    hospital: "Metro General Hospital",
    consultationFee: 3500,
  });

  const [stats] = useState({
    todayAppointments: 8,
    totalPatients: 156,
    completedAppointments: 432,
    pendingAppointments: 12,
  });

  const [appointments] = useState([
    {
      id: 1,
      time: "09:00",
      patient: { name: "John Doe", age: 45, phone: "+94 77 123 4567" },
      reason: "Regular checkup",
      status: "scheduled",
      type: "in-person",
    },
    {
      id: 2,
      time: "09:30",
      patient: { name: "Jane Smith", age: 32, phone: "+94 77 234 5678" },
      reason: "Follow-up consultation",
      status: "scheduled",
      type: "video",
    },
    {
      id: 3,
      time: "10:00",
      patient: { name: "Michael Brown", age: 58, phone: "+94 77 345 6789" },
      reason: "Chest pain",
      status: "completed",
      type: "in-person",
    },
  ]);

  const [recentRecords] = useState([
    {
      id: 1,
      date: "2025-10-24",
      patient: "Michael Brown",
      diagnosis: "Hypertension - Stage 1",
      visitType: "consultation",
    },
    {
      id: 2,
      date: "2025-10-23",
      patient: "Sarah Wilson",
      diagnosis: "Acute Bronchitis",
      visitType: "follow-up",
    },
  ]);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b-4 border-teal-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center">
                <Stethoscope className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Metro HealthCare
                </h1>
                <p className="text-sm text-gray-600">Doctor Portal</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  {doctorInfo.name}
                </p>
                <p className="text-xs text-gray-600">
                  {doctorInfo.specialization}
                </p>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all">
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
                  { id: "overview", icon: Activity, label: "Dashboard" },
                  { id: "appointments", icon: Calendar, label: "Appointments" },
                  { id: "patients", icon: Users, label: "My Patients" },
                  { id: "records", icon: FileText, label: "Medical Records" },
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
            {/* Dashboard Overview */}
            {activeTab === "overview" && (
              <div className="space-y-6 animate-fade-in">
                {/* Stats Cards */}
                <div className="grid md:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
                    <Clock className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-3xl font-bold">
                      {stats.todayAppointments}
                    </p>
                    <p className="text-blue-100">Today's Appointments</p>
                  </div>
                  <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
                    <Users className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-3xl font-bold">{stats.totalPatients}</p>
                    <p className="text-teal-100">Total Patients</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
                    <FileCheck className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-3xl font-bold">
                      {stats.completedAppointments}
                    </p>
                    <p className="text-green-100">Completed</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
                    <Calendar className="w-8 h-8 mb-3 opacity-80" />
                    <p className="text-3xl font-bold">
                      {stats.pendingAppointments}
                    </p>
                    <p className="text-purple-100">Pending</p>
                  </div>
                </div>

                {/* Today's Schedule */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Calendar className="w-7 h-7 text-teal-600" />
                    Today's Schedule
                  </h2>

                  <div className="space-y-4">
                    {appointments
                      .filter((a) => a.status === "scheduled")
                      .map((appointment) => (
                        <div
                          key={appointment.id}
                          className="border-2 border-gray-200 rounded-xl p-4 hover:border-teal-300 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                                <p className="font-bold text-teal-600">
                                  {appointment.time}
                                </p>
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                  {appointment.patient.name}
                                </h3>
                                <p className="text-sm text-gray-600">
                                  Age: {appointment.patient.age} â€¢{" "}
                                  {appointment.patient.phone}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                  {appointment.reason}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setSelectedPatient(appointment.patient);
                                  setShowAddRecord(true);
                                }}
                                className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all text-sm font-semibold"
                              >
                                Add Record
                              </button>
                              <span
                                className={`px-3 py-2 rounded-lg text-sm font-semibold capitalize ${
                                  appointment.type === "video"
                                    ? "bg-purple-100 text-purple-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {appointment.type}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Recent Records */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <FileText className="w-7 h-7 text-teal-600" />
                    Recent Medical Records
                  </h2>

                  <div className="space-y-3">
                    {recentRecords.map((record) => (
                      <div
                        key={record.id}
                        className="border-2 border-gray-200 rounded-lg p-4 hover:border-teal-300 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-bold text-gray-900">
                              {record.patient}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {record.diagnosis}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">
                              {new Date(record.date).toLocaleDateString()}
                            </p>
                            <span className="text-xs px-2 py-1 bg-teal-100 text-teal-800 rounded-full">
                              {record.visitType}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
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
                      All Appointments
                    </h2>
                    <div className="flex gap-3">
                      <input
                        type="date"
                        defaultValue={new Date().toISOString().split("T")[0]}
                        className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                      />
                      <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500">
                        <option value="">All Status</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="border-2 border-gray-200 rounded-xl p-6 hover:border-teal-300 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                              <Clock className="w-8 h-8 text-teal-600" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">
                                {appointment.patient.name}
                              </h3>
                              <p className="text-sm text-gray-600">
                                Age: {appointment.patient.age}
                              </p>
                              <p className="text-sm text-gray-600">
                                {appointment.patient.phone}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-teal-600">
                              {appointment.time}
                            </p>
                            <span
                              className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                                appointment.status
                              )}`}
                            >
                              {appointment.status}
                            </span>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg mb-4">
                          <p className="text-sm text-gray-600">
                            Reason for visit:
                          </p>
                          <p className="font-semibold text-gray-900">
                            {appointment.reason}
                          </p>
                        </div>

                        {appointment.status === "scheduled" && (
                          <div className="flex gap-3">
                            <button
                              onClick={() => {
                                setSelectedPatient(appointment.patient);
                                setShowAddRecord(true);
                              }}
                              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all font-semibold"
                            >
                              Start Consultation
                            </button>
                            <button className="px-6 py-2 border-2 border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition-all font-semibold">
                              View Patient History
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Patients Tab */}
            {activeTab === "patients" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Users className="w-7 h-7 text-teal-600" />
                      My Patients
                    </h2>
                    <div className="flex gap-3">
                      <div className="relative">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search patients..."
                          className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500 w-64"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      {
                        name: "John Doe",
                        age: 45,
                        lastVisit: "2025-10-20",
                        conditions: "Hypertension",
                      },
                      {
                        name: "Jane Smith",
                        age: 32,
                        lastVisit: "2025-10-18",
                        conditions: "Anxiety",
                      },
                      {
                        name: "Michael Brown",
                        age: 58,
                        lastVisit: "2025-10-24",
                        conditions: "Diabetes Type 2",
                      },
                      {
                        name: "Sarah Wilson",
                        age: 41,
                        lastVisit: "2025-10-23",
                        conditions: "Asthma",
                      },
                    ].map((patient, idx) => (
                      <div
                        key={idx}
                        className="border-2 border-gray-200 rounded-xl p-4 hover:border-teal-300 transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-blue-100 rounded-full flex items-center justify-center">
                              <Users className="w-6 h-6 text-teal-600" />
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900">
                                {patient.name}
                              </h3>
                              <p className="text-sm text-gray-600">
                                Age: {patient.age}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-600">Last Visit</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {new Date(patient.lastVisit).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-600 mt-2">
                            Conditions
                          </p>
                          <p className="text-sm font-semibold text-gray-900">
                            {patient.conditions}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Medical Records Tab */}
            {activeTab === "records" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <FileText className="w-7 h-7 text-teal-600" />
                      Medical Records Created
                    </h2>
                    <button
                      onClick={() => setShowAddRecord(true)}
                      className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-all shadow-lg"
                    >
                      <Plus className="w-5 h-5" />
                      New Record
                    </button>
                  </div>

                  <div className="space-y-4">
                    {recentRecords.map((record) => (
                      <div
                        key={record.id}
                        className="border-2 border-gray-200 rounded-xl p-6 hover:border-teal-300 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">
                              {record.patient}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {new Date(record.date).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm font-semibold">
                            {record.visitType}
                          </span>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg mb-4">
                          <p className="text-sm font-semibold text-gray-700 mb-1">
                            Diagnosis
                          </p>
                          <p className="text-gray-900">{record.diagnosis}</p>
                        </div>

                        <div className="flex gap-3">
                          <button className="px-4 py-2 border-2 border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition-all text-sm font-semibold">
                            View Full Record
                          </button>
                          <button className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all text-sm font-semibold">
                            <Edit className="w-4 h-4 inline mr-2" />
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Medical Record Modal */}
      {showAddRecord && (
        <AddMedicalRecordModal
          patient={selectedPatient}
          onClose={() => setShowAddRecord(false)}
        />
      )}

      <style jsx>{`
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

// Add Medical Record Modal
function AddMedicalRecordModal({ patient, onClose }) {
  const [formData, setFormData] = useState({
    visitType: "consultation",
    chiefComplaint: "",
    diagnosis: "",
    symptoms: "",
    bloodPressure: "",
    heartRate: "",
    temperature: "",
    weight: "",
    prescriptions: [
      { medication: "", dosage: "", frequency: "", instructions: "" },
    ],
    notes: "",
    followUpRequired: false,
    followUpDate: "",
  });

  const addPrescription = () => {
    setFormData({
      ...formData,
      prescriptions: [
        ...formData.prescriptions,
        { medication: "", dosage: "", frequency: "", instructions: "" },
      ],
    });
  };

  const updatePrescription = (index, field, value) => {
    const newPrescriptions = [...formData.prescriptions];
    newPrescriptions[index][field] = value;
    setFormData({ ...formData, prescriptions: newPrescriptions });
  };

  const removePrescription = (index) => {
    const newPrescriptions = formData.prescriptions.filter(
      (_, i) => i !== index
    );
    setFormData({ ...formData, prescriptions: newPrescriptions });
  };

  const handleSubmit = () => {
    alert("Medical record saved successfully!");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Add Medical Record</h2>
              {patient && (
                <p className="text-teal-100">Patient: {patient.name}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Visit Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Visit Type
            </label>
            <select
              value={formData.visitType}
              onChange={(e) =>
                setFormData({ ...formData, visitType: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
            >
              <option value="consultation">Consultation</option>
              <option value="follow-up">Follow-up</option>
              <option value="emergency">Emergency</option>
              <option value="procedure">Procedure</option>
            </select>
          </div>

          {/* Chief Complaint */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Chief Complaint *
            </label>
            <textarea
              value={formData.chiefComplaint}
              onChange={(e) =>
                setFormData({ ...formData, chiefComplaint: e.target.value })
              }
              rows="2"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              placeholder="Main reason for visit..."
            />
          </div>

          {/* Vital Signs */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600" />
              Vital Signs
            </h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Blood Pressure
                </label>
                <input
                  type="text"
                  value={formData.bloodPressure}
                  onChange={(e) =>
                    setFormData({ ...formData, bloodPressure: e.target.value })
                  }
                  placeholder="120/80"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Heart Rate (bpm)
                </label>
                <input
                  type="number"
                  value={formData.heartRate}
                  onChange={(e) =>
                    setFormData({ ...formData, heartRate: e.target.value })
                  }
                  placeholder="72"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Temperature (Â°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.temperature}
                  onChange={(e) =>
                    setFormData({ ...formData, temperature: e.target.value })
                  }
                  placeholder="36.8"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) =>
                    setFormData({ ...formData, weight: e.target.value })
                  }
                  placeholder="70"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Diagnosis */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Diagnosis
            </label>
            <textarea
              value={formData.diagnosis}
              onChange={(e) =>
                setFormData({ ...formData, diagnosis: e.target.value })
              }
              rows="2"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              placeholder="Primary diagnosis..."
            />
          </div>

          {/* Prescriptions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Pill className="w-5 h-5 text-teal-600" />
                Prescriptions
              </h3>
              <button
                onClick={addPrescription}
                className="flex items-center gap-2 px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition-all text-sm font-semibold"
              >
                <Plus className="w-4 h-4" />
                Add Medication
              </button>
            </div>

            <div className="space-y-3">
              {formData.prescriptions.map((prescription, index) => (
                <div
                  key={index}
                  className="border-2 border-gray-200 rounded-lg p-4"
                >
                  <div className="grid md:grid-cols-2 gap-4 mb-3">
                    <input
                      type="text"
                      value={prescription.medication}
                      onChange={(e) =>
                        updatePrescription(index, "medication", e.target.value)
                      }
                      placeholder="Medication name"
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                    />
                    <input
                      type="text"
                      value={prescription.dosage}
                      onChange={(e) =>
                        updatePrescription(index, "dosage", e.target.value)
                      }
                      placeholder="Dosage (e.g., 5mg)"
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={prescription.frequency}
                      onChange={(e) =>
                        updatePrescription(index, "frequency", e.target.value)
                      }
                      placeholder="Frequency (e.g., Twice daily)"
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={prescription.instructions}
                        onChange={(e) =>
                          updatePrescription(
                            index,
                            "instructions",
                            e.target.value
                          )
                        }
                        placeholder="Instructions"
                        className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                      />
                      {formData.prescriptions.length > 1 && (
                        <button
                          onClick={() => removePrescription(index)}
                          className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows="3"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              placeholder="Any additional observations or recommendations..."
            />
          </div>

          {/* Follow-up */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <input
                type="checkbox"
                id="followUp"
                checked={formData.followUpRequired}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    followUpRequired: e.target.checked,
                  })
                }
                className="w-5 h-5 text-teal-600 border-2 border-gray-300 rounded focus:ring-2 focus:ring-teal-500"
              />
              <label
                htmlFor="followUp"
                className="text-sm font-semibold text-gray-700"
              >
                Follow-up Required
              </label>
            </div>

            {formData.followUpRequired && (
              <input
                type="date"
                value={formData.followUpDate}
                onChange={(e) =>
                  setFormData({ ...formData, followUpDate: e.target.value })
                }
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!formData.chiefComplaint}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                formData.chiefComplaint
                  ? "bg-teal-600 text-white hover:bg-teal-700 shadow-lg"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <Save className="w-5 h-5 inline mr-2" />
              Save Medical Record
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
