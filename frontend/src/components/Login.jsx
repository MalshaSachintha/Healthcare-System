import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogIn,
  User,
  Lock,
  AlertCircle,
  Eye,
  EyeOff,
  Stethoscope,
  UserCheck,
  Shield,
  Heart,
} from "lucide-react";

import { authAPI } from "../services/api.js";

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.login(formData);

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));

      onLogin(response.user);
      navigate(`/${response.user.role}-dashboard`);
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const demoCredentials = [
    {
      role: "Admin",
      email: "admin@metrohc.com",
      password: "Admin@123",
      icon: Shield,
      color: "from-indigo-500 to-purple-500",
    },
    {
      role: "Doctor",
      email: "sarah.johnson@metrohc.com",
      password: "Doctor@123",
      icon: Stethoscope,
      color: "from-teal-500 to-teal-600",
    },
    {
      role: "Staff",
      email: "emily.roberts@metrohc.com",
      password: "Staff@123",
      icon: UserCheck,
      color: "from-purple-500 to-pink-500",
    },
    {
      role: "Patient",
      email: "zzz@mailinator.com",
      password: "thmn6a7u1y",
      icon: Heart,
      color: "from-blue-500 to-cyan-500",
    },
  ];

  const fillDemoCredentials = (email, password) => {
    setFormData({ email, password });
    setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-8">
        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 lg:p-12">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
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
              <span className="text-2xl font-bold text-gray-900">
                Metro HealthCare
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome Back
            </h1>
            <p className="text-gray-600">Sign in to access your account</p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <User className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                  placeholder="your.email@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full pl-10 pr-12 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${
                loading
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-teal-500 to-teal-600 text-white hover:from-teal-600 hover:to-teal-700"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/register")}
                className="text-teal-600 font-semibold hover:text-teal-700"
              >
                Register as Patient
              </button>
            </p>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="bg-gradient-to-br from-teal-600 to-blue-600 rounded-2xl shadow-2xl p-8 lg:p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Demo Credentials</h2>
          <p className="text-teal-100 mb-8">
            Click on any role below to auto-fill login credentials for testing
          </p>

          <div className="space-y-4">
            {demoCredentials.map((demo, index) => {
              const Icon = demo.icon;
              return (
                <button
                  key={index}
                  onClick={() => fillDemoCredentials(demo.email, demo.password)}
                  className="w-full bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl p-4 hover:bg-white/20 transition-all text-left group"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 bg-gradient-to-br ${demo.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{demo.role}</h3>
                      <p className="text-sm text-teal-100">{demo.email}</p>
                    </div>
                    <div className="text-teal-100 group-hover:text-white">
                      Click to use →
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl p-4">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Note
            </h3>
            <p className="text-sm text-teal-100">
              These are demo accounts for testing purposes. In production, you
              would use your actual credentials provided by the system
              administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
