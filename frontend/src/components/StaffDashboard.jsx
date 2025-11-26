// components/StaffDashboard.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Users,
  Calendar,
  Search,
  QrCode,
  UserCheck,
  Clock,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  LogOut,
  Filter,
  FileText,
  CheckCircle,
  XCircle,
  Activity,
  Edit,
  Save,
  X,
  Plus,
  Stethoscope,
  CreditCard,
  RefreshCw,
  Scan,
  Pill,
  Download,
  MoreVertical,
} from "lucide-react";
import {
  staffDoctorAPI,
  appointmentAPI,
  doctorManagementAPI,
} from "../services/api";

// Simple debounce hook
function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function StaffDashboard() {
  // UI state
  const [activeTab, setActiveTab] = useState("overview");

  // data state
  const [staffInfo, setStaffInfo] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  // controls
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 450);

  // pagination & filters for patients
  const [patientPage, setPatientPage] = useState(1);
  const [patientTotalPages, setPatientTotalPages] = useState(1);

  // appointment filters & pagination
  const [appointmentDate, setAppointmentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [appointmentStatus, setAppointmentStatus] = useState("");
  const [apptPageSize] = useState(12);

  // optimistic UI & websocket ref
  const wsRef = useRef(null);

  // Modal state & selected entities
  const [showScanner, setShowScanner] = useState(false);
  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showEditPatient, setShowEditPatient] = useState(false);
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [showEditAppointment, setShowEditAppointment] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDoctorManagement, setShowDoctorManagement] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // Load initial data
  useEffect(() => {
    let mounted = true;
    async function loadInitial() {
      setLoading(true);
      try {
        // profile (staff)
        const staffRes = await staffDoctorAPI.getStaffProfile();
        const todayApts = await staffDoctorAPI.getTodayAppointments();
        // list patients (first page)
        const patientsRes = await staffDoctorAPI.searchPatients(""); // backend should support pagination
        // doctors
        const doctorsRes = await doctorManagementAPI.getAll();

        if (!mounted) return;

        setStaffInfo(staffRes?.data || staffRes); // sometimes api wrapper returns data
        setAppointments(
          Array.isArray(todayApts?.data) ? todayApts.data : todayApts
        );
        // patientsRes may include pagination meta
        if (patientsRes?.data?.items) {
          setPatients(patientsRes.data.items);
          setPatientTotalPages(patientsRes.data.totalPages || 1);
        } else {
          setPatients(patientsRes?.data || patientsRes || []);
          setPatientTotalPages(1);
        }
        setDoctors(
          Array.isArray(doctorsRes?.data) ? doctorsRes.data : doctorsRes
        );
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      mounted = false;
    };
  }, []);

  // search effect for patients (debounced)
  useEffect(() => {
    let mounted = true;
    async function doSearch() {
      setLoading(true);
      try {
        const res = await staffDoctorAPI.searchPatients(debouncedSearch);
        if (!mounted) return;
        if (res?.data?.items) {
          setPatients(res.data.items);
          setPatientTotalPages(res.data.totalPages || 1);
        } else {
          setPatients(res?.data || res || []);
          setPatientTotalPages(1);
        }
      } catch (err) {
        console.error("Search failed", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    doSearch();
    return () => (mounted = false);
  }, [debouncedSearch]);

  // appointments filter / refetch
  const fetchAppointments = useCallback(
    async (opts = {}) => {
      try {
        const params = {
          date: appointmentDate,
          status: appointmentStatus,
          pageSize: apptPageSize,
          ...opts,
        };
        const res = await staffDoctorAPI.getAppointments(params);
        // Expect res.data.items or an array.
        if (res?.data?.items) {
          setAppointments(res.data.items);
        } else {
          setAppointments(res?.data || res || []);
        }
      } catch (err) {
        console.error("Failed to fetch appointments", err);
      }
    },
    [appointmentDate, appointmentStatus, apptPageSize]
  );

  // WebSocket for realtime updates (basic)
  useEffect(() => {
    // Derive websocket url: VITE_WS_URL or same origin
    const WS_URL =
      (import.meta.env && import.meta.env.VITE_WS_URL) ||
      (window.location.protocol === "https:"
        ? "wss://" + window.location.host
        : "ws://" + window.location.host);

    try {
      wsRef.current = new WebSocket(WS_URL + "/ws"); // adjust path per backend
    } catch (err) {
      console.warn("WS not available", err);
      return;
    }

    const ws = wsRef.current;
    ws.onopen = () => {
      console.info("WS connected");
      // subscribe/channel messages can be sent here depending on your backend
    };
    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        // expect { type: 'appointment:update', payload: { id, ... } }
        if (msg?.type === "appointment:update") {
          setAppointments((prev) =>
            prev.map((a) => (a.id === msg.payload.id ? msg.payload : a))
          );
        }
        if (msg?.type === "appointment:new") {
          setAppointments((prev) => [msg.payload, ...prev]);
        }
        if (msg?.type === "patient:update") {
          setPatients((prev) =>
            prev.map((p) => (p.id === msg.payload.id ? msg.payload : p))
          );
        }
      } catch (err) {
        console.error("Invalid WS message", err);
      }
    };
    ws.onclose = () => console.info("WS closed");
    ws.onerror = (e) => console.warn("WS error", e);

    return () => {
      try {
        ws.close();
      } catch {
        // intentionally ignored
      }
    };
  }, []);

  // Optimistic check-in
  const handleCheckIn = async (appointmentId) => {
    // optimistic update
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId ? { ...a, status: "checked-in" } : a
      )
    );

    try {
      await appointmentAPI.checkIn(appointmentId);
      // success — server will likely broadcast update via websocket too
    } catch (err) {
      // revert
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === appointmentId ? { ...a, status: "scheduled" } : a
        )
      );
      alert("Failed to check in patient: " + (err.message || err));
    }
  };

  // Scan handler (calls API)
  const handleScanQR = async (cardNumber) => {
    try {
      const res = await staffDoctorAPI.scanQR(cardNumber);
      const patient = res?.data || res;
      if (!patient) {
        alert("Patient not found");
        return;
      }
      setSelectedPatient(patient);
      setShowPatientDetails(true);
      setShowScanner(false);
    } catch (err) {
      alert(err.message || "Scan failed");
    }
  };

  // Regenerate card
  const handleRegenerateCard = async (patientId) => {
    try {
      const res = await staffDoctorAPI.regenerateHealthCard(patientId);
      // backend returns new card
      const msg = res?.data || res;
      alert(`New health card: ${msg?.cardNumber || "generated"}`);
      // refresh patients list lightly: fetch individual patient or update local
      const updatedPatientRes = await staffDoctorAPI.getPatient(patientId);
      const updatedPatient = updatedPatientRes?.data || updatedPatientRes;
      setPatients((prev) =>
        prev.map((p) => (p.id === patientId ? updatedPatient : p))
      );
      setSelectedPatient(updatedPatient);
    } catch (err) {
      alert(err.message || "Failed to regenerate card");
    }
  };

  // Edit patient save
  const handleSavePatient = async (updated) => {
    try {
      await staffDoctorAPI.updatePatient(updated.id, updated);
      setPatients((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setShowEditPatient(false);
      setSelectedPatient(updated);
      alert("Patient updated");
    } catch (err) {
      alert(err.message || "Failed to update patient");
    }
  };

  // Save appointment edit
  const handleSaveAppointment = async (updatedAppointment) => {
    try {
      await appointmentAPI.update(updatedAppointment.id, updatedAppointment);
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === updatedAppointment.id ? updatedAppointment : a
        )
      );
      setShowEditAppointment(false);
      alert("Appointment updated");
    } catch (err) {
      alert(err.message || "Failed to update appointment");
    }
  };

  // Save doctor schedule
  const handleSaveDoctor = async (updatedDoctor) => {
    try {
      await doctorManagementAPI.updateSchedule(
        updatedDoctor.id,
        updatedDoctor.availableSlots
      );
      setDoctors((prev) =>
        prev.map((d) => (d.id === updatedDoctor.id ? updatedDoctor : d))
      );
      setShowDoctorManagement(false);
      alert("Doctor schedule saved");
    } catch (err) {
      alert(err.message || "Failed to save doctor schedule");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-blue-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b-4 border-teal-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center">
                <UserCheck className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Metro HealthCare
                </h1>
                <p className="text-sm text-gray-600">Staff Portal</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowScanner(true)}
                className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all shadow-lg"
              >
                <Scan className="w-4 h-4" /> Scan QR
              </button>

              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  {staffInfo?.name || "Staff"}
                </p>
                <p className="text-xs text-gray-600">{staffInfo?.position}</p>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all">
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Page content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
              <nav className="space-y-2">
                {[
                  { id: "overview", icon: Activity, label: "Dashboard" },
                  { id: "appointments", icon: Calendar, label: "Appointments" },
                  { id: "patients", icon: Users, label: "Patients" },
                  { id: "doctors", icon: Stethoscope, label: "Doctors" },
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

          {/* Main */}
          <div className="lg:col-span-3 space-y-6">
            {/* Overview */}
            {activeTab === "overview" && (
              <>
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Activity className="w-7 h-7 text-teal-600" /> Dashboard
                  </h2>

                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
                      <Calendar className="w-8 h-8 mb-3 opacity-80" />
                      <p className="text-3xl font-bold">
                        {appointments.length}
                      </p>
                      <p className="text-blue-100">Today's Appointments</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
                      <CheckCircle className="w-8 h-8 mb-3 opacity-80" />
                      <p className="text-3xl font-bold">
                        {
                          appointments.filter((a) => a.status === "checked-in")
                            .length
                        }
                      </p>
                      <p className="text-green-100">Checked In</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
                      <Clock className="w-8 h-8 mb-3 opacity-80" />
                      <p className="text-3xl font-bold">
                        {
                          appointments.filter((a) => a.status === "scheduled")
                            .length
                        }
                      </p>
                      <p className="text-purple-100">Pending</p>
                    </div>
                    <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
                      <Users className="w-8 h-8 mb-3 opacity-80" />
                      <p className="text-3xl font-bold">{patients.length}</p>
                      <p className="text-teal-100">Patients</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h3 className="text-xl font-bold mb-4">
                    Today's Appointments
                  </h3>
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="border-2 border-gray-200 rounded-xl p-4 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                            <p className="font-bold text-teal-600">
                              {appointment.time}
                            </p>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">
                              {appointment.patient.name}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {appointment.doctor.name} •{" "}
                              {appointment.doctor.specialization}
                            </p>
                            <p className="text-sm text-gray-500">
                              {appointment.patient.phone}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-2 rounded-lg text-sm font-semibold ${getStatusColor(
                              appointment.status
                            )}`}
                          >
                            {appointment.status}
                          </span>
                          {appointment.status === "scheduled" && (
                            <button
                              onClick={() => handleCheckIn(appointment.id)}
                              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all text-sm font-semibold"
                            >
                              Check In
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setSelectedAppointment(appointment);
                              setShowEditAppointment(true);
                            }}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Appointments Tab */}
            {activeTab === "appointments" && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Calendar className="w-7 h-7 text-teal-600" /> All
                    Appointments
                  </h2>

                  <div className="flex gap-3 items-center">
                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg"
                    />
                    <select
                      value={appointmentStatus}
                      onChange={(e) => setAppointmentStatus(e.target.value)}
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg"
                    >
                      <option value="">All Status</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="checked-in">Checked In</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      onClick={() => fetchAppointments()}
                      className="px-4 py-2 bg-teal-600 text-white rounded-lg"
                    >
                      Filter
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="border-2 border-gray-200 rounded-xl p-6"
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
                              {appointment.patient.phone}
                            </p>
                            <p className="text-sm text-gray-600">
                              {appointment.doctor.name} •{" "}
                              {appointment.doctor.specialization}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-bold text-teal-600">
                            {appointment.time}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(appointment.date).toLocaleDateString()}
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
                          Reason:{" "}
                          <span className="font-semibold text-gray-900">
                            {appointment.reason}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Type:{" "}
                          <span className="font-semibold text-gray-900 capitalize">
                            {appointment.consultationType}
                          </span>
                        </p>
                      </div>

                      <div className="flex gap-3">
                        {appointment.status === "scheduled" && (
                          <button
                            onClick={() => handleCheckIn(appointment.id)}
                            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all text-sm font-semibold"
                          >
                            Check In
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedAppointment(appointment);
                            setShowEditAppointment(true);
                          }}
                          className="px-4 py-2 border-2 border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition-all text-sm font-semibold"
                        >
                          Edit Appointment
                        </button>
                        <button
                          onClick={() => {
                            if (
                              confirm(
                                "Are you sure you want to cancel this appointment?"
                              )
                            ) {
                              appointmentAPI
                                .cancel(appointment.id, "Cancelled by staff")
                                .then(() =>
                                  setAppointments((a) =>
                                    a.map((x) =>
                                      x.id === appointment.id
                                        ? { ...x, status: "cancelled" }
                                        : x
                                    )
                                  )
                                )
                                .catch((err) =>
                                  alert(err.message || "Failed to cancel")
                                );
                            }
                          }}
                          className="px-4 py-2 border-2 border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition-all text-sm font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Patients */}
            {activeTab === "patients" && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Users className="w-7 h-7 text-teal-600" /> Patient
                    Management
                  </h2>

                  <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by name, card number, phone..."
                      className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-teal-500 w-96"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {patients.map((patient) => (
                    <div
                      key={patient.id}
                      className="border-2 border-gray-200 rounded-xl p-4 hover:border-teal-300 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-blue-100 rounded-full flex items-center justify-center">
                            <Users className="w-6 h-6 text-teal-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900">
                              {patient.name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {patient.cardNumber}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 p-3 rounded-lg mb-3">
                        <p className="text-xs text-gray-600">Contact</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {patient.phone}
                        </p>
                        <p className="text-xs text-gray-600 mt-2">Last Visit</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {patient.lastVisit
                            ? new Date(patient.lastVisit).toLocaleDateString()
                            : "N/A"}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedPatient(patient);
                            setShowPatientDetails(true);
                          }}
                          className="flex-1 px-3 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all text-sm font-semibold"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => {
                            setSelectedPatient(patient);
                            setShowEditPatient(true);
                          }}
                          className="px-3 py-2 border-2 border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* pagination controls (simple) */}
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Page {patientPage} of {patientTotalPages}
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={patientPage <= 1}
                      onClick={() => setPatientPage((p) => Math.max(1, p - 1))}
                      className={`px-3 py-2 rounded ${
                        patientPage <= 1
                          ? "bg-gray-100 text-gray-400"
                          : "bg-white border-2 border-teal-600 text-teal-600"
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      disabled={patientPage >= patientTotalPages}
                      onClick={() =>
                        setPatientPage((p) =>
                          Math.min(patientTotalPages, p + 1)
                        )
                      }
                      className={`px-3 py-2 rounded ${
                        patientPage >= patientTotalPages
                          ? "bg-gray-100 text-gray-400"
                          : "bg-white border-2 border-teal-600 text-teal-600"
                      }`}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Doctors Tab */}
            {activeTab === "doctors" && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Stethoscope className="w-7 h-7 text-teal-600" /> Doctor
                    Management
                  </h2>
                </div>

                <div className="space-y-4">
                  {doctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      className="border-2 border-gray-200 rounded-xl p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-blue-500 rounded-full flex items-center justify-center">
                            <Stethoscope className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">
                              {doctor.name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {doctor.specialization}
                            </p>
                            <p className="text-sm text-gray-600">
                              {doctor.phone} • {doctor.email}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            Consultation Fee
                          </p>
                          <p className="text-2xl font-bold text-teal-600">
                            LKR {doctor.consultationFee}
                          </p>
                        </div>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg mb-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Available Slots
                        </p>
                        <div className="space-y-1">
                          {doctor.availableSlots?.map((slot, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="font-medium text-gray-900">
                                {slot.day}
                              </span>
                              <span className="text-gray-600">
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setSelectedDoctor(doctor);
                            setShowDoctorManagement(true);
                          }}
                          className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all text-sm font-semibold"
                        >
                          Edit Schedule
                        </button>
                        <button className="px-6 py-2 border-2 border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition-all text-sm font-semibold">
                          View Appointments
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Medical Records Tab */}
            {activeTab === "records" && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <FileText className="w-7 h-7 text-teal-600" /> Medical
                    Records Management
                  </h2>
                  <button
                    onClick={() => {
                      setShowAddRecord(true);
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-all shadow-lg"
                  >
                    <Plus className="w-5 h-5" /> Add Medical Record
                  </button>
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                  <p className="text-sm text-blue-800">
                    Select a patient from the Patients tab or scan their health
                    card to add or view medical records.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals - included in this file (drop-in ready) */}
      {showScanner && (
        <QRScannerModal
          onClose={() => setShowScanner(false)}
          onScan={handleScanQR}
        />
      )}

      {showPatientDetails && selectedPatient && (
        <PatientDetailsModal
          patient={selectedPatient}
          onClose={() => {
            setShowPatientDetails(false);
            setSelectedPatient(null);
          }}
          onEdit={() => {
            setShowPatientDetails(false);
            setShowEditPatient(true);
          }}
          onAddRecord={() => {
            setShowPatientDetails(false);
            setShowAddRecord(true);
          }}
          onRegenerateCard={handleRegenerateCard}
        />
      )}

      {showEditPatient && selectedPatient && (
        <EditPatientModal
          patient={selectedPatient}
          onClose={() => {
            setShowEditPatient(false);
            setSelectedPatient(null);
          }}
          onSave={handleSavePatient}
        />
      )}

      {showAddRecord && selectedPatient && (
        <AddMedicalRecordModal
          patient={selectedPatient}
          onClose={() => {
            setShowAddRecord(false);
            setSelectedPatient(null);
          }}
          onSave={(record) => {
            // optionally call API createMedicalRecord
            staffDoctorAPI
              .createMedicalRecord({ patientId: selectedPatient.id, ...record })
              .then(() => alert("Medical record saved"))
              .catch((err) => alert(err.message || "Failed to save record"));
            setShowAddRecord(false);
          }}
        />
      )}

      {showEditAppointment && selectedAppointment && (
        <EditAppointmentModal
          appointment={selectedAppointment}
          onClose={() => {
            setShowEditAppointment(false);
            setSelectedAppointment(null);
          }}
          onSave={handleSaveAppointment}
        />
      )}

      {showDoctorManagement && selectedDoctor && (
        <DoctorManagementModal
          doctor={selectedDoctor}
          onClose={() => {
            setShowDoctorManagement(false);
            setSelectedDoctor(null);
          }}
          onSave={handleSaveDoctor}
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

/* ----------------------------
   Helper: status color
   ---------------------------- */
function getStatusColor(status) {
  switch (status) {
    case "scheduled":
      return "bg-blue-100 text-blue-800";
    case "checked-in":
      return "bg-green-100 text-green-800";
    case "in-progress":
      return "bg-purple-100 text-purple-800";
    case "completed":
      return "bg-gray-100 text-gray-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

/* ----------------------------
   QRScannerModal
   ---------------------------- */
function QRScannerModal({ onClose, onScan }) {
  const [cardNumber, setCardNumber] = useState("");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Scan Health Card</h3>
          <button onClick={onClose}>
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="w-full h-56 bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
          <QrCode className="w-32 h-32 text-gray-400" />
        </div>

        <p className="text-sm text-gray-600 mb-3 text-center">
          Place the card QR inside the frame or enter card number manually
        </p>

        <input
          type="text"
          placeholder="MHC-XXXXXXXX"
          value={cardNumber}
          onChange={(e) => setCardNumber(e.target.value)}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg mb-4"
        />

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 border-2 border-gray-300 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={() => onScan(cardNumber)}
            disabled={!cardNumber}
            className={`flex-1 py-2 rounded-lg ${
              cardNumber
                ? "bg-teal-600 text-white"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Search Patient
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------
   PatientDetailsModal
   ---------------------------- */
function PatientDetailsModal({
  patient,
  onClose,
  onEdit,
  onAddRecord,
  onRegenerateCard,
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8">
        <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Patient Details</h2>
              <p className="text-teal-100">{patient.cardNumber}</p>
            </div>
            <button onClick={onClose} className="text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Personal Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Full Name</p>
                  <p className="font-semibold text-gray-900">{patient.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date of Birth</p>
                  <p className="font-semibold text-gray-900">
                    {patient.dob
                      ? new Date(patient.dob).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-semibold text-gray-900">{patient.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold text-gray-900">{patient.email}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Address & Emergency
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Address</p>
                  <p className="font-semibold text-gray-900">
                    {patient.address?.street}
                  </p>
                  <p className="font-semibold text-gray-900">
                    {patient.address?.city}, {patient.address?.province}
                  </p>
                </div>
                <div className="bg-red-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Emergency Contact</p>
                  <p className="font-semibold text-gray-900">
                    {patient.emergencyContact?.name}
                  </p>
                  <p className="font-semibold text-gray-900">
                    {patient.emergencyContact?.phone}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-teal-50 to-blue-50 p-4 rounded-lg border-2 border-teal-200 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Health Card Number</p>
                <p className="text-xl font-bold text-teal-600">
                  {patient.cardNumber}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Last Visit:{" "}
                  {patient.lastVisit
                    ? new Date(patient.lastVisit).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
              <div>
                <button
                  onClick={() => onRegenerateCard(patient.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all"
                >
                  <RefreshCw className="w-4 h-4" /> Regenerate Card
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onEdit}
              className="flex-1 px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-all"
            >
              <Edit className="w-5 h-5 inline mr-2" /> Edit Details
            </button>
            <button
              onClick={onAddRecord}
              className="flex-1 px-6 py-3 border-2 border-teal-600 text-teal-600 font-semibold rounded-lg hover:bg-teal-50 transition-all"
            >
              <Plus className="w-5 h-5 inline mr-2" /> Add Medical Record
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------
   EditPatientModal
   ---------------------------- */
function EditPatientModal({ patient, onClose, onSave }) {
  const [formData, setFormData] = useState({ ...patient });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8">
        <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-2xl font-bold">Edit Patient Details</h2>
          <button onClick={onClose}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Street Address
            </label>
            <input
              type="text"
              value={formData.address?.street || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  address: { ...formData.address, street: e.target.value },
                })
              }
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City
              </label>
              <input
                type="text"
                value={formData.address?.city || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, city: e.target.value },
                  })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Province
              </label>
              <select
                value={formData.address?.province || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, province: e.target.value },
                  })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
              >
                <option value="">Select</option>
                <option>Western</option>
                <option>Central</option>
                <option>Southern</option>
                <option>Northern</option>
                <option>Eastern</option>
              </select>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Emergency Contact
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact Name
                </label>
                <input
                  type="text"
                  value={formData.emergencyContact?.name || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContact: {
                        ...formData.emergencyContact,
                        name: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={formData.emergencyContact?.phone || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContact: {
                        ...formData.emergencyContact,
                        phone: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(formData)}
              className="flex-1 py-3 bg-teal-600 text-white rounded-lg font-semibold hover:bg-teal-700"
            >
              <Save className="w-5 h-5 inline mr-2" /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------
   AddMedicalRecordModal
   ---------------------------- */
function AddMedicalRecordModal({ patient, onClose, onSave }) {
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
  });

  const addPrescription = () =>
    setFormData((f) => ({
      ...f,
      prescriptions: [
        ...f.prescriptions,
        { medication: "", dosage: "", frequency: "", instructions: "" },
      ],
    }));
  const updatePrescription = (index, field, value) => {
    const copy = [...formData.prescriptions];
    copy[index][field] = value;
    setFormData({ ...formData, prescriptions: copy });
  };
  const removePrescription = (index) => {
    setFormData({
      ...formData,
      prescriptions: formData.prescriptions.filter((_, i) => i !== index),
    });
  };

  const submit = () => {
    if (!formData.chiefComplaint) {
      alert("Chief complaint is required");
      return;
    }
    if (onSave) onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8">
        <div className="sticky top-0 bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Add Medical Record</h2>
            <p className="text-teal-100">Patient: {patient.name}</p>
          </div>
          <button onClick={onClose}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Visit Type
            </label>
            <select
              value={formData.visitType}
              onChange={(e) =>
                setFormData({ ...formData, visitType: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
            >
              <option value="consultation">Consultation</option>
              <option value="follow-up">Follow-up</option>
              <option value="emergency">Emergency</option>
              <option value="procedure">Procedure</option>
            </select>
          </div>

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
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              placeholder="Main reason for visit..."
            />
          </div>

          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600" /> Vital Signs
            </h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm mb-2">Blood Pressure</label>
                <input
                  value={formData.bloodPressure}
                  onChange={(e) =>
                    setFormData({ ...formData, bloodPressure: e.target.value })
                  }
                  placeholder="120/80"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm mb-2">Heart Rate (bpm)</label>
                <input
                  type="number"
                  value={formData.heartRate}
                  onChange={(e) =>
                    setFormData({ ...formData, heartRate: e.target.value })
                  }
                  placeholder="72"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm mb-2">Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.temperature}
                  onChange={(e) =>
                    setFormData({ ...formData, temperature: e.target.value })
                  }
                  placeholder="36.8"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm mb-2">Weight (kg)</label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) =>
                    setFormData({ ...formData, weight: e.target.value })
                  }
                  placeholder="70"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg"
                />
              </div>
            </div>
          </div>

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
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              placeholder="Primary diagnosis..."
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Pill className="w-5 h-5 text-teal-600" /> Prescriptions
              </h3>
              <button
                onClick={addPrescription}
                className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg"
              >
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
                      value={prescription.medication}
                      onChange={(e) =>
                        updatePrescription(index, "medication", e.target.value)
                      }
                      placeholder="Medication name"
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg"
                    />
                    <input
                      value={prescription.dosage}
                      onChange={(e) =>
                        updatePrescription(index, "dosage", e.target.value)
                      }
                      placeholder="Dosage (e.g., 5mg)"
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      value={prescription.frequency}
                      onChange={(e) =>
                        updatePrescription(index, "frequency", e.target.value)
                      }
                      placeholder="Frequency (e.g., Twice daily)"
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg"
                    />
                    <div className="flex gap-2">
                      <input
                        value={prescription.instructions}
                        onChange={(e) =>
                          updatePrescription(
                            index,
                            "instructions",
                            e.target.value
                          )
                        }
                        placeholder="Instructions"
                        className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg"
                      />
                      {formData.prescriptions.length > 1 && (
                        <button
                          onClick={() => removePrescription(index)}
                          className="px-3 py-2 bg-red-100 text-red-600 rounded-lg"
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
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              placeholder="Any additional observations..."
            />
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={submit}
              className={`flex-1 py-3 rounded-lg font-semibold ${
                formData.chiefComplaint
                  ? "bg-teal-600 text-white"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
              disabled={!formData.chiefComplaint}
            >
              <Save className="w-5 h-5 inline mr-2" /> Save Medical Record
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------
   EditAppointmentModal
   ---------------------------- */
function EditAppointmentModal({ appointment, onClose, onSave }) {
  const [formData, setFormData] = useState({ ...appointment });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
        <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-2xl font-bold">Edit Appointment</h2>
          <button onClick={onClose}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Patient:</strong> {appointment.patient.name} •{" "}
              <strong>Doctor:</strong> {appointment.doctor.name}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Time
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) =>
                  setFormData({ ...formData, time: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
            >
              <option value="scheduled">Scheduled</option>
              <option value="checked-in">Checked In</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Consultation Type
            </label>
            <select
              value={formData.consultationType}
              onChange={(e) =>
                setFormData({ ...formData, consultationType: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video Call</option>
              <option value="phone">Phone Call</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Reason
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) =>
                setFormData({ ...formData, reason: e.target.value })
              }
              rows="3"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(formData)}
              className="flex-1 py-3 bg-teal-600 text-white rounded-lg font-semibold hover:bg-teal-700"
            >
              <Save className="w-5 h-5 inline mr-2" /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------
   DoctorManagementModal
   ---------------------------- */
function DoctorManagementModal({ doctor, onClose, onSave }) {
  const [formData, setFormData] = useState({ ...doctor });

  const addTimeSlot = () =>
    setFormData((f) => ({
      ...f,
      availableSlots: [
        ...(f.availableSlots || []),
        { day: "Monday", startTime: "09:00", endTime: "17:00" },
      ],
    }));
  const updateTimeSlot = (idx, field, value) => {
    const newSlots = [...(formData.availableSlots || [])];
    newSlots[idx][field] = value;
    setFormData({ ...formData, availableSlots: newSlots });
  };
  const removeTimeSlot = (idx) =>
    setFormData({
      ...formData,
      availableSlots: formData.availableSlots.filter((_, i) => i !== idx),
    });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Manage Doctor Schedule</h2>
            <p className="text-teal-100">
              {doctor.name} - {doctor.specialization}
            </p>
          </div>
          <button onClick={onClose}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                value={formData.phone || ""}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Consultation Fee (LKR)
              </label>
              <input
                type="number"
                value={formData.consultationFee || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    consultationFee: parseInt(e.target.value || "0", 10),
                  })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-teal-600" /> Available Time Slots
              </h3>
              <button
                onClick={addTimeSlot}
                className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg"
              >
                Add Slot
              </button>
            </div>

            <div className="space-y-3">
              {(formData.availableSlots || []).map((slot, idx) => (
                <div
                  key={idx}
                  className="border-2 border-gray-200 rounded-lg p-4 grid md:grid-cols-4 gap-4"
                >
                  <select
                    value={slot.day}
                    onChange={(e) => updateTimeSlot(idx, "day", e.target.value)}
                    className="px-4 py-2 border-2 rounded-lg"
                  >
                    <option>Monday</option>
                    <option>Tuesday</option>
                    <option>Wednesday</option>
                    <option>Thursday</option>
                    <option>Friday</option>
                    <option>Saturday</option>
                    <option>Sunday</option>
                  </select>
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) =>
                      updateTimeSlot(idx, "startTime", e.target.value)
                    }
                    className="px-4 py-2 border-2 rounded-lg"
                  />
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) =>
                      updateTimeSlot(idx, "endTime", e.target.value)
                    }
                    className="px-4 py-2 border-2 rounded-lg"
                  />
                  <button
                    onClick={() => removeTimeSlot(idx)}
                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(formData)}
              className="flex-1 py-3 bg-teal-600 text-white rounded-lg font-semibold hover:bg-teal-700"
            >
              <Save className="w-5 h-5 inline mr-2" /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
