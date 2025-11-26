import React, { useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Check,
  User,
  MapPin,
  AlertCircle,
  CreditCard,
  Heart,
  FileCheck,
  Download,
  Key,
  XCircle,
} from "lucide-react";
import { registerPatient } from "../services/api.js";
import { downloadHealthCard } from "../services/api.js";

export default function PatientRegistration() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: "",
    age: "",
    biologicalSex: "",
    preferredLanguage: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    primaryPhone: "",
    secondaryPhone: "",
    email: "",
    genderIdentity: "",
    race: "",
    maritalStatus: "",
    emergencyName: "",
    emergencyRelationship: "",
    emergencyPrimaryPhone: "",
    emergencyAlternatePhone: "",
    primaryInsuranceProvider: "",
    primaryPolicyId: "",
    primaryGroupNo: "",
    primaryPolicyHolder: "",
    primaryEffectiveDate: "",
    guarantorName: "",
    guarantorRelationship: "",
    allergies: "",
    currentMedications: "",
    pastMedicalHistory: "",
    pastSurgicalHistory: "",
    familyMedicalHistory: "",
    bloodType: "O+",
    privacyConsent: false,
    dataConsent: false,
  });

  const [validationErrors, setValidationErrors] = useState({});
  const [showToast, setShowToast] = useState(false); // ✅ NEW Toast State

  const [showHealthCard, setShowHealthCard] = useState(false);
  const [healthCardData, setHealthCardData] = useState(null);
  const [password, setPassword] = useState("");
  const [patientId, setPatientId] = useState(null);
  const [loading, setLoading] = useState(false);

  const steps = [
    { number: 1, name: "Identification", icon: User },
    { number: 2, name: "Contact & Demographics", icon: MapPin },
    { number: 3, name: "Emergency Contact", icon: AlertCircle },
    { number: 4, name: "Insurance", icon: CreditCard },
    { number: 5, name: "Medical History", icon: Heart },
    { number: 6, name: "Review & Consent", icon: FileCheck },
  ];

  // Required fields by step
  const requiredFieldsByStep = {
    1: ["fullName", "dateOfBirth", "biologicalSex", "preferredLanguage"],
    2: [
      "address",
      "city",
      "province",
      "primaryPhone",
      "email",
      "genderIdentity",
      "race",
      "maritalStatus",
    ],
    3: ["emergencyName", "emergencyRelationship", "emergencyPrimaryPhone"],
    4: [],
    5: ["allergies", "currentMedications", "pastMedicalHistory"],
    6: ["privacyConsent", "dataConsent"],
  };

  // ✅ NEW: Toast control logic
  const displayToast = () => {
    setShowToast(true);
    // Hide after 3 seconds
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear specific error on change if the field is no longer empty
    if (validationErrors[field] && value) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    if (field === "dateOfBirth" && value) {
      const age = calculateAge(value);
      setFormData((prev) => ({ ...prev, age: age.toString() }));
    }
  };

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  /**
   * ✅ UPDATED: Validates the required fields for a single step and uses Toast.
   */
  const validateStep = (stepNumber) => {
    let errors = {};
    let isValid = true;
    const requiredFields = requiredFieldsByStep[stepNumber] || [];

    requiredFields.forEach((field) => {
      const value = formData[field];

      // Check for boolean consent fields
      if (field === "privacyConsent" || field === "dataConsent") {
        if (value === false) {
          errors[field] = "This consent is required.";
          isValid = false;
        }
      }
      // General check for string/number fields
      else if (!value || (typeof value === "string" && value.trim() === "")) {
        errors[field] = "This field is required.";
        isValid = false;
      }
    });

    // Update only the errors relevant to the current step
    setValidationErrors((prev) => {
      const newErrors = { ...prev };
      // Clear old errors that don't belong to this step
      Object.keys(newErrors).forEach((key) => {
        if (!requiredFields.includes(key)) {
          delete newErrors[key];
        }
      });
      return { ...newErrors, ...errors };
    });

    if (!isValid) {
      displayToast(); // Show Toast on validation failure
    }

    return isValid;
  };

  /**
   * Stays validation-free for seamless step bar navigation.
   */
  const goToStep = (stepNumber) => {
    if (stepNumber !== currentStep) {
      setCurrentStep(stepNumber);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setValidationErrors({}); // Clear errors when manually navigating steps
    }
  };

  // ✅ UPDATED: Enforces validation before proceeding
  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 6) {
        setCurrentStep((prev) => prev + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
        setValidationErrors({});
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setValidationErrors({});
    }
  };

  /**
   * ✅ UPDATED: Validates all steps, navigates to the first error, and uses Toast.
   */
  const validateAllSteps = () => {
    let finalErrors = {};
    let firstErrorStep = -1;

    for (let i = 1; i <= steps.length; i++) {
      let stepErrors = {};
      const requiredFields = requiredFieldsByStep[i] || [];

      requiredFields.forEach((field) => {
        const value = formData[field];
        if (
          field === "privacyConsent" || field === "dataConsent"
            ? value === false
            : !value || (typeof value === "string" && value.trim() === "")
        ) {
          stepErrors[field] = `Required for Step ${i}.`;
          if (firstErrorStep === -1) {
            firstErrorStep = i;
          }
        }
      });

      finalErrors = { ...finalErrors, ...stepErrors };

      // No need to break here, gather all errors first, then jump to the first.
    }

    if (firstErrorStep !== -1) {
      setValidationErrors(finalErrors);
      setCurrentStep(firstErrorStep); // Jump to the first invalid step
      displayToast(); // Show the toast
      window.scrollTo({ top: 0, behavior: "smooth" });
      return false;
    }

    setValidationErrors({}); // All steps are valid
    return true;
  };

  const handleSubmit = async () => {
    // Check all steps before attempting API call
    if (!validateAllSteps()) {
      return;
    }

    setLoading(true);
    try {
      const response = await registerPatient(formData);

      if (response.status === "success") {
        const cardData = {
          patientId: response.patient._id,
          cardNumber: response.patient.cardNumber,
          patientName: response.patient.fullName,
          dateOfBirth: formData.dateOfBirth,
          bloodType: formData.bloodType || "O+",
          qrCode: response.patient.qrCodeUrl,
        };

        setHealthCardData(cardData);
        setPassword(response.loginCredentials.password);
        setPatientId(response.patient.id);
        setShowHealthCard(true);
      } else {
        alert(response.message || "Registration failed.");
      }
    } catch (error) {
      alert(error.message || "Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadHealthCard = async () => {
    try {
      setLoading(true);
      await downloadHealthCard(patientId);
      alert("Health card downloaded successfully!");
    } catch (error) {
      console.error("Error downloading health card:", error);
      alert("Failed to download health card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Health Card Success View (No significant changes)
  if (showHealthCard && healthCardData) {
    // ... success view JSX (omitted for brevity)
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full animate-fade-in">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Registration Complete!
            </h1>
            <p className="text-lg text-gray-600">
              Your digital health card is ready
            </p>
          </div>

          {/* Credentials Display */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-2xl p-8 mb-6 text-white">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Key className="w-6 h-6" />
              Your Login Credentials
            </h2>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border-2 border-white/20">
              <div className="space-y-3">
                <div>
                  <p className="text-blue-100 text-sm mb-1">Email Address</p>
                  <p className="text-xl font-bold">{formData.email}</p>
                </div>
                <div>
                  <p className="text-blue-100 text-sm mb-1">
                    Temporary Password
                  </p>
                  <p className="text-xl font-bold font-mono bg-white/10 px-3 py-2 rounded select-all">
                    {password}
                  </p>
                  <p className="text-blue-100 text-xs mt-1">
                    ⚠️ Click to select and copy - you'll need this to login
                  </p>
                </div>
              </div>
              <div className="mt-4 bg-yellow-500/20 border-l-4 border-yellow-300 p-3 rounded">
                <p className="text-sm text-yellow-100">
                  <strong>Important:</strong> Please save these credentials
                  securely. You'll need them to login to your patient portal.
                </p>
              </div>
            </div>
          </div>

          {/* Health Card Display */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-teal-500 transform hover:scale-[1.02] transition-all duration-300">
            <div className="bg-gradient-to-r from-teal-600 to-blue-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Metro HealthCare</h2>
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
            </div>

            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Card Details */}
                <div>
                  <div className="mb-6">
                    <p className="text-sm text-gray-500 mb-1">Card Number</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {healthCardData.cardNumber}
                    </p>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 mb-1">Patient Name</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {healthCardData.patientName}
                    </p>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 mb-1">Date of Birth</p>
                    <p className="text-lg text-gray-900">
                      {new Date(
                        healthCardData.dateOfBirth
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Blood Type</p>
                    <p className="text-lg font-semibold text-red-600">
                      {healthCardData.bloodType}
                    </p>
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center justify-center bg-gray-50 rounded-xl p-6">
                  {healthCardData?.qrCode ? (
                    <>
                      <img
                        src={healthCardData.qrCode}
                        alt="Health Card QR Code"
                        className="w-48 h-48 mb-3"
                        onLoad={() =>
                          console.log("✅ QR Code loaded successfully")
                        }
                        onError={(e) => {
                          console.error("❌ QR Code failed to load");
                          console.error("QR Code URL:", healthCardData.qrCode);
                          e.target.style.display = "none";
                          const parent = e.target.parentElement;
                          if (parent && !parent.querySelector(".qr-error")) {
                            const errorDiv = document.createElement("div");
                            errorDiv.className =
                              "qr-error w-48 h-48 bg-red-50 flex items-center justify-center rounded border-2 border-red-200";
                            errorDiv.innerHTML =
                              '<p class="text-xs text-red-600 text-center px-4">QR Code failed to load<br/>Please download the card instead</p>';
                            parent.prepend(errorDiv);
                          }
                        }}
                      />
                      <p className="text-sm text-gray-600 text-center">
                        Scan at any Metro HealthCare facility
                      </p>
                    </>
                  ) : (
                    <div className="w-48 h-48 bg-yellow-50 flex items-center justify-center rounded border-2 border-yellow-200 mb-3">
                      <p className="text-xs text-yellow-600 text-center px-4">
                        QR Code Unavailable
                        <br />
                        Please download the card
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleDownloadHealthCard}
              disabled={loading}
              className={`px-8 py-4 font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${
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
                  Download Health Card
                </>
              )}
            </button>
            <button
              onClick={() => (window.location.href = "/login")}
              className="px-8 py-4 border-2 border-teal-600 text-teal-600 font-semibold rounded-lg hover:bg-teal-50 transition-all duration-200"
            >
              Go to Login
            </button>
          </div>

          {/* Next Steps Info */}
          <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>✅ Next Steps:</strong>
              <br />
              1. Copy your temporary password above
              <br />
              2. Download your health card for offline access
              <br />
              3. Login using your email and password
              <br />
              4. You can view and download your card anytime from your dashboard
            </p>
          </div>
        </div>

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
          .select-all {
            user-select: all;
            cursor: text;
          }
        `}</style>
      </div>
    );
  }

  // Main Registration Form View
  return (
    <>
      {/* Validation Toast Message */}
      {showToast && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-red-600 text-white rounded-lg shadow-xl flex items-center gap-2 animate-slide-in">
          <XCircle className="w-5 h-5" />
          <p className="font-semibold">
            Please complete all required fields (*) to proceed.
          </p>
        </div>
      )}

      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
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
              Patient Registration
            </h1>
            <p className="text-gray-600">
              Complete all steps to get your digital health card
            </p>
          </div>

          {/* Progress Steps (Clickable - No Validation) */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = currentStep > step.number;
                const isCurrent = currentStep === step.number;

                return (
                  <React.Fragment key={step.number}>
                    <button
                      onClick={() => goToStep(step.number)}
                      disabled={loading}
                      className="flex flex-col items-center group focus:outline-none"
                    >
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:shadow-lg ${
                          isCompleted
                            ? "bg-teal-600 group-hover:bg-teal-700"
                            : isCurrent
                            ? "bg-teal-600 group-hover:bg-teal-700"
                            : "bg-gray-200 group-hover:bg-gray-300"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-6 h-6 text-white" />
                        ) : (
                          <Icon
                            className={`w-6 h-6 ${
                              isCurrent ? "text-white" : "text-gray-400"
                            }`}
                          />
                        )}
                      </div>
                      <p
                        className={`text-xs mt-2 text-center hidden md:block transition-colors ${
                          isCurrent
                            ? "text-teal-600 font-semibold"
                            : "text-gray-500 group-hover:text-teal-500"
                        }`}
                      >
                        {step.name}
                      </p>
                    </button>
                    {index < steps.length - 1 && (
                      <div
                        className={`flex-1 h-1 mx-2 transition-all duration-300 ${
                          isCompleted ? "bg-teal-600" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            {/* Step 1: Patient Identification */}
            {currentStep === 1 && (
              <div className="animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <User className="w-7 h-7 text-teal-600" />
                  Patient Identification
                </h2>
                <div className="space-y-6">
                  {/* Full Legal Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) =>
                        handleInputChange("fullName", e.target.value)
                      }
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.fullName
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                      placeholder="Enter your full legal name"
                    />
                    {validationErrors.fullName && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Date of Birth */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Date of Birth *
                      </label>
                      <input
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) =>
                          handleInputChange("dateOfBirth", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.dateOfBirth
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      />
                      {validationErrors.dateOfBirth && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.dateOfBirth}
                        </p>
                      )}
                    </div>
                    {/* Age (Read Only) */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Age
                      </label>
                      <input
                        type="text"
                        value={formData.age}
                        readOnly
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg bg-gray-50"
                        placeholder="Auto-calculated"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Biological Sex */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Biological Sex *
                      </label>
                      <select
                        value={formData.biologicalSex}
                        onChange={(e) =>
                          handleInputChange("biologicalSex", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.biologicalSex
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      >
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="intersex">Intersex</option>
                      </select>
                      {validationErrors.biologicalSex && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.biologicalSex}
                        </p>
                      )}
                    </div>
                    {/* Preferred Language */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Preferred Language *
                      </label>
                      <select
                        value={formData.preferredLanguage}
                        onChange={(e) =>
                          handleInputChange("preferredLanguage", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.preferredLanguage
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      >
                        <option value="">Select</option>
                        <option value="sinhala">Sinhala</option>
                        <option value="tamil">Tamil</option>
                        <option value="english">English</option>
                      </select>
                      {validationErrors.preferredLanguage && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.preferredLanguage}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Contact & Demographics */}
            {currentStep === 2 && (
              <div className="animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <MapPin className="w-7 h-7 text-teal-600" />
                  Contact & Demographics
                </h2>
                <div className="space-y-6">
                  {/* Address */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Current Residential Address *
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) =>
                        handleInputChange("address", e.target.value)
                      }
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.address
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                      placeholder="Street address"
                    />
                    {validationErrors.address && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.address}
                      </p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    {/* City */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) =>
                          handleInputChange("city", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.city
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      />
                      {validationErrors.city && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.city}
                        </p>
                      )}
                    </div>
                    {/* Province */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Province *
                      </label>
                      <select
                        value={formData.province}
                        onChange={(e) =>
                          handleInputChange("province", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.province
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      >
                        <option value="">Select</option>
                        <option value="western">Western</option>
                        <option value="central">Central</option>
                        <option value="southern">Southern</option>
                        <option value="northern">Northern</option>
                        <option value="eastern">Eastern</option>
                        <option value="north-western">North Western</option>
                        <option value="north-central">North Central</option>
                        <option value="uva">Uva</option>
                        <option value="sabaragamuwa">Sabaragamuwa</option>
                      </select>
                      {validationErrors.province && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.province}
                        </p>
                      )}
                    </div>
                    {/* Postal Code */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        value={formData.postalCode}
                        onChange={(e) =>
                          handleInputChange("postalCode", e.target.value)
                        }
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Primary Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Primary Phone *
                      </label>
                      <input
                        type="tel"
                        value={formData.primaryPhone}
                        onChange={(e) =>
                          handleInputChange("primaryPhone", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.primaryPhone
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                        placeholder="+94 XX XXX XXXX"
                      />
                      {validationErrors.primaryPhone && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.primaryPhone}
                        </p>
                      )}
                    </div>
                    {/* Secondary Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Secondary Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.secondaryPhone}
                        onChange={(e) =>
                          handleInputChange("secondaryPhone", e.target.value)
                        }
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                        placeholder="+94 XX XXX XXXX"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.email
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                      placeholder="your.email@example.com"
                    />
                    {validationErrors.email && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.email}
                      </p>
                    )}
                  </div>

                  {/* ... other demographic fields (Gender, Race, Marital Status) ... */}
                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Gender Identity
                      </label>
                      <select
                        value={formData.genderIdentity}
                        onChange={(e) =>
                          handleInputChange("genderIdentity", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.genderIdentity
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      >
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="non-binary">Non-binary</option>
                        <option value="prefer-not-to-say">
                          Prefer not to say
                        </option>
                      </select>
                      {validationErrors.genderIdentity && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.genderIdentity}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Race/Ethnicity
                      </label>
                      <input
                        type="text"
                        value={formData.race}
                        onChange={(e) =>
                          handleInputChange("race", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.race
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      />
                      {validationErrors.race && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.race}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Marital Status
                      </label>
                      <select
                        value={formData.maritalStatus}
                        onChange={(e) =>
                          handleInputChange("maritalStatus", e.target.value)
                        }
                        className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.maritalStatus
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      >
                        <option value="">Select</option>
                        <option value="single">Single</option>
                        <option value="married">Married</option>
                        <option value="divorced">Divorced</option>
                        <option value="widowed">Widowed</option>
                      </select>
                      {validationErrors.maritalStatus && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.maritalStatus}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Emergency Contact */}
            {currentStep === 3 && (
              <div className="animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <AlertCircle className="w-7 h-7 text-teal-600" />
                  Emergency Contact
                </h2>
                <div className="space-y-6">
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                    <p className="text-sm text-amber-800">
                      Please provide contact information for someone we can
                      reach in case of emergency.
                    </p>
                  </div>

                  {/* Emergency Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.emergencyName}
                      onChange={(e) =>
                        handleInputChange("emergencyName", e.target.value)
                      }
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.emergencyName
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                      placeholder="Emergency contact name"
                    />
                    {validationErrors.emergencyName && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.emergencyName}
                      </p>
                    )}
                  </div>

                  {/* Emergency Relationship */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Relationship *
                    </label>
                    <select
                      value={formData.emergencyRelationship}
                      onChange={(e) =>
                        handleInputChange(
                          "emergencyRelationship",
                          e.target.value
                        )
                      }
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.emergencyRelationship
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                    >
                      <option value="">Select relationship</option>
                      <option value="spouse">Spouse</option>
                      <option value="parent">Parent</option>
                      <option value="sibling">Sibling</option>
                      <option value="child">Child</option>
                      <option value="friend">Friend</option>
                      <option value="other">Other</option>
                    </select>
                    {validationErrors.emergencyRelationship && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.emergencyRelationship}
                      </p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Emergency Primary Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Primary Contact Number *
                      </label>
                      <input
                        type="tel"
                        value={formData.emergencyPrimaryPhone}
                        onChange={(e) =>
                          handleInputChange(
                            "emergencyPrimaryPhone",
                            e.target.value
                          )
                        }
                        className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                          validationErrors.emergencyPrimaryPhone
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                        placeholder="+94 XX XXX XXXX"
                      />
                      {validationErrors.emergencyPrimaryPhone && (
                        <p className="mt-1 text-sm text-red-500">
                          {validationErrors.emergencyPrimaryPhone}
                        </p>
                      )}
                    </div>
                    {/* Emergency Alternate Phone (Optional) */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Alternate Contact Number
                      </label>
                      <input
                        type="tel"
                        value={formData.emergencyAlternatePhone}
                        onChange={(e) =>
                          handleInputChange(
                            "emergencyAlternatePhone",
                            e.target.value
                          )
                        }
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                        placeholder="+94 XX XXX XXXX"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Insurance & Financial (No required fields) */}
            {currentStep === 4 && (
              <div className="animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <CreditCard className="w-7 h-7 text-teal-600" />
                  Insurance & Financial
                </h2>
                <div className="space-y-6">
                  {/* ... other fields (omitted for brevity) */}
                  <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                    <p className="text-sm text-blue-800">
                      Insurance information is optional but helps streamline
                      billing.
                    </p>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900">
                    Primary Insurance
                  </h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Insurance Provider
                      </label>
                      <input
                        type="text"
                        value={formData.primaryInsuranceProvider}
                        onChange={(e) =>
                          handleInputChange(
                            "primaryInsuranceProvider",
                            e.target.value
                          )
                        }
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                        placeholder="e.g., Sri Lanka Insurance"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Policy ID
                      </label>
                      <input
                        type="text"
                        value={formData.primaryPolicyId}
                        onChange={(e) =>
                          handleInputChange("primaryPolicyId", e.target.value)
                        }
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                        placeholder="Policy number"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Group Number
                      </label>
                      <input
                        type="text"
                        value={formData.primaryGroupNo}
                        onChange={(e) =>
                          handleInputChange("primaryGroupNo", e.target.value)
                        }
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Policy Holder Name
                      </label>
                      <input
                        type="text"
                        value={formData.primaryPolicyHolder}
                        onChange={(e) =>
                          handleInputChange(
                            "primaryPolicyHolder",
                            e.target.value
                          )
                        }
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Effective Date
                    </label>
                    <input
                      type="date"
                      value={formData.primaryEffectiveDate}
                      onChange={(e) =>
                        handleInputChange(
                          "primaryEffectiveDate",
                          e.target.value
                        )
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                    />
                  </div>

                  <div className="border-t pt-6 mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Guarantor Information
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Guarantor Name
                        </label>
                        <input
                          type="text"
                          value={formData.guarantorName}
                          onChange={(e) =>
                            handleInputChange("guarantorName", e.target.value)
                          }
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Relationship to Patient
                        </label>
                        <input
                          type="text"
                          value={formData.guarantorRelationship}
                          onChange={(e) =>
                            handleInputChange(
                              "guarantorRelationship",
                              e.target.value
                            )
                          }
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Medical History (Now with required fields) */}
            {currentStep === 5 && (
              <div className="animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Heart className="w-7 h-7 text-teal-600" />
                  Core Medical History
                </h2>
                <div className="space-y-6">
                  {/* ... other fields (omitted for brevity) */}
                  <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                    <p className="text-sm text-red-800 font-semibold">
                      ⚠️ Important: Accurate medical history helps us provide
                      better care and prevent adverse reactions. The fields
                      marked with (*) are required.
                    </p>
                  </div>

                  {/* Known Allergies (REQUIRED) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Known Allergies *
                    </label>
                    <textarea
                      value={formData.allergies}
                      onChange={(e) =>
                        handleInputChange("allergies", e.target.value)
                      }
                      rows="3"
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.allergies
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                      placeholder="List any allergies (medications, food, environmental). Write 'None' if no known allergies."
                    />
                    {validationErrors.allergies && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.allergies}
                      </p>
                    )}
                  </div>

                  {/* Current Medications (REQUIRED) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Current Medications *
                    </label>
                    <textarea
                      value={formData.currentMedications}
                      onChange={(e) =>
                        handleInputChange("currentMedications", e.target.value)
                      }
                      rows="3"
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.currentMedications
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                      placeholder="List all current medications, including dosage. Write 'None' if not taking any."
                    />
                    {validationErrors.currentMedications && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.currentMedications}
                      </p>
                    )}
                  </div>

                  {/* Past Medical History (Optional) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Past Medical History
                    </label>
                    <textarea
                      value={formData.pastMedicalHistory}
                      onChange={(e) =>
                        handleInputChange("pastMedicalHistory", e.target.value)
                      }
                      rows="3"
                      className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all ${
                        validationErrors.pastMedicalHistory
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                      placeholder="List any chronic conditions, previous diagnoses, or significant illnesses."
                    />
                    {validationErrors.pastMedicalHistory && (
                      <p className="mt-1 text-sm text-red-500">
                        {validationErrors.pastMedicalHistory}
                      </p>
                    )}
                  </div>

                  {/* Past Surgical History (Optional) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Past Surgical History
                    </label>
                    <textarea
                      value={formData.pastSurgicalHistory}
                      onChange={(e) =>
                        handleInputChange("pastSurgicalHistory", e.target.value)
                      }
                      rows="3"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                      placeholder="List any previous surgeries with approximate dates."
                    />
                  </div>

                  {/* Family Medical History (Optional) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Family Medical History
                    </label>
                    <textarea
                      value={formData.familyMedicalHistory}
                      onChange={(e) =>
                        handleInputChange(
                          "familyMedicalHistory",
                          e.target.value
                        )
                      }
                      rows="3"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                      placeholder="Note any significant conditions in immediate family (e.g., diabetes, heart disease, cancer)."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Review & Consent */}
            {currentStep === 6 && (
              <div className="animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FileCheck className="w-7 h-7 text-teal-600" />
                  Review & Consent
                </h2>
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-teal-50 to-blue-50 p-6 rounded-xl border-2 border-teal-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Summary of Your Information
                    </h3>
                    {/* ... Summary details (omitted for brevity) */}
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Name:</p>
                        <p className="font-semibold text-gray-900">
                          {formData.fullName || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Date of Birth:</p>
                        <p className="font-semibold text-gray-900">
                          {formData.dateOfBirth || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Email:</p>
                        <p className="font-semibold text-gray-900">
                          {formData.email || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Phone:</p>
                        <p className="font-semibold text-gray-900">
                          {formData.primaryPhone || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Emergency Contact:</p>
                        <p className="font-semibold text-gray-900">
                          {formData.emergencyName || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Emergency Phone:</p>
                        <p className="font-semibold text-gray-900">
                          {formData.emergencyPrimaryPhone || "Not provided"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Privacy Consent */}
                  <div className="space-y-4">
                    <div
                      className={`bg-white rounded-lg p-6 border-2 ${
                        validationErrors.privacyConsent
                          ? "border-red-500"
                          : formData.privacyConsent
                          ? "border-teal-500"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="privacyConsent"
                          checked={formData.privacyConsent}
                          onChange={(e) =>
                            handleInputChange(
                              "privacyConsent",
                              e.target.checked
                            )
                          }
                          className={`w-5 h-5 text-teal-600 border-2 ${
                            validationErrors.privacyConsent
                              ? "border-red-500"
                              : "border-gray-300"
                          } rounded focus:ring-2 focus:ring-teal-500 mt-1`}
                        />
                        <label
                          htmlFor="privacyConsent"
                          className="text-sm text-gray-700 flex-1 cursor-pointer"
                        >
                          <span className="font-semibold">
                            Privacy Policy & HIPAA Acknowledgement *
                          </span>
                          <p className="mt-2">
                            I acknowledge that I have read and understood Metro
                            HealthCare's Privacy Policy and consent to the
                            collection, use, and disclosure of my health
                            information as described therein, in accordance with
                            applicable healthcare data protection regulations.
                          </p>
                        </label>
                      </div>
                      {validationErrors.privacyConsent && (
                        <p className="mt-2 text-sm text-red-500">
                          {validationErrors.privacyConsent}
                        </p>
                      )}
                    </div>

                    {/* Data Consent */}
                    <div
                      className={`bg-white rounded-lg p-6 border-2 ${
                        validationErrors.dataConsent
                          ? "border-red-500"
                          : formData.dataConsent
                          ? "border-teal-500"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="dataConsent"
                          checked={formData.dataConsent}
                          onChange={(e) =>
                            handleInputChange("dataConsent", e.target.checked)
                          }
                          className={`w-5 h-5 text-teal-600 border-2 ${
                            validationErrors.dataConsent
                              ? "border-red-500"
                              : "border-gray-300"
                          } rounded focus:ring-2 focus:ring-teal-500 mt-1`}
                        />
                        <label
                          htmlFor="dataConsent"
                          className="text-sm text-gray-700 flex-1 cursor-pointer"
                        >
                          <span className="font-semibold">
                            Data Sharing Consent *
                          </span>
                          <p className="mt-2">
                            I authorize Metro HealthCare to share my medical
                            information with partner hospitals and healthcare
                            providers within the network for the purpose of
                            coordinated care and treatment.
                          </p>
                        </label>
                      </div>
                      {validationErrors.dataConsent && (
                        <p className="mt-2 text-sm text-red-500">
                          {validationErrors.dataConsent}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                    <p className="text-sm text-amber-800">
                      By submitting this form, you certify that all information
                      provided is accurate and complete to the best of your
                      knowledge.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                currentStep === 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-white border-2 border-teal-600 text-teal-600 hover:bg-teal-50"
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>

            {currentStep < 6 ? (
              <button
                onClick={nextStep}
                className="flex items-center gap-2 px-8 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 hover:scale-105 transition-all shadow-lg hover:shadow-xl"
              >
                Next
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`flex items-center gap-2 px-8 py-3 font-semibold rounded-lg transition-all shadow-lg ${
                  loading
                    ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                    : "bg-teal-600 text-white hover:bg-teal-700 hover:scale-105 hover:shadow-xl"
                }`}
              >
                {loading ? "Submitting..." : "Submit & Get Health Card"}
              </button>
            )}
          </div>
        </div>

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

          @keyframes slide-in {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }

          .animate-fade-in {
            animation: fade-in 0.5s ease-out;
          }
          .animate-slide-in {
            animation: slide-in 0.3s ease-out;
          }
        `}</style>
      </div>
    </>
  );
}
