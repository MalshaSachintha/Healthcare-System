import { describe, it, expect, vi, beforeEach } from "vitest";
import * as appointmentController from "../../controllers/appointmentController.js";
import appointmentService from "../../services/appointmentService.js";
import Doctor from "../../models/Doctor.js";
import Appointment from "../../models/Appointment.js";

// ✅ Mock modules
vi.mock("../../services/appointmentService.js");
vi.mock("../../models/Doctor.js");
vi.mock("../../models/Appointment.js");

describe("appointmentController", () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, params: {}, query: {}, user: { patientId: "p123" } };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    vi.clearAllMocks();
  });

  // -------------------------------------------------
  // 1️⃣ BOOK APPOINTMENT
  // -------------------------------------------------
  describe("bookAppointment", () => {
    it("should successfully book a new appointment", async () => {
      req.body = {
        doctorId: "d1",
        appointmentDate: "2025-11-01",
        appointmentTime: "10:00",
        consultationFee: 1000,
        reason: "General Checkup",
      };

      Doctor.findById.mockResolvedValueOnce({ _id: "d1", name: "Dr. Smith" });
      appointmentService.createAppointment.mockResolvedValueOnce({
        _id: "a1",
        doctorId: "d1",
        patientId: "p123",
      });

      await appointmentController.bookAppointment(req, res);

      expect(Doctor.findById).toHaveBeenCalledWith("d1");
      expect(appointmentService.createAppointment).toHaveBeenCalledWith(
        expect.objectContaining({
          doctorId: "d1",
          appointmentDate: "2025-11-01",
          appointmentTime: "10:00",
          patientId: "p123",
        })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          message: expect.stringContaining("Proceed to payment"),
          appointment: expect.any(Object),
        })
      );
    });

    it("should return 404 if doctor not found", async () => {
      req.body.doctorId = "d404";
      Doctor.findById.mockResolvedValueOnce(null);

      await appointmentController.bookAppointment(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: "Doctor not found.",
        })
      );
    });

    it("should handle booking errors gracefully", async () => {
      req.body = { doctorId: "d1" };
      Doctor.findById.mockResolvedValueOnce({ _id: "d1" });
      appointmentService.createAppointment.mockRejectedValueOnce(
        new Error("Slot already booked")
      );

      await appointmentController.bookAppointment(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: expect.stringContaining("Slot already booked"),
        })
      );
    });
  });

  // -------------------------------------------------
  // 2️⃣ GET AVAILABLE SLOTS
  // -------------------------------------------------
  describe("getAvailableSlots", () => {
    it("should return available slots successfully", async () => {
      req.params.doctorId = "d1";
      req.query.date = "2025-11-01";

      appointmentService.getAvailableSlots.mockResolvedValueOnce([
        { time: "10:00", available: true },
        { time: "10:30", available: false },
      ]);

      await appointmentController.getAvailableSlots(req, res);

      expect(appointmentService.getAvailableSlots).toHaveBeenCalledWith(
        "d1",
        "2025-11-01"
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          slots: expect.any(Array),
        })
      );
    });

    it("should handle internal error while fetching slots", async () => {
      appointmentService.getAvailableSlots.mockRejectedValueOnce(
        new Error("DB error")
      );

      await appointmentController.getAvailableSlots(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: "DB error",
        })
      );
    });
  });

  // -------------------------------------------------
  // 3️⃣ UPDATE PAYMENT STATUS
  // -------------------------------------------------
  describe("updatePaymentStatus", () => {
    it("should update payment status successfully", async () => {
      req.params.id = "a1";
      req.body.status = "completed";

      appointmentService.updatePaymentStatus.mockResolvedValueOnce({
        _id: "a1",
        payment: { status: "completed" },
      });

      await appointmentController.updatePaymentStatus(req, res);

      expect(appointmentService.updatePaymentStatus).toHaveBeenCalledWith(
        "a1",
        "completed"
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          appointment: expect.any(Object),
        })
      );
    });

    it("should handle update errors gracefully", async () => {
      appointmentService.updatePaymentStatus.mockRejectedValueOnce(
        new Error("Invalid ID")
      );

      await appointmentController.updatePaymentStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: "Invalid ID",
        })
      );
    });
  });

  // -------------------------------------------------
  // 4️⃣ GET APPOINTMENTS BY PATIENT
  // -------------------------------------------------
  describe("getAppointmentsByPatient", () => {
    it("should return appointments list for a patient", async () => {
      req.params.patientId = "p123";
      const mockAppointments = [
        {
          _id: "a1",
          doctorId: { name: "Dr. Smith" },
          appointmentDate: "2025-11-01",
        },
      ];

      Appointment.find.mockReturnValueOnce({
        populate: vi.fn().mockReturnThis(),
        sort: vi.fn().mockResolvedValueOnce(mockAppointments),
      });

      await appointmentController.getAppointmentsByPatient(req, res);

      expect(Appointment.find).toHaveBeenCalledWith({ patientId: "p123" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        appointments: mockAppointments,
      });
    });

    it("should handle database errors gracefully", async () => {
      Appointment.find.mockImplementationOnce(() => {
        throw new Error("Database failure");
      });

      await appointmentController.getAppointmentsByPatient(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "error",
          message: "Failed to fetch appointments",
        })
      );
    });
  });
});
