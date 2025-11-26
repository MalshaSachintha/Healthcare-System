import { describe, it, expect, vi, beforeEach } from "vitest";
import validatePatient from "../../middleware/validatePatient.js";

describe("validatePatient Middleware", () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    next = vi.fn();
    vi.clearAllMocks();
  });

  // -------------------------------------------------
  // ✅ CASE 1 — Valid patient data passes
  // -------------------------------------------------
  it("should call next() when all required fields and consents are provided", () => {
    req.body = {
      fullName: "John Doe",
      dateOfBirth: "2000-01-01",
      email: "john@example.com",
      primaryPhone: "0771234567",
      privacyConsent: true,
      dataConsent: true,
    };

    validatePatient(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  // -------------------------------------------------
  // ❌ CASE 2 — Missing required fields
  // -------------------------------------------------
  it("should return 400 if required fields are missing", () => {
    req.body = {
      email: "john@example.com",
      primaryPhone: "0771234567",
      privacyConsent: true,
      dataConsent: true,
    }; // Missing fullName, dateOfBirth

    validatePatient(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "Missing required fields",
    });
    expect(next).not.toHaveBeenCalled();
  });

  // -------------------------------------------------
  // ❌ CASE 3 — Missing consents
  // -------------------------------------------------
  it("should return 400 if privacyConsent or dataConsent is missing", () => {
    req.body = {
      fullName: "John Doe",
      dateOfBirth: "2000-01-01",
      email: "john@example.com",
      primaryPhone: "0771234567",
      privacyConsent: false, // ❌ missing consent
      dataConsent: false,
    };

    validatePatient(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "Consent is required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  // -------------------------------------------------
  // ⚠️ CASE 4 — Edge: consents as truthy strings
  // -------------------------------------------------
  it("should allow truthy string values for consents", () => {
    req.body = {
      fullName: "Jane Doe",
      dateOfBirth: "1998-01-01",
      email: "jane@example.com",
      primaryPhone: "0712345678",
      privacyConsent: "true",
      dataConsent: "true",
    };

    validatePatient(req, res, next);

    // still considered truthy → valid
    expect(next).toHaveBeenCalled();
  });
});
