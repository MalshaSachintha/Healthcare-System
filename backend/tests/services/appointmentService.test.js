import { describe, it, expect, vi, beforeEach } from "vitest";
import appointmentService from "../../services/appointmentService.js";
import Appointment from "../../models/Appointment.js";

// ✅ Mock the Appointment model
vi.mock("../../models/Appointment.js");

describe("appointmentService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // -------------------------------------------------
  // 1️⃣ isTimeSlotAvailable()
  // -------------------------------------------------
  describe("isTimeSlotAvailable", () => {
    it("should return true if slot is available", async () => {
      Appointment.findOne.mockResolvedValueOnce(null); // no existing appointment
      const result = await appointmentService.isTimeSlotAvailable(
        "d1",
        "2025-11-01",
        "10:00"
      );
      expect(Appointment.findOne).toHaveBeenCalledWith({
        doctorId: "d1",
        appointmentDate: "2025-11-01",
        appointmentTime: "10:00",
        status: { $ne: "cancelled" },
      });
      expect(result).toBe(true);
    });

    it("should return false if slot is already booked", async () => {
      Appointment.findOne.mockResolvedValueOnce({ _id: "a1" });
      const result = await appointmentService.isTimeSlotAvailable(
        "d1",
        "2025-11-01",
        "10:00"
      );
      expect(result).toBe(false);
    });
  });

  // -------------------------------------------------
  // 2️⃣ createAppointment()
  // -------------------------------------------------
  describe("createAppointment", () => {
    const baseData = {
      doctorId: "d1",
      appointmentDate: "2025-11-01",
      appointmentTime: "10:00",
      patientId: "p1",
      reason: "Fever",
      consultationFee: 1500,
    };

    it("should create a new appointment if slot is available", async () => {
      Appointment.findOne.mockResolvedValueOnce(null); // slot free
      Appointment.create.mockResolvedValueOnce({
        _id: "a1",
        ...baseData,
        status: "pending_payment",
      });

      const result = await appointmentService.createAppointment(baseData);

      expect(Appointment.findOne).toHaveBeenCalled();
      expect(Appointment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          doctorId: "d1",
          patientId: "p1",
          status: "pending_payment",
          payment: expect.objectContaining({ status: "pending" }),
        })
      );
      expect(result).toHaveProperty("_id", "a1");
    });

    it("should throw error if slot is already booked", async () => {
      Appointment.findOne.mockResolvedValueOnce({ _id: "existing" });

      await expect(
        appointmentService.createAppointment(baseData)
      ).rejects.toThrow("This time slot is already booked.");
    });

    it("should propagate DB creation errors", async () => {
      Appointment.findOne.mockResolvedValueOnce(null);
      Appointment.create.mockRejectedValueOnce(new Error("DB insert fail"));

      await expect(
        appointmentService.createAppointment(baseData)
      ).rejects.toThrow("DB insert fail");
    });
  });

  // -------------------------------------------------
  // 3️⃣ getAvailableSlots()
  // -------------------------------------------------
  describe("getAvailableSlots", () => {
    it("should return slots with correct availability", async () => {
      const booked = [
        { appointmentTime: "09:00" },
        { appointmentTime: "10:30" },
      ];
      Appointment.find.mockResolvedValueOnce(booked);

      const result = await appointmentService.getAvailableSlots(
        "d1",
        "2025-11-01"
      );

      expect(Appointment.find).toHaveBeenCalledWith({
        doctorId: "d1",
        appointmentDate: "2025-11-01",
      });

      // All slots should be present
      expect(result).toHaveLength(10);

      // Booked ones marked false
      const bookedSlots = result.filter((s) => !s.available).map((s) => s.time);
      expect(bookedSlots).toEqual(["09:00", "10:30"]);

      // Available ones true
      const availableSlot = result.find((s) => s.time === "11:00");
      expect(availableSlot.available).toBe(true);
    });

    it("should return all slots available if none booked", async () => {
      Appointment.find.mockResolvedValueOnce([]);
      const result = await appointmentService.getAvailableSlots(
        "d1",
        "2025-11-01"
      );
      expect(result.every((s) => s.available)).toBe(true);
    });
  });

  // -------------------------------------------------
  // 4️⃣ updatePaymentStatus()
  // -------------------------------------------------
  describe("updatePaymentStatus", () => {
    it("should update payment status successfully", async () => {
      Appointment.findByIdAndUpdate.mockResolvedValueOnce({
        _id: "a1",
        payment: { status: "completed" },
        status: "scheduled",
      });

      const result = await appointmentService.updatePaymentStatus(
        "a1",
        "completed"
      );

      expect(Appointment.findByIdAndUpdate).toHaveBeenCalledWith(
        "a1",
        {
          "payment.status": "completed",
          status: "scheduled",
        },
        { new: true }
      );
      expect(result.status).toBe("scheduled");
    });

    it("should throw error if appointment not found", async () => {
      Appointment.findByIdAndUpdate.mockResolvedValueOnce(null);

      await expect(
        appointmentService.updatePaymentStatus("x1", "completed")
      ).rejects.toThrow("Appointment not found");
    });

    it("should propagate DB errors gracefully", async () => {
      Appointment.findByIdAndUpdate.mockRejectedValueOnce(new Error("DB fail"));

      await expect(
        appointmentService.updatePaymentStatus("a1", "pending")
      ).rejects.toThrow("DB fail");
    });
  });
});
