// components/AdminDashboard.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Users,
  UserPlus,
  Stethoscope,
  Activity,
  TrendingUp,
  DollarSign,
  Calendar,
  FileText,
  BarChart3,
  Download,
  Search,
  Plus,
  Edit,
  ToggleLeft,
  ToggleRight,
  LogOut,
  Shield,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { adminAPI, api } from "../services/api";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);

  const [adminInfo] = useState({
    name: "Admin User",
    email: "admin@metrohc.com",
  });

  // data states (NO mock default data)
  const [stats, setStats] = useState(null);
  const [analyticsOverview, setAnalyticsOverview] = useState(null);

  const [doctorsList, setDoctorsList] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [doctorsError, setDoctorsError] = useState(null);
  const [doctorsPage, setDoctorsPage] = useState(1);
  const [doctorsPageSize] = useState(10);
  const [doctorsTotalPages, setDoctorsTotalPages] = useState(1);
  const [doctorSearch, setDoctorSearch] = useState("");

  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState(null);
  const [staffPage, setStaffPage] = useState(1);
  const [staffPageSize] = useState(10);
  const [staffTotalPages, setStaffTotalPages] = useState(1);
  const [staffSearch, setStaffSearch] = useState("");

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState(null);

  // toast system
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const pushToast = useCallback((type, message) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  // search debounce refs
  const doctorSearchTimeout = useRef(null);
  const staffSearchTimeout = useRef(null);

  useEffect(() => {
    // load overview and analytics
    (async () => {
      setLoadingOverview(true);
      try {
        const [s, a] = await Promise.all([
          adminAPI.getDashboardStats().catch((e) => {
            console.warn("getDashboardStats failed:", e);
            return null;
          }),
          adminAPI.getAnalyticsOverview().catch((e) => {
            console.warn("getAnalyticsOverview failed:", e);
            return null;
          }),
        ]);
        setStats(s || null);
        setAnalyticsOverview(a || null);
      } catch (err) {
        console.error("Overview fetch error:", err);
        setOverviewError("Failed to load overview");
        pushToast("error", "Failed to load overview");
      } finally {
        setLoadingOverview(false);
      }
    })();

    // load lists
    fetchDoctors({ page: doctorsPage, pageSize: doctorsPageSize });
    fetchStaff({ page: staffPage, pageSize: staffPageSize });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // fetch doctors (handles both array result and { items, meta })
  async function fetchDoctors({ page = 1, pageSize = 10, query = "" } = {}) {
    setDoctorsLoading(true);
    setDoctorsError(null);
    try {
      const res = await adminAPI.getDoctors({ page, pageSize, query });
      if (Array.isArray(res)) {
        setDoctorsList(res);
        setDoctorsTotalPages(1);
      } else if (res && Array.isArray(res.items)) {
        setDoctorsList(res.items);
        setDoctorsTotalPages(res.meta?.totalPages || 1);
      } else {
        setDoctorsList([]);
      }
    } catch (err) {
      console.error("Failed to fetch doctors:", err);
      setDoctorsError(err?.message || "Failed to load doctors");
      pushToast("error", "Failed to load doctors");
      setDoctorsList([]);
    } finally {
      setDoctorsLoading(false);
    }
  }

  // fetch staff similarly
  async function fetchStaff({ page = 1, pageSize = 10, query = "" } = {}) {
    setStaffLoading(true);
    setStaffError(null);
    try {
      const res = await adminAPI.getStaff({ page, pageSize, query });
      if (Array.isArray(res)) {
        setStaffList(res);
        setStaffTotalPages(1);
      } else if (res && res.items) {
        setStaffList(res.items);
        setStaffTotalPages(res.meta?.totalPages || 1);
      } else {
        setStaffList(res || []);
      }
    } catch (err) {
      console.error("Failed to fetch staff:", err);
      setStaffError(err?.message || "Failed to load staff");
      pushToast("error", "Failed to load staff");
    } finally {
      setStaffLoading(false);
    }
  }

  // search handlers (debounced)
  const onDoctorSearchChange = (value) => {
    setDoctorSearch(value);
    if (doctorSearchTimeout.current) clearTimeout(doctorSearchTimeout.current);
    doctorSearchTimeout.current = setTimeout(() => {
      fetchDoctors({ page: 1, pageSize: doctorsPageSize, query: value });
      setDoctorsPage(1);
    }, 400);
  };

  const onStaffSearchChange = (value) => {
    setStaffSearch(value);
    if (staffSearchTimeout.current) clearTimeout(staffSearchTimeout.current);
    staffSearchTimeout.current = setTimeout(() => {
      fetchStaff({ page: 1, pageSize: staffPageSize, query: value });
      setStaffPage(1);
    }, 400);
  };

  // optimistic toggle user status (rollback on error)
  const toggleUserStatusOptimistic = async (userId, userType) => {
    if (userType === "doctor") {
      const prev = [...doctorsList];
      setDoctorsList((d) =>
        d.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u))
      );
      try {
        await adminAPI.toggleUserStatus(userId);
        pushToast("success", "Doctor status updated");
      } catch (err) {
        console.error("toggle failed:", err);
        setDoctorsList(prev);
        pushToast("error", "Failed to update doctor status");
      }
    } else if (userType === "staff") {
      const prev = [...staffList];
      setStaffList((s) =>
        s.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u))
      );
      try {
        await adminAPI.toggleUserStatus(userId);
        pushToast("success", "Staff status updated");
      } catch (err) {
        console.error("toggle failed:", err);
        setStaffList(prev);
        pushToast("error", "Failed to update staff status");
      }
    }
  };

  // create doctor/staff
  const handleCreateDoctor = async (doctorData) => {
    try {
      const created = await adminAPI.createDoctor(doctorData);
      const newDoctor = created?.doctor || created || doctorData;
      setDoctorsList((d) => [newDoctor, ...(Array.isArray(d) ? d : [])]);
      pushToast("success", "Doctor created");
      setShowAddDoctor(false);
    } catch (err) {
      console.error("Create doctor error:", err);
      pushToast("error", err?.message || "Failed to create doctor");
    }
  };

  const handleCreateStaff = async (staffData) => {
    try {
      const created = await adminAPI.createStaff(staffData);
      const newStaff = created?.staff || created || staffData;
      setStaffList((s) => [newStaff, ...(Array.isArray(s) ? s : [])]);
      pushToast("success", "Staff created");
      setShowAddStaff(false);
    } catch (err) {
      console.error("Create staff error:", err);
      pushToast("error", err?.message || "Failed to create staff");
    }
  };

  // export using blob
  const exportReport = async (
    reportType = "appointments",
    startDate,
    endDate,
    format = "csv"
  ) => {
    try {
      pushToast("info", "Preparing report...");
      const resp = await api.get("/admin/reports/export", {
        params: { reportType, startDate, endDate, format },
        responseType: "blob",
      });
      const blob = resp; // interceptor returns response.data
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${reportType}_${startDate || "all"}_${
        endDate || "all"
      }.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      pushToast("success", "Report downloaded");
    } catch (err) {
      console.error("Export failed:", err);
      pushToast("error", "Failed to export report");
    }
  };

  // pagination helpers
  const doctorsPrev = () => {
    const p = Math.max(1, doctorsPage - 1);
    setDoctorsPage(p);
    fetchDoctors({ page: p, pageSize: doctorsPageSize, query: doctorSearch });
  };
  const doctorsNext = () => {
    const p = Math.min(doctorsTotalPages, doctorsPage + 1);
    setDoctorsPage(p);
    fetchDoctors({ page: p, pageSize: doctorsPageSize, query: doctorSearch });
  };
  const staffPrev = () => {
    const p = Math.max(1, staffPage - 1);
    setStaffPage(p);
    fetchStaff({ page: p, pageSize: staffPageSize, query: staffSearch });
  };
  const staffNext = () => {
    const p = Math.min(staffTotalPages, staffPage + 1);
    setStaffPage(p);
    fetchStaff({ page: p, pageSize: staffPageSize, query: staffSearch });
  };

  // small safe access helpers to avoid reading undefined
  const safe = {
    totalPatients: (stats && stats.totalPatients) || 0,
    totalDoctors: (stats && stats.totalDoctors) || doctorsList.length || 0,
    totalStaff: (stats && stats.totalStaff) || staffList.length || 0,
    activeHealthCards: (stats && stats.activeHealthCards) || 0,
    recentPatients: (stats && stats.recentPatients) || 0,
    recentDoctors: (stats && stats.recentDoctors) || 0,
    recentStaff: (stats && stats.recentStaff) || 0,
    analytics: analyticsOverview || {
      appointments: { total: 0, completed: 0, completionRate: 0 },
      revenue: { total: 0, avgPerAppointment: 0 },
      patients: { newRegistrations: 0 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b-4 border-indigo-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Metro HealthCare
                </h1>
                <p className="text-sm text-gray-600">Admin Portal</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  {adminInfo.name}
                </p>
                <p className="text-xs text-gray-600">{adminInfo.email}</p>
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
                  { id: "overview", icon: Activity, label: "Overview" },
                  { id: "analytics", icon: BarChart3, label: "Analytics" },
                  { id: "doctors", icon: Stethoscope, label: "Doctors" },
                  { id: "staff", icon: Users, label: "Staff" },
                  { id: "patients", icon: Users, label: "Patients" },
                  { id: "reports", icon: FileText, label: "Reports" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        activeTab === item.id
                          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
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
            {/* Overview */}
            {activeTab === "overview" && (
              <div className="space-y-6 animate-fade-in">
                {loadingOverview ? (
                  <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                    Loading overview...
                  </div>
                ) : overviewError ? (
                  <div className="bg-red-50 rounded-2xl p-6 text-red-700">
                    {overviewError}
                  </div>
                ) : (
                  <>
                    <div className="grid md:grid-cols-4 gap-6">
                      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
                        <Users className="w-8 h-8 mb-3 opacity-80" />
                        <p className="text-3xl font-bold">
                          {safe.totalPatients}
                        </p>
                        <p className="text-blue-100">Total Patients</p>
                        <p className="text-sm mt-2">
                          +{safe.recentPatients} this month
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
                        <Stethoscope className="w-8 h-8 mb-3 opacity-80" />
                        <p className="text-3xl font-bold">
                          {safe.totalDoctors}
                        </p>
                        <p className="text-teal-100">Total Doctors</p>
                        <p className="text-sm mt-2">
                          +{safe.recentDoctors} this month
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
                        <Users className="w-8 h-8 mb-3 opacity-80" />
                        <p className="text-3xl font-bold">{safe.totalStaff}</p>
                        <p className="text-purple-100">Total Staff</p>
                        <p className="text-sm mt-2">
                          +{safe.recentStaff} this month
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
                        <Activity className="w-8 h-8 mb-3 opacity-80" />
                        <p className="text-3xl font-bold">
                          {safe.activeHealthCards}
                        </p>
                        <p className="text-indigo-100">Active Cards</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        Quick Actions
                      </h2>
                      <div className="grid md:grid-cols-2 gap-4">
                        <button
                          onClick={() => setShowAddDoctor(true)}
                          className="flex items-center gap-3 p-4 bg-teal-50 border-2 border-teal-200 rounded-xl hover:bg-teal-100 transition-all"
                        >
                          <div className="w-12 h-12 bg-teal-600 rounded-lg flex items-center justify-center">
                            <UserPlus className="w-6 h-6 text-white" />
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-gray-900">
                              Add New Doctor
                            </p>
                            <p className="text-sm text-gray-600">
                              Create doctor account
                            </p>
                          </div>
                        </button>

                        <button
                          onClick={() => setShowAddStaff(true)}
                          className="flex items-center gap-3 p-4 bg-purple-50 border-2 border-purple-200 rounded-xl hover:bg-purple-100 transition-all"
                        >
                          <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                            <UserPlus className="w-6 h-6 text-white" />
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-gray-900">
                              Add New Staff
                            </p>
                            <p className="text-sm text-gray-600">
                              Create staff account
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Analytics */}
            {activeTab === "analytics" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <BarChart3 className="w-7 h-7 text-indigo-600" /> Analytics
                    Dashboard
                  </h2>

                  {!analyticsOverview ? (
                    <div>Loading analytics...</div>
                  ) : (
                    <>
                      <div className="grid md:grid-cols-2 gap-6 mb-8">
                        <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                          <DollarSign className="w-10 h-10 text-green-600 mb-2" />
                          <p className="text-3xl font-bold text-gray-900">
                            LKR{" "}
                            {analyticsOverview.revenue?.total?.toLocaleString?.() ??
                              0}
                          </p>
                          <p className="text-sm text-gray-600">Total Revenue</p>
                        </div>
                        <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
                          <TrendingUp className="w-10 h-10 text-blue-600 mb-2" />
                          <p className="text-3xl font-bold text-gray-900">
                            LKR{" "}
                            {analyticsOverview.revenue?.avgPerAppointment ?? 0}
                          </p>
                          <p className="text-sm text-gray-600">
                            Avg per Appointment
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 bg-gray-50 rounded-xl p-4">
                        <h4 className="font-bold text-gray-900 mb-4">
                          Daily Revenue Trend
                        </h4>
                        <div className="text-sm text-gray-600">
                          (Loaded from analytics endpoint)
                        </div>
                        {/* you can render analyticsOverview.dailyRevenue if your API returns it */}
                      </div>

                      <div className="mt-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">
                          Doctor Performance
                        </h3>
                        {(analyticsOverview.doctorPerformance || []).length ===
                        0 ? (
                          <div className="text-sm text-gray-600">
                            No doctor performance data yet.
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {analyticsOverview.doctorPerformance.map(
                              (doc, idx) => (
                                <div
                                  key={idx}
                                  className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-300 transition-all"
                                >
                                  <div className="flex items-start justify-between mb-4">
                                    <div>
                                      <h4 className="text-lg font-bold text-gray-900">
                                        {doc.name}
                                      </h4>
                                      <p className="text-sm text-gray-600">
                                        {doc.specialization}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-2xl font-bold text-indigo-600">
                                        {doc.completionRate ?? 0}%
                                      </p>
                                      <p className="text-xs text-gray-600">
                                        Completion Rate
                                      </p>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-blue-50 p-3 rounded-lg">
                                      <p className="text-xs text-gray-600">
                                        Appointments
                                      </p>
                                      <p className="text-xl font-bold text-gray-900">
                                        {doc.appointments ?? 0}
                                      </p>
                                    </div>
                                    <div className="bg-green-50 p-3 rounded-lg">
                                      <p className="text-xs text-gray-600">
                                        Completed
                                      </p>
                                      <p className="text-xl font-bold text-gray-900">
                                        {doc.completed ?? 0}
                                      </p>
                                    </div>
                                    <div className="bg-purple-50 p-3 rounded-lg">
                                      <p className="text-xs text-gray-600">
                                        Revenue
                                      </p>
                                      <p className="text-xl font-bold text-gray-900">
                                        LKR{" "}
                                        {(doc.revenue ?? 0).toLocaleString()}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Doctors */}
            {activeTab === "doctors" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Stethoscope className="w-7 h-7 text-indigo-600" /> Doctor
                      Management
                    </h2>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search doctors..."
                          value={doctorSearch}
                          onChange={(e) => onDoctorSearchChange(e.target.value)}
                          className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-indigo-500 w-72"
                        />
                      </div>
                      <button
                        onClick={() => setShowAddDoctor(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all shadow-lg"
                      >
                        <Plus className="w-5 h-5" /> Add Doctor
                      </button>
                    </div>
                  </div>

                  {doctorsLoading ? (
                    <p>Loading doctors...</p>
                  ) : doctorsError ? (
                    <p className="text-red-600">{doctorsError}</p>
                  ) : doctorsList.length === 0 ? (
                    <p className="text-sm text-gray-600">No doctors found.</p>
                  ) : (
                    <div className="space-y-4">
                      {doctorsList.map((doctor) => (
                        <div
                          key={doctor.id}
                          className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-300 transition-all"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-blue-500 rounded-full flex items-center justify-center">
                                <Stethoscope className="w-8 h-8 text-white" />
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                  {doctor.name}
                                </h3>
                                <p className="text-sm text-gray-600">
                                  {doctor.specialization}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {doctor.email}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="text-right mr-4">
                                <p className="text-sm text-gray-600">
                                  Consultation Fee
                                </p>
                                <p className="text-xl font-bold text-indigo-600">
                                  LKR {doctor.consultationFee}
                                </p>
                              </div>
                              <button
                                onClick={() =>
                                  toggleUserStatusOptimistic(
                                    doctor.id,
                                    "doctor"
                                  )
                                }
                                className={`p-2 rounded-lg transition-all ${
                                  doctor.isActive
                                    ? "bg-green-100 text-green-600 hover:bg-green-200"
                                    : "bg-red-100 text-red-600 hover:bg-red-200"
                                }`}
                                aria-label={
                                  doctor.isActive
                                    ? "Deactivate doctor"
                                    : "Activate doctor"
                                }
                              >
                                {doctor.isActive ? (
                                  <ToggleRight className="w-6 h-6" />
                                ) : (
                                  <ToggleLeft className="w-6 h-6" />
                                )}
                              </button>
                              <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                <Edit className="w-5 h-5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                doctor.isActive
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {doctor.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </div>
                      ))}

                      <div className="flex items-center justify-between mt-4">
                        <div>
                          <button
                            onClick={doctorsPrev}
                            disabled={doctorsPage === 1}
                            className="px-4 py-2 rounded border"
                          >
                            Prev
                          </button>
                          <button
                            onClick={doctorsNext}
                            disabled={doctorsPage >= doctorsTotalPages}
                            className="ml-2 px-4 py-2 rounded border"
                          >
                            Next
                          </button>
                        </div>
                        <div className="text-sm text-gray-600">
                          Page {doctorsPage} / {doctorsTotalPages}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Staff */}
            {activeTab === "staff" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Users className="w-7 h-7 text-indigo-600" /> Staff
                      Management
                    </h2>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search staff..."
                          value={staffSearch}
                          onChange={(e) => onStaffSearchChange(e.target.value)}
                          className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-indigo-500 w-72"
                        />
                      </div>
                      <button
                        onClick={() => setShowAddStaff(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all shadow-lg"
                      >
                        <Plus className="w-5 h-5" /> Add Staff
                      </button>
                    </div>
                  </div>

                  {staffLoading ? (
                    <p>Loading staff...</p>
                  ) : staffError ? (
                    <p className="text-red-600">{staffError}</p>
                  ) : staffList.length === 0 ? (
                    <p className="text-sm text-gray-600">No staff found.</p>
                  ) : (
                    <div className="space-y-4">
                      {(Array.isArray(staffList) ? staffList : []).map(
                        (member) => (
                          <div
                            key={member.id}
                            className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-300 transition-all"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                                  <Users className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                  <h3 className="text-lg font-bold text-gray-900">
                                    {member.name}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    {member.position}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {member.email}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="text-right mr-4">
                                  <p className="text-sm text-gray-600">
                                    Department
                                  </p>
                                  <p className="font-semibold text-gray-900">
                                    {member.department}
                                  </p>
                                </div>
                                <button
                                  onClick={() =>
                                    toggleUserStatusOptimistic(
                                      member.id,
                                      "staff"
                                    )
                                  }
                                  className={`p-2 rounded-lg transition-all ${
                                    member.isActive
                                      ? "bg-green-100 text-green-600 hover:bg-green-200"
                                      : "bg-red-100 text-red-600 hover:bg-red-200"
                                  }`}
                                >
                                  {member.isActive ? (
                                    <ToggleRight className="w-6 h-6" />
                                  ) : (
                                    <ToggleLeft className="w-6 h-6" />
                                  )}
                                </button>
                                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                  <Edit className="w-5 h-5" />
                                </button>
                              </div>
                            </div>

                            <div className="mt-4 flex items-center gap-2">
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                  member.isActive
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {member.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </div>
                        )
                      )}

                      <div className="flex items-center justify-between mt-4">
                        <div>
                          <button
                            onClick={staffPrev}
                            disabled={staffPage === 1}
                            className="px-4 py-2 rounded border"
                          >
                            Prev
                          </button>
                          <button
                            onClick={staffNext}
                            disabled={staffPage >= staffTotalPages}
                            className="ml-2 px-4 py-2 rounded border"
                          >
                            Next
                          </button>
                        </div>
                        <div className="text-sm text-gray-600">
                          Page {staffPage} / {staffTotalPages}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Patients */}
            {activeTab === "patients" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Users className="w-7 h-7 text-indigo-600" /> Patient
                      Management
                    </h2>
                    <div className="relative">
                      <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search patients..."
                        className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-indigo-500 w-80"
                      />
                    </div>
                  </div>

                  <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>{safe.totalPatients}</strong> patients registered
                      • <strong>{safe.recentPatients}</strong> new this month
                    </p>
                  </div>

                  <div className="mt-6 grid md:grid-cols-3 gap-4">
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
                      <p className="text-sm text-gray-600 mb-1">
                        Total Patients
                      </p>
                      <p className="text-3xl font-bold text-gray-900">
                        {safe.totalPatients}
                      </p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                      <p className="text-sm text-gray-600 mb-1">
                        Active Health Cards
                      </p>
                      <p className="text-3xl font-bold text-gray-900">
                        {safe.activeHealthCards}
                      </p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                      <p className="text-sm text-gray-600 mb-1">
                        New This Month
                      </p>
                      <p className="text-3xl font-bold text-gray-900">
                        {safe.recentPatients}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Reports */}
            {activeTab === "reports" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <FileText className="w-7 h-7 text-indigo-600" /> Export
                    Reports
                  </h2>

                  <div className="space-y-4">
                    <div className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-300 transition-all">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            Appointment Report
                          </h3>
                          <p className="text-sm text-gray-600">
                            Export all appointment data for a date range
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            exportReport("appointments", null, null, "csv")
                          }
                          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all"
                        >
                          <Download className="w-5 h-5" /> Export
                        </button>
                      </div>
                    </div>

                    <div className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-300 transition-all">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            Revenue Report
                          </h3>
                          <p className="text-sm text-gray-600">
                            Export revenue and financial data
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            exportReport("revenue", null, null, "csv")
                          }
                          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all"
                        >
                          <Download className="w-5 h-5" /> Export
                        </button>
                      </div>
                    </div>

                    <div className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-300 transition-all">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            Patient Report
                          </h3>
                          <p className="text-sm text-gray-600">
                            Export patient registration data
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            exportReport("patients", null, null, "csv")
                          }
                          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all"
                        >
                          <Download className="w-5 h-5" /> Export
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddDoctor && (
        <AddDoctorModal
          onClose={() => setShowAddDoctor(false)}
          onCreate={handleCreateDoctor}
        />
      )}
      {showAddStaff && (
        <AddStaffModal
          onClose={() => setShowAddStaff(false)}
          onCreate={handleCreateStaff}
        />
      )}

      {/* Toaster */}
      <div className="fixed right-6 bottom-6 space-y-3 z-50">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`p-3 rounded-lg max-w-sm shadow-lg ${
              t.type === "error"
                ? "bg-red-100 text-red-800"
                : t.type === "success"
                ? "bg-green-100 text-green-800"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {t.type === "error" ? (
                <XCircle />
              ) : t.type === "success" ? (
                <CheckCircle />
              ) : (
                <AlertCircle />
              )}
              <span className="text-sm">{t.message}</span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
      `}</style>
    </div>
  );
}

/* -------------------------
   Modal components (AddDoctorModal, AddStaffModal)
   kept in same file; they call adminAPI when available
   and accept onCreate callback for injection.
   ------------------------- */

function AddDoctorModal({ onClose, onCreate }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    employeeId: "",
    specialization: "",
    qualification: "",
    licenseNumber: "",
    phone: "",
    hospital: "",
    consultationFee: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (onCreate) await onCreate(formData);
      else await adminAPI.createDoctor?.(formData);
    } catch (err) {
      console.error(err);
      alert("Failed to create doctor: " + (err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold">Add New Doctor</h2>
        </div>
        <div className="p-6 space-y-6">
          {/* fields */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email *
              </label>
              <input
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password *
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Employee ID *
              </label>
              <input
                value={formData.employeeId}
                onChange={(e) =>
                  setFormData({ ...formData, employeeId: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Specialization *
              </label>
              <input
                value={formData.specialization}
                onChange={(e) =>
                  setFormData({ ...formData, specialization: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Qualification *
              </label>
              <input
                value={formData.qualification}
                onChange={(e) =>
                  setFormData({ ...formData, qualification: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                License Number *
              </label>
              <input
                value={formData.licenseNumber}
                onChange={(e) =>
                  setFormData({ ...formData, licenseNumber: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone *
              </label>
              <input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Hospital *
              </label>
              <input
                value={formData.hospital}
                onChange={(e) =>
                  setFormData({ ...formData, hospital: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Consultation Fee (LKR) *
              </label>
              <input
                type="number"
                value={formData.consultationFee}
                onChange={(e) =>
                  setFormData({ ...formData, consultationFee: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-all shadow-lg"
            >
              {loading ? "Creating..." : "Add Doctor"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddStaffModal({ onClose, onCreate }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    employeeId: "",
    department: "",
    position: "",
    phone: "",
    hospital: "",
  });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (onCreate) await onCreate(formData);
      else await adminAPI.createStaff?.(formData);
    } catch (err) {
      console.error(err);
      alert("Failed to add staff: " + (err?.message || err));
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold">Add New Staff</h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email *
              </label>
              <input
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password *
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Employee ID *
              </label>
              <input
                value={formData.employeeId}
                onChange={(e) =>
                  setFormData({ ...formData, employeeId: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Department *
              </label>
              <input
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Position *
              </label>
              <input
                value={formData.position}
                onChange={(e) =>
                  setFormData({ ...formData, position: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone *
              </label>
              <input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Hospital *
              </label>
              <input
                value={formData.hospital}
                onChange={(e) =>
                  setFormData({ ...formData, hospital: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all shadow-lg"
            >
              {loading ? "Creating..." : "Add Staff"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
